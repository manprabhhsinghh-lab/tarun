export type MainCategory =
  | 'Motorcycle Spare Parts'
  | 'Scooty Spare Parts'
  | 'Other Products';

export type SchematicKind =
  | 'engine'
  | 'piston'
  | 'clutch'
  | 'brake'
  | 'chain'
  | 'filter'
  | 'cable'
  | 'bearing'
  | 'electrical'
  | 'belt'
  | 'roller'
  | 'body'
  | 'suspension'
  | 'oil'
  | 'lubricant'
  | 'accessory'
  | 'maintenance'
  | 'general';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  mainCategory: MainCategory;
  subcategory: string;
  shortDescription: string;
  fullDescription: string;
  /** Editable price placeholder. Replace with actual price when available. */
  priceLabel: string;
  /** Editable stock availability placeholder. Replace with live stock status when available. */
  stockStatus: string;
  compatibility: string[];
  imageUrl?: string;
  schematic: SchematicKind;
  featured?: boolean;
  specs: ProductSpec[];
}

export interface BusinessProfile {
  name: string;
  tagline: string;
  phoneDisplay: string;
  phoneDial: string;
  whatsappNumber: string;
  email: string;
  address: string;
  hours: string;
}

export interface EnquiryContext {
  product?: ProductItem;
  prefilledNote?: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'resolved';

export interface EnquiryRecord {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  vehicleModel: string;
  productId: string | null;
  productName: string | null;
  productSku: string | null;
  message: string;
  source: 'contact_form' | 'quick_enquiry' | 'product_page';
  status: EnquiryStatus;
  createdAt: string;
}
