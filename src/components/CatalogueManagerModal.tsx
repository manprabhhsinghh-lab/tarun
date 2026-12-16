import React, { useCallback, useEffect, useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  RotateCcw,
  Download,
  Lock,
  Save,
  MessageCircle,
  Phone,
  LogOut,
} from 'lucide-react';
import { CATEGORY_TREE } from '../data/catalog';
import {
  AdminStatusResponse,
  claimAdminPasscode,
  createProductApi,
  deleteEnquiryApi,
  deleteProductApi,
  fetchAdminStatus,
  fetchEnquiriesApi,
  loginAdmin,
  resetDefaultsApi,
  updateBusinessProfileApi,
  updateEnquiryStatusApi,
  updateProductApi,
} from '../services/api';
import {
  BusinessProfile,
  EnquiryRecord,
  EnquiryStatus,
  MainCategory,
  ProductItem,
  SchematicKind,
} from '../types/catalog';

interface CatalogueManagerModalProps {
  isOpen: boolean;
  products: ProductItem[];
  business: BusinessProfile;
  adminToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  onProductsChange: (next: ProductItem[]) => void;
  onBusinessChange: (next: BusinessProfile) => void;
  onClose: () => void;
}

export const CatalogueManagerModal: React.FC<CatalogueManagerModalProps> = ({
  isOpen,
  products,
  business,
  adminToken,
  onAuthTokenChange,
  onProductsChange,
  onBusinessChange,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'enquiries' | 'products' | 'store'>('enquiries');
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  const [draftProducts, setDraftProducts] = useState<Record<string, ProductItem>>({});
  const [draftBusiness, setDraftBusiness] = useState<BusinessProfile>(business);
  const [actionNotice, setActionNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newMainCat, setNewMainCat] = useState<MainCategory>('Motorcycle Spare Parts');
  const [newSubcat, setNewSubcat] = useState(CATEGORY_TREE['Motorcycle Spare Parts'][0]);
  const [newPrice, setNewPrice] = useState('Price on Enquiry (Editable)');
  const [newStock, setNewStock] = useState('Check Availability (Editable)');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    setDraftBusiness(business);
  }, [business]);

  useEffect(() => {
    const map: Record<string, ProductItem> = {};
    products.forEach((p) => {
      map[p.id] = p;
    });
    setDraftProducts(map);
  }, [products]);

  const loadAdminState = useCallback(async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const status = await fetchAdminStatus(adminToken);
      setStatusInfo(status);
      if (adminToken && !status.authenticated) {
        onAuthTokenChange(null);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to check admin status.');
    } finally {
      setAuthLoading(false);
    }
  }, [adminToken, onAuthTokenChange]);

  const loadEnquiries = useCallback(
    async (token: string, filter: 'all' | EnquiryStatus) => {
      setEnquiriesLoading(true);
      try {
        const list = await fetchEnquiriesApi(token, filter);
        setEnquiries(list);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to load enquiries.');
      } finally {
        setEnquiriesLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isOpen) {
      setActionNotice('');
      setActionError('');
      void loadAdminState();
    }
  }, [isOpen, loadAdminState]);

  useEffect(() => {
    if (isOpen && adminToken && statusInfo?.authenticated && activeTab === 'enquiries') {
      void loadEnquiries(adminToken, enquiryFilter);
    }
  }, [isOpen, adminToken, statusInfo?.authenticated, activeTab, enquiryFilter, loadEnquiries]);

  if (!isOpen) return null;

  const isAuthenticated = Boolean(adminToken && statusInfo?.authenticated);

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (statusInfo?.needsClaim) {
      if (passcodeInput.trim().length < 6) {
        setAuthError('Passcode must be at least 6 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
      setAuthLoading(true);
      try {
        const token = await claimAdminPasscode(passcodeInput.trim());
        onAuthTokenChange(token);
        setPasscodeInput('');
        setConfirmPasscodeInput('');
        setStatusInfo({
          configured: true,
          needsClaim: false,
          envOverride: false,
          authenticated: true,
        });
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Could not set passcode.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!passcodeInput.trim()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    setAuthLoading(true);
    try {
      const token = await loginAdmin(passcodeInput.trim());
      onAuthTokenChange(token);
      setPasscodeInput('');
      setStatusInfo((prev) => (prev ? { ...prev, authenticated: true } : prev));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDraftField = (id: string, field: keyof ProductItem, value: string) => {
    setDraftProducts((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const handleSaveProduct = async (id: string) => {
    if (!adminToken) return;
    const item = draftProducts[id];
    if (!item) return;
    setSavingId(id);
    setActionError('');
    setActionNotice('');
    try {
      const updated = await updateProductApi(adminToken, id, {
        name: item.name,
        priceLabel: item.priceLabel,
        stockStatus: item.stockStatus,
      });
      onProductsChange(products.map((p) => (p.id === id ? updated : p)));
      setActionNotice(`Saved updates to "${updated.name}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    setSavingId(id);
    setActionError('');
    setActionNotice('');
    try {
      await deleteProductApi(adminToken, id);
      onProductsChange(products.filter((p) => p.id !== id));
      setActionNotice('Removed item from database.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete product.');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newName.trim()) return;
    setSavingId('new');
    setActionError('');
    setActionNotice('');
    try {
      const created = await createProductApi(adminToken, {
        sku: newSku.trim() || undefined,
        name: newName.trim(),
        mainCategory: newMainCat,
        subcategory: newSubcat,
        shortDescription: newDesc.trim() || 'Two-wheeler spare component.',
        fullDescription:
          newDesc.trim() || 'Two-wheeler spare component stocked at Lucky Auto Spares.',
        priceLabel: newPrice.trim() || 'Price on Enquiry (Editable)',
        stockStatus: newStock.trim() || 'Check Availability (Editable)',
        compatibility: ['Model-Specific Fitment (Editable)'],
        schematic: 'general' as SchematicKind,
      });
      onProductsChange([created, ...products]);
      setNewName('');
      setNewSku('');
      setNewDesc('');
      setActionNotice(`Added "${created.name}" to catalogue.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to add spare part.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingId('business');
    setActionError('');
    setActionNotice('');
    try {
      const updated = await updateBusinessProfileApi(adminToken, draftBusiness);
      onBusinessChange(updated);
      setActionNotice('Store contact details updated across the site.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update store info.');
    } finally {
      setSavingId(null);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminToken) return;
    setSavingId('reset');
    setActionError('');
    setActionNotice('');
    try {
      const res = await resetDefaultsApi(adminToken);
      onProductsChange(res.products);
      onBusinessChange(res.business);
      setActionNotice('Catalogue and store details reset to defaults.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to reset defaults.');
    } finally {
      setSavingId(null);
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    if (!adminToken) return;
    try {
      const updated = await updateEnquiryStatusApi(adminToken, id, status);
      setEnquiries((prev) => prev.map((enq) => (enq.id === id ? updated : enq)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update enquiry status.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!adminToken) return;
    try {
      await deleteEnquiryApi(adminToken, id);
      setEnquiries((prev) => prev.filter((enq) => enq.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete enquiry.');
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ business, products, enquiries }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lucky-auto-spares-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-950 px-6 py-4 text-white">
          <div>
            <h2 id="manager-modal-title" className="font-display text-xl font-bold">
              Store Admin, Enquiries & Catalogue Manager
            </h2>
            <p className="text-xs text-neutral-400">
              Server-persisted SQLite backend for enquiries, catalogue updates, and store contact
              settings.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  onAuthTokenChange(null);
                  setStatusInfo((prev) => (prev ? { ...prev, authenticated: false } : prev));
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:border-white hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close manager"
              className="rounded-md p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!isAuthenticated ? (
          <div className="p-8">
            <div className="mx-auto max-w-md rounded-lg border border-neutral-200 bg-neutral-50 p-6">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-red-600" />
                <h3 className="font-display text-2xl font-bold text-neutral-950">
                  {statusInfo?.needsClaim ? 'First-Run Store Admin Setup' : 'Store Admin Sign-In'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                {statusInfo?.needsClaim
                  ? 'Choose an admin passcode (at least 6 characters) to protect your spare parts catalogue and customer enquiries inbox. You can also override this anytime with ADMIN_PASSCODE in server environment secrets.'
                  : 'Enter your store admin passcode to view customer enquiries and edit products or store contact details.'}
              </p>

              <form onSubmit={handleClaimOrLogin} className="mt-5 space-y-4">
                {authError && (
                  <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {authError}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-neutral-800">
                    {statusInfo?.needsClaim ? 'New Admin Passcode' : 'Admin Passcode'}
                  </label>
                  <input
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter passcode"
                    className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                {statusInfo?.needsClaim && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-800">
                      Confirm Admin Passcode
                    </label>
                    <input
                      type="password"
                      value={confirmPasscodeInput}
                      onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                      placeholder="Re-enter passcode"
                      className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {authLoading
                    ? 'Verifying...'
                    : statusInfo?.needsClaim
                      ? 'Save Passcode & Open Admin'
                      : 'Sign In'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs & Utility Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50 px-6 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiries')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeTab === 'enquiries'
                      ? 'bg-neutral-950 text-white'
                      : 'bg-white text-neutral-700 border border-neutral-300'
                  }`}
                >
                  Enquiries Inbox ({enquiries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeTab === 'products'
                      ? 'bg-neutral-950 text-white'
                      : 'bg-white text-neutral-700 border border-neutral-300'
                  }`}
                >
                  Products ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('store')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeTab === 'store'
                      ? 'bg-neutral-950 text-white'
                      : 'bg-white text-neutral-700 border border-neutral-300'
                  }`}
                >
                  Store Phone & Address
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:border-neutral-950 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  disabled={savingId === 'reset'}
                  className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:border-red-600 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>

            {(actionNotice || actionError) && (
              <div
                className={`border-b px-6 py-2.5 text-xs font-medium ${
                  actionError
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-neutral-200 bg-neutral-100 text-neutral-900'
                }`}
              >
                {actionError || actionNotice}
              </div>
            )}

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'enquiries' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-neutral-600">
                      Customer enquiries submitted via Contact Us, Quick Enquiry, or Product pages.
                    </p>
                    <div className="flex items-center gap-1.5">
                      {(['all', 'new', 'contacted', 'resolved'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setEnquiryFilter(status)}
                          className={`rounded border px-2.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                            enquiryFilter === status
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-neutral-300 bg-white text-neutral-700'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {enquiriesLoading ? (
                    <p className="py-10 text-center text-sm text-neutral-500">
                      Loading enquiries...
                    </p>
                  ) : enquiries.length === 0 ? (
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-10 text-center">
                      <p className="text-sm font-medium text-neutral-800">
                        No enquiries in this view yet.
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Submissions from the Contact form or any Enquire Now button appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {enquiries.map((enq) => {
                        const replyWa = `https://wa.me/${enq.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Hello ${enq.customerName}, regarding your Lucky Auto Spares enquiry (${enq.id})${enq.productName ? ` for ${enq.productName}` : ''}:`
                        )}`;
                        return (
                          <div
                            key={enq.id}
                            className="rounded-lg border border-neutral-200 bg-white p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                                  <span className="font-mono-tabular font-semibold text-neutral-900">
                                    {enq.id}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{new Date(enq.createdAt).toLocaleString()}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="capitalize">
                                    {enq.source.replace('_', ' ')}
                                  </span>
                                </div>
                                <h4 className="mt-1 text-sm font-bold text-neutral-950">
                                  {enq.customerName}{' '}
                                  <span className="font-mono-tabular font-normal text-neutral-600">
                                    ({enq.phone})
                                  </span>
                                </h4>
                              </div>

                              <div className="flex items-center gap-2">
                                <select
                                  value={enq.status}
                                  onChange={(e) =>
                                    void handleEnquiryStatus(
                                      enq.id,
                                      e.target.value as EnquiryStatus
                                    )
                                  }
                                  aria-label={`Status for enquiry ${enq.id}`}
                                  className="rounded border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-900"
                                >
                                  <option value="new">New</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="resolved">Resolved</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteEnquiry(enq.id)}
                                  aria-label={`Delete enquiry ${enq.id}`}
                                  className="rounded p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            {(enq.productName || enq.vehicleModel) && (
                              <p className="text-xs text-neutral-600">
                                {enq.productName && (
                                  <span>
                                    Part: <strong>{enq.productName}</strong> ({enq.productSku})
                                  </span>
                                )}
                                {enq.productName && enq.vehicleModel && (
                                  <span className="mx-2">·</span>
                                )}
                                {enq.vehicleModel && (
                                  <span>
                                    Vehicle: <strong>{enq.vehicleModel}</strong>
                                  </span>
                                )}
                              </p>
                            )}

                            <p className="rounded bg-neutral-50 px-3 py-2 text-xs leading-relaxed text-neutral-800">
                              {enq.message}
                            </p>

                            <div className="flex flex-wrap gap-2">
                              <a
                                href={`tel:${enq.phone}`}
                                className="inline-flex items-center gap-1.5 rounded border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:border-neutral-950"
                              >
                                <Phone className="h-3.5 w-3.5" />
                                <span>Call Customer</span>
                              </a>
                              <a
                                href={replyWa}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                              >
                                <MessageCircle className="h-3.5 w-3.5 text-red-500" />
                                <span>Reply on WhatsApp</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'store' && (
                <form onSubmit={handleSaveBusiness} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Displayed Phone Number
                    </label>
                    <input
                      type="text"
                      value={draftBusiness.phoneDisplay}
                      onChange={(e) =>
                        setDraftBusiness({ ...draftBusiness, phoneDisplay: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Dial Link Phone (digits & +)
                    </label>
                    <input
                      type="text"
                      value={draftBusiness.phoneDial}
                      onChange={(e) =>
                        setDraftBusiness({ ...draftBusiness, phoneDial: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      WhatsApp Number (Country code + digits)
                    </label>
                    <input
                      type="text"
                      value={draftBusiness.whatsappNumber}
                      onChange={(e) =>
                        setDraftBusiness({ ...draftBusiness, whatsappNumber: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={draftBusiness.email}
                      onChange={(e) =>
                        setDraftBusiness({ ...draftBusiness, email: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">
                      Shop Address
                    </label>
                    <input
                      type="text"
                      value={draftBusiness.address}
                      onChange={(e) =>
                        setDraftBusiness({ ...draftBusiness, address: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">
                      Business Hours
                    </label>
                    <input
                      type="text"
                      value={draftBusiness.hours}
                      onChange={(e) =>
                        setDraftBusiness({ ...draftBusiness, hours: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={savingId === 'business'}
                      className="inline-flex items-center gap-2 rounded-md bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>
                        {savingId === 'business' ? 'Saving...' : 'Save Store Contact Info'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'products' && (
                <div className="space-y-6">
                  {/* Add New Product Form */}
                  <form
                    onSubmit={handleAddProduct}
                    className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 space-y-3"
                  >
                    <p className="text-xs font-semibold text-neutral-900">Add New Spare Part</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Part Name *"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={newMainCat}
                        onChange={(e) => {
                          const cat = e.target.value as MainCategory;
                          setNewMainCat(cat);
                          setNewSubcat(CATEGORY_TREE[cat][0]);
                        }}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs"
                      >
                        {Object.keys(CATEGORY_TREE).map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <select
                        value={newSubcat}
                        onChange={(e) => setNewSubcat(e.target.value)}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs"
                      >
                        {CATEGORY_TREE[newMainCat].map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="SKU (Optional)"
                        value={newSku}
                        onChange={(e) => setNewSku(e.target.value)}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-mono-tabular"
                      />
                      <input
                        type="text"
                        placeholder="Price / Quote Label"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Availability Status"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        placeholder="Short description..."
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={savingId === 'new'}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{savingId === 'new' ? 'Adding...' : 'Add Item'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Editable List */}
                  <div className="space-y-3">
                    {products.map((orig) => {
                      const item = draftProducts[orig.id] ?? orig;
                      const isDirty =
                        item.name !== orig.name ||
                        item.priceLabel !== orig.priceLabel ||
                        item.stockStatus !== orig.stockStatus;

                      return (
                        <div
                          key={orig.id}
                          className="grid grid-cols-1 gap-3 rounded-md border border-neutral-200 p-3.5 sm:grid-cols-12 sm:items-center"
                        >
                          <div className="sm:col-span-4">
                            <p className="text-[11px] text-neutral-400">
                              {orig.subcategory} · {orig.sku}
                            </p>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => handleDraftField(orig.id, 'name', e.target.value)}
                              aria-label={`Edit name for ${orig.name}`}
                              className="mt-1 w-full rounded border border-neutral-200 px-2 py-1 text-xs font-semibold text-neutral-950"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <p className="text-[11px] text-neutral-400">Price Label</p>
                            <input
                              type="text"
                              value={item.priceLabel}
                              onChange={(e) =>
                                handleDraftField(orig.id, 'priceLabel', e.target.value)
                              }
                              aria-label={`Edit price for ${orig.name}`}
                              className="mt-1 w-full rounded border border-neutral-200 px-2 py-1 text-xs font-mono-tabular"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <p className="text-[11px] text-neutral-400">Availability</p>
                            <input
                              type="text"
                              value={item.stockStatus}
                              onChange={(e) =>
                                handleDraftField(orig.id, 'stockStatus', e.target.value)
                              }
                              aria-label={`Edit availability for ${orig.name}`}
                              className="mt-1 w-full rounded border border-neutral-200 px-2 py-1 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={!isDirty || savingId === orig.id}
                              onClick={() => void handleSaveProduct(orig.id)}
                              className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                                isDirty
                                  ? 'bg-neutral-950 text-white hover:bg-neutral-800'
                                  : 'bg-neutral-100 text-neutral-400 cursor-default'
                              }`}
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              disabled={savingId === orig.id}
                              onClick={() => void handleDeleteProduct(orig.id)}
                              aria-label={`Delete ${orig.name}`}
                              className="rounded p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
