import type {
  BusinessProfile,
  EnquiryRecord,
  EnquiryStatus,
  ProductItem,
} from '../types/catalog';

export interface AdminStatusResponse {
  configured: boolean;
  needsClaim: boolean;
  envOverride: boolean;
  authenticated: boolean;
}

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function fetchProducts(): Promise<ProductItem[]> {
  const res = await fetch('/api/products');
  const data = await parseJsonOrThrow<{ products: ProductItem[] }>(res);
  return data.products;
}

export async function fetchBusinessProfile(): Promise<BusinessProfile> {
  const res = await fetch('/api/business');
  const data = await parseJsonOrThrow<{ business: BusinessProfile }>(res);
  return data.business;
}

export async function submitEnquiry(payload: {
  customerName: string;
  phone: string;
  email?: string;
  vehicleModel?: string;
  productId?: string;
  message: string;
  source: 'contact_form' | 'quick_enquiry' | 'product_page';
}): Promise<EnquiryRecord> {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ enquiry: EnquiryRecord }>(res);
  return data.enquiry;
}

export async function fetchAdminStatus(token: string | null): Promise<AdminStatusResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/admin/status', { headers });
  return parseJsonOrThrow<AdminStatusResponse>(res);
}

export async function claimAdminPasscode(passcode: string): Promise<string> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = await parseJsonOrThrow<{ token: string }>(res);
  return data.token;
}

export async function loginAdmin(passcode: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  const data = await parseJsonOrThrow<{ token: string }>(res);
  return data.token;
}

export async function createProductApi(
  token: string,
  payload: Partial<ProductItem>
): Promise<ProductItem> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ product: ProductItem }>(res);
  return data.product;
}

export async function updateProductApi(
  token: string,
  id: string,
  patch: Partial<ProductItem>
): Promise<ProductItem> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = await parseJsonOrThrow<{ product: ProductItem }>(res);
  return data.product;
}

export async function deleteProductApi(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function resetDefaultsApi(
  token: string
): Promise<{ products: ProductItem[]; business: BusinessProfile }> {
  const res = await fetch('/api/products/reset', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonOrThrow<{ products: ProductItem[]; business: BusinessProfile }>(res);
}

export async function updateBusinessProfileApi(
  token: string,
  patch: Partial<BusinessProfile>
): Promise<BusinessProfile> {
  const res = await fetch('/api/business', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = await parseJsonOrThrow<{ business: BusinessProfile }>(res);
  return data.business;
}

export async function fetchEnquiriesApi(
  token: string,
  status?: string
): Promise<EnquiryRecord[]> {
  const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`/api/enquiries${qs}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseJsonOrThrow<{ enquiries: EnquiryRecord[] }>(res);
  return data.enquiries;
}

export async function updateEnquiryStatusApi(
  token: string,
  id: string,
  status: EnquiryStatus
): Promise<EnquiryRecord> {
  const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonOrThrow<{ enquiry: EnquiryRecord }>(res);
  return data.enquiry;
}

export async function deleteEnquiryApi(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}
