import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  createAdminToken,
  getEnvAdminPasscode,
  hashPassword,
  isAdminConfigured,
  requireAdmin,
  verifyAdminBearerToken,
  verifyAdminPasscode,
} from './server/auth.ts';
import {
  claimAdminHashOnce,
  createEnquiry,
  createProduct,
  deleteEnquiry,
  deleteProduct,
  getBusinessProfile,
  getProductById,
  listEnquiries,
  listProducts,
  resetCatalogAndBusinessDefaults,
  updateBusinessProfile,
  updateEnquiryStatus,
  updateProduct,
} from './server/db.ts';
import type {
  EnquiryStatus,
  MainCategory,
  ProductItem,
  ProductSpec,
  SchematicKind,
} from './src/types/catalog.ts';

const ALLOWED_MAIN_CATEGORIES = new Set<MainCategory>([
  'Motorcycle Spare Parts',
  'Scooty Spare Parts',
  'Other Products',
]);

const ALLOWED_SCHEMATICS = new Set<SchematicKind>([
  'engine',
  'piston',
  'clutch',
  'brake',
  'chain',
  'filter',
  'cable',
  'bearing',
  'electrical',
  'belt',
  'roller',
  'body',
  'suspension',
  'oil',
  'lubricant',
  'accessory',
  'maintenance',
  'general',
]);

const ALLOWED_ENQUIRY_STATUSES = new Set<EnquiryStatus>(['new', 'contacted', 'resolved']);
const ALLOWED_ENQUIRY_SOURCES = new Set(['contact_form', 'quick_enquiry', 'product_page']);

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSpecs(value: unknown): ProductSpec[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 20)
    .filter(
      (item): item is { label: string; value: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as { label?: unknown }).label === 'string' &&
        typeof (item as { value?: unknown }).value === 'string'
    )
    .map((item) => ({
      label: item.label.trim().slice(0, 80),
      value: item.value.trim().slice(0, 160),
    }))
    .filter((item) => item.label.length > 0 && item.value.length > 0);
}

function sanitizeCompatibility(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 15)
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 100))
    .filter(Boolean);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'lucky-auto-spares-api' });
  });

  // Public: Products Catalogue
  app.get('/api/products', (req, res) => {
    const category = sanitizeString(req.query.category, 60);
    const subcategory = sanitizeString(req.query.subcategory, 80);
    const q = sanitizeString(req.query.q, 120);
    const products = listProducts({ category, subcategory, q });
    res.json({ products });
  });

  app.get('/api/products/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 100);
    const product = getProductById(id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  });

  // Public: Store Profile
  app.get('/api/business', (_req, res) => {
    res.json({ business: getBusinessProfile() });
  });

  // Public: Submit Customer Enquiry
  app.post('/api/enquiries', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const customerName = sanitizeString(body.customerName, 120);
    const phone = sanitizeString(body.phone, 40);
    const email = sanitizeString(body.email, 160);
    const vehicleModel = sanitizeString(body.vehicleModel, 120);
    const message = sanitizeString(body.message, 1500);
    const rawSource = sanitizeString(body.source, 40);
    const source = ALLOWED_ENQUIRY_SOURCES.has(rawSource)
      ? (rawSource as 'contact_form' | 'quick_enquiry' | 'product_page')
      : 'quick_enquiry';

    if (!customerName) {
      res.status(400).json({ error: 'Please provide your name.' });
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (!message && !body.productId) {
      res.status(400).json({ error: 'Please describe the required spare part or message.' });
      return;
    }

    let productId: string | null = null;
    let productName: string | null = null;
    let productSku: string | null = null;

    if (typeof body.productId === 'string' && body.productId.trim()) {
      const product = getProductById(body.productId.trim());
      if (product) {
        productId = product.id;
        productName = product.name;
        productSku = product.sku;
      }
    }

    const enquiry = createEnquiry({
      customerName,
      phone,
      email,
      vehicleModel,
      productId,
      productName,
      productSku,
      message: message || `Enquiry regarding ${productName ?? 'spare parts'}`,
      source,
    });

    res.status(201).json({ enquiry });
  });

  // Admin Auth Status
  app.get('/api/admin/status', (req, res) => {
    const status = isAdminConfigured();
    const authenticated = verifyAdminBearerToken(req.headers.authorization);
    res.json({
      ...status,
      authenticated,
    });
  });

  // First-Run One-Time Admin Passcode Setup (only when ADMIN_PASSCODE env is unset and no DB hash exists)
  app.post('/api/admin/claim', (req, res) => {
    if (getEnvAdminPasscode().length > 0) {
      res.status(409).json({
        error: 'Admin passcode is configured via environment variables.',
      });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({
        error: 'Passcode must be between 6 and 128 characters.',
      });
      return;
    }

    const hash = hashPassword(passcode);
    const claimed = claimAdminHashOnce(hash);
    if (!claimed) {
      res.status(409).json({ error: 'Admin passcode has already been claimed.' });
      return;
    }

    const token = createAdminToken();
    res.status(201).json({ token });
  });

  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    const status = isAdminConfigured();
    if (!status.configured) {
      res.status(400).json({
        error: 'Admin passcode has not been set up yet.',
      });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = createAdminToken();
    res.json({ token });
  });

  // Protected Admin: Create Product
  app.post('/api/products', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = sanitizeString(body.name, 140);
    const mainCategory = sanitizeString(body.mainCategory, 60) as MainCategory;
    const subcategory = sanitizeString(body.subcategory, 80);

    if (!name || !ALLOWED_MAIN_CATEGORIES.has(mainCategory) || !subcategory) {
      res.status(400).json({
        error: 'Valid part name, main category, and subcategory are required.',
      });
      return;
    }

    const schematicCandidate = sanitizeString(body.schematic, 40) as SchematicKind;
    const schematic = ALLOWED_SCHEMATICS.has(schematicCandidate) ? schematicCandidate : 'general';
    const rawImageUrl = sanitizeString(body.imageUrl, 300);
    const safeImageUrl =
      rawImageUrl.startsWith('/src/assets/') || rawImageUrl.startsWith('https://')
        ? rawImageUrl
        : undefined;

    const newItem: ProductItem = {
      id: `part-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`,
      sku: sanitizeString(body.sku, 40) || `LAS-CUSTOM-${Math.floor(100 + Math.random() * 900)}`,
      name,
      mainCategory,
      subcategory,
      shortDescription:
        sanitizeString(body.shortDescription, 280) || 'Two-wheeler spare component.',
      fullDescription:
        sanitizeString(body.fullDescription, 1500) ||
        sanitizeString(body.shortDescription, 1500) ||
        'Two-wheeler spare component stocked at Lucky Auto Spares.',
      priceLabel: sanitizeString(body.priceLabel, 80) || 'Price on Enquiry (Editable)',
      stockStatus: sanitizeString(body.stockStatus, 80) || 'Check Availability (Editable)',
      compatibility: sanitizeCompatibility(body.compatibility),
      imageUrl: safeImageUrl,
      schematic,
      featured: Boolean(body.featured),
      specs: sanitizeSpecs(body.specs),
    };

    if (newItem.compatibility.length === 0) {
      newItem.compatibility = ['Model-Specific Fitment (Editable)'];
    }
    if (newItem.specs.length === 0) {
      newItem.specs = [{ label: 'Category', value: `${mainCategory} · ${subcategory}` }];
    }

    const created = createProduct(newItem);
    res.status(201).json({ product: created });
  });

  // Protected Admin: Update Product
  app.put('/api/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const patch: Partial<ProductItem> = {};

    if (typeof body.name === 'string' && body.name.trim()) {
      patch.name = sanitizeString(body.name, 140);
    }
    if (typeof body.sku === 'string' && body.sku.trim()) {
      patch.sku = sanitizeString(body.sku, 40);
    }
    if (
      typeof body.mainCategory === 'string' &&
      ALLOWED_MAIN_CATEGORIES.has(body.mainCategory as MainCategory)
    ) {
      patch.mainCategory = body.mainCategory as MainCategory;
    }
    if (typeof body.subcategory === 'string' && body.subcategory.trim()) {
      patch.subcategory = sanitizeString(body.subcategory, 80);
    }
    if (typeof body.shortDescription === 'string') {
      patch.shortDescription = sanitizeString(body.shortDescription, 280);
    }
    if (typeof body.fullDescription === 'string') {
      patch.fullDescription = sanitizeString(body.fullDescription, 1500);
    }
    if (typeof body.priceLabel === 'string') {
      patch.priceLabel = sanitizeString(body.priceLabel, 80) || 'Price on Enquiry (Editable)';
    }
    if (typeof body.stockStatus === 'string') {
      patch.stockStatus = sanitizeString(body.stockStatus, 80) || 'Check Availability (Editable)';
    }
    if (Array.isArray(body.compatibility)) {
      patch.compatibility = sanitizeCompatibility(body.compatibility);
    }
    if (Array.isArray(body.specs)) {
      patch.specs = sanitizeSpecs(body.specs);
    }

    const updated = updateProduct(id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  });

  // Protected Admin: Delete Product
  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 100);
    const deleted = deleteProduct(id);
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Protected Admin: Reset Catalogue & Store Defaults
  app.post('/api/products/reset', requireAdmin, (_req, res) => {
    const data = resetCatalogAndBusinessDefaults();
    res.json(data);
  });

  // Protected Admin: Update Business Profile
  app.put('/api/business', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const updated = updateBusinessProfile({
      phoneDisplay: sanitizeString(body.phoneDisplay, 60) || undefined,
      phoneDial: sanitizeString(body.phoneDial, 30) || undefined,
      whatsappNumber: sanitizeString(body.whatsappNumber, 30) || undefined,
      email: sanitizeString(body.email, 160) || undefined,
      address: sanitizeString(body.address, 240) || undefined,
      hours: sanitizeString(body.hours, 120) || undefined,
    });
    res.json({ business: updated });
  });

  // Protected Admin: List Enquiries
  app.get('/api/enquiries', requireAdmin, (req, res) => {
    const status = sanitizeString(req.query.status, 20);
    const enquiries = listEnquiries(status);
    res.json({ enquiries });
  });

  // Protected Admin: Update Enquiry Status
  app.patch('/api/enquiries/:id', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 100);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = sanitizeString(body.status, 20) as EnquiryStatus;
    if (!ALLOWED_ENQUIRY_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid enquiry status.' });
      return;
    }
    const updated = updateEnquiryStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ enquiry: updated });
  });

  // Protected Admin: Delete Enquiry
  app.delete('/api/enquiries/:id', requireAdmin, (req, res) => {
    const id = sanitizeString(req.params.id, 100);
    const deleted = deleteEnquiry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Ensure unknown /api/* requests return clean JSON 404 rather than HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isDev = process.env.NODE_ENV === 'development' || !fs.existsSync(distIndex);

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Lucky Auto Spares server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Lucky Auto Spares server:', err);
  process.exit(1);
});
