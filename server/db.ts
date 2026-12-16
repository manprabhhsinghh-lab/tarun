import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DEFAULT_BUSINESS_PROFILE, INITIAL_PRODUCTS } from '../src/data/catalog.ts';
import type {
  BusinessProfile,
  EnquiryRecord,
  EnquiryStatus,
  MainCategory,
  ProductItem,
  ProductSpec,
  SchematicKind,
} from '../src/types/catalog.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'lucky_auto_spares.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL,
    name TEXT NOT NULL,
    main_category TEXT NOT NULL,
    subcategory TEXT NOT NULL,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    price_label TEXT NOT NULL,
    stock_status TEXT NOT NULL,
    compatibility_json TEXT NOT NULL,
    image_url TEXT,
    schematic TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    specs_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS business_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    phone_display TEXT NOT NULL,
    phone_dial TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    hours TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    vehicle_model TEXT NOT NULL DEFAULT '',
    product_id TEXT,
    product_name TEXT,
    product_sku TEXT,
    message TEXT NOT NULL,
    source TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

function seedIfEmpty(): void {
  const now = new Date().toISOString();
  const productCountRow = db.prepare('SELECT COUNT(*) AS count FROM products').get() as {
    count: number;
  };

  if (productCountRow.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, sku, name, main_category, subcategory, short_description, full_description,
        price_label, stock_status, compatibility_json, image_url, schematic, featured,
        specs_json, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    INITIAL_PRODUCTS.forEach((item, index) => {
      insertProduct.run(
        item.id,
        item.sku,
        item.name,
        item.mainCategory,
        item.subcategory,
        item.shortDescription,
        item.fullDescription,
        item.priceLabel,
        item.stockStatus,
        JSON.stringify(item.compatibility),
        item.imageUrl ?? null,
        item.schematic,
        item.featured ? 1 : 0,
        JSON.stringify(item.specs),
        index,
        now
      );
    });
  }

  const businessRow = db.prepare('SELECT COUNT(*) AS count FROM business_profile').get() as {
    count: number;
  };

  if (businessRow.count === 0) {
    db.prepare(`
      INSERT INTO business_profile (
        id, name, tagline, phone_display, phone_dial, whatsapp_number, email, address, hours, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      DEFAULT_BUSINESS_PROFILE.name,
      DEFAULT_BUSINESS_PROFILE.tagline,
      DEFAULT_BUSINESS_PROFILE.phoneDisplay,
      DEFAULT_BUSINESS_PROFILE.phoneDial,
      DEFAULT_BUSINESS_PROFILE.whatsappNumber,
      DEFAULT_BUSINESS_PROFILE.email,
      DEFAULT_BUSINESS_PROFILE.address,
      DEFAULT_BUSINESS_PROFILE.hours,
      now
    );
  }
}

seedIfEmpty();

interface ProductDbRow {
  id: string;
  sku: string;
  name: string;
  main_category: string;
  subcategory: string;
  short_description: string;
  full_description: string;
  price_label: string;
  stock_status: string;
  compatibility_json: string;
  image_url: string | null;
  schematic: string;
  featured: number;
  specs_json: string;
}

function mapProductRow(row: ProductDbRow): ProductItem {
  let compatibility: string[] = [];
  let specs: ProductSpec[] = [];
  try {
    compatibility = JSON.parse(row.compatibility_json) as string[];
  } catch {
    compatibility = [];
  }
  try {
    specs = JSON.parse(row.specs_json) as ProductSpec[];
  } catch {
    specs = [];
  }

  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    mainCategory: row.main_category as MainCategory,
    subcategory: row.subcategory,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    priceLabel: row.price_label,
    stockStatus: row.stock_status,
    compatibility,
    imageUrl: row.image_url ?? undefined,
    schematic: row.schematic as SchematicKind,
    featured: Boolean(row.featured),
    specs,
  };
}

export function listProducts(filters?: {
  category?: string;
  subcategory?: string;
  q?: string;
}): ProductItem[] {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.category && filters.category !== 'All') {
    conditions.push('main_category = ?');
    params.push(filters.category);
  }
  if (filters?.subcategory && filters.subcategory !== 'All') {
    conditions.push('subcategory = ?');
    params.push(filters.subcategory);
  }
  if (filters?.q && filters.q.trim()) {
    const pattern = `%${filters.q.trim()}%`;
    conditions.push(
      '(name LIKE ? OR sku LIKE ? OR subcategory LIKE ? OR short_description LIKE ? OR compatibility_json LIKE ?)'
    );
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM products ${whereClause} ORDER BY sort_order ASC, updated_at DESC`)
    .all(...params) as unknown as ProductDbRow[];

  return rows.map(mapProductRow);
}

export function getProductById(id: string): ProductItem | null {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as
    | ProductDbRow
    | undefined;
  return row ? mapProductRow(row) : null;
}

export function createProduct(input: ProductItem): ProductItem {
  const now = new Date().toISOString();
  const minOrderRow = db.prepare('SELECT COALESCE(MIN(sort_order), 0) AS min_order FROM products').get() as {
    min_order: number;
  };
  const nextOrder = minOrderRow.min_order - 1;

  db.prepare(`
    INSERT INTO products (
      id, sku, name, main_category, subcategory, short_description, full_description,
      price_label, stock_status, compatibility_json, image_url, schematic, featured,
      specs_json, sort_order, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    input.id,
    input.sku,
    input.name,
    input.mainCategory,
    input.subcategory,
    input.shortDescription,
    input.fullDescription,
    input.priceLabel,
    input.stockStatus,
    JSON.stringify(input.compatibility),
    input.imageUrl ?? null,
    input.schematic,
    input.featured ? 1 : 0,
    JSON.stringify(input.specs),
    nextOrder,
    now
  );

  return getProductById(input.id)!;
}

export function updateProduct(id: string, patch: Partial<ProductItem>): ProductItem | null {
  const existing = getProductById(id);
  if (!existing) return null;

  const updated: ProductItem = {
    ...existing,
    ...patch,
    id: existing.id,
  };

  db.prepare(`
    UPDATE products SET
      sku = ?,
      name = ?,
      main_category = ?,
      subcategory = ?,
      short_description = ?,
      full_description = ?,
      price_label = ?,
      stock_status = ?,
      compatibility_json = ?,
      image_url = ?,
      schematic = ?,
      featured = ?,
      specs_json = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    updated.sku,
    updated.name,
    updated.mainCategory,
    updated.subcategory,
    updated.shortDescription,
    updated.fullDescription,
    updated.priceLabel,
    updated.stockStatus,
    JSON.stringify(updated.compatibility),
    updated.imageUrl ?? null,
    updated.schematic,
    updated.featured ? 1 : 0,
    JSON.stringify(updated.specs),
    new Date().toISOString(),
    id
  );

  return getProductById(id);
}

export function deleteProduct(id: string): boolean {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return result.changes > 0;
}

export function resetCatalogAndBusinessDefaults(): {
  products: ProductItem[];
  business: BusinessProfile;
} {
  db.exec('DELETE FROM products; DELETE FROM business_profile;');
  seedIfEmpty();
  return {
    products: listProducts(),
    business: getBusinessProfile(),
  };
}

export function getBusinessProfile(): BusinessProfile {
  const row = db.prepare('SELECT * FROM business_profile WHERE id = 1').get() as unknown as {
    name: string;
    tagline: string;
    phone_display: string;
    phone_dial: string;
    whatsapp_number: string;
    email: string;
    address: string;
    hours: string;
  };

  return {
    name: row.name,
    tagline: row.tagline,
    phoneDisplay: row.phone_display,
    phoneDial: row.phone_dial,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    address: row.address,
    hours: row.hours,
  };
}

export function updateBusinessProfile(patch: Partial<BusinessProfile>): BusinessProfile {
  const current = getBusinessProfile();
  const next: BusinessProfile = {
    ...current,
    ...patch,
  };

  db.prepare(`
    UPDATE business_profile SET
      name = ?,
      tagline = ?,
      phone_display = ?,
      phone_dial = ?,
      whatsapp_number = ?,
      email = ?,
      address = ?,
      hours = ?,
      updated_at = ?
    WHERE id = 1
  `).run(
    next.name,
    next.tagline,
    next.phoneDisplay,
    next.phoneDial,
    next.whatsappNumber,
    next.email,
    next.address,
    next.hours,
    new Date().toISOString()
  );

  return getBusinessProfile();
}

interface EnquiryDbRow {
  id: string;
  customer_name: string;
  phone: string;
  email: string;
  vehicle_model: string;
  product_id: string | null;
  product_name: string | null;
  product_sku: string | null;
  message: string;
  source: string;
  status: string;
  created_at: string;
}

function mapEnquiryRow(row: EnquiryDbRow): EnquiryRecord {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    vehicleModel: row.vehicle_model,
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.product_sku,
    message: row.message,
    source: row.source as EnquiryRecord['source'],
    status: row.status as EnquiryStatus,
    createdAt: row.created_at,
  };
}

export function createEnquiry(input: {
  customerName: string;
  phone: string;
  email: string;
  vehicleModel: string;
  productId: string | null;
  productName: string | null;
  productSku: string | null;
  message: string;
  source: EnquiryRecord['source'];
}): EnquiryRecord {
  const id = `ENQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO enquiries (
      id, customer_name, phone, email, vehicle_model, product_id, product_name,
      product_sku, message, source, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
  `).run(
    id,
    input.customerName,
    input.phone,
    input.email,
    input.vehicleModel,
    input.productId,
    input.productName,
    input.productSku,
    input.message,
    input.source,
    createdAt
  );

  const row = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as unknown as EnquiryDbRow;
  return mapEnquiryRow(row);
}

export function listEnquiries(statusFilter?: string): EnquiryRecord[] {
  if (statusFilter && statusFilter !== 'all') {
    const rows = db
      .prepare('SELECT * FROM enquiries WHERE status = ? ORDER BY created_at DESC LIMIT 200')
      .all(statusFilter) as unknown as EnquiryDbRow[];
    return rows.map(mapEnquiryRow);
  }
  const rows = db
    .prepare('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200')
    .all() as unknown as EnquiryDbRow[];
  return rows.map(mapEnquiryRow);
}

export function updateEnquiryStatus(id: string, status: EnquiryStatus): EnquiryRecord | null {
  const result = db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
  if (result.changes === 0) return null;
  const row = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as unknown as
    | EnquiryDbRow
    | undefined;
  return row ? mapEnquiryRow(row) : null;
}

export function deleteEnquiry(id: string): boolean {
  const result = db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getAdminHash(): string | null {
  const row = db.prepare('SELECT password_hash FROM admin_auth WHERE id = 1').get() as unknown as
    | { password_hash: string }
    | undefined;
  return row ? row.password_hash : null;
}

export function claimAdminHashOnce(passwordHash: string): boolean {
  const result = db
    .prepare(
      'INSERT INTO admin_auth (id, password_hash, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO NOTHING'
    )
    .run(passwordHash, new Date().toISOString());
  return result.changes === 1;
}
