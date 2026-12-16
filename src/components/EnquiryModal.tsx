import React, { useEffect, useState } from 'react';
import { X, MessageCircle, Phone, CheckCircle2 } from 'lucide-react';
import { submitEnquiry } from '../services/api';
import { BusinessProfile, EnquiryContext, EnquiryRecord } from '../types/catalog';

interface EnquiryModalProps {
  isOpen: boolean;
  context: EnquiryContext | null;
  business: BusinessProfile;
  onClose: () => void;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  context,
  business,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedEnquiry, setSavedEnquiry] = useState<EnquiryRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSavedEnquiry(null);
      setError('');
      setNotes(context?.prefilledNote || '');
    }
  }, [isOpen, context]);

  if (!isOpen) return null;

  const product = context?.product;
  const whatsappText = [
    `Hello Lucky Auto Spares, I would like to enquire:`,
    savedEnquiry ? `Ref: ${savedEnquiry.id}` : null,
    product ? `Part: ${product.name} (${product.sku})` : null,
    name.trim() ? `Customer: ${name.trim()}` : null,
    phone.trim() ? `Phone: ${phone.trim()}` : null,
    vehicle.trim() ? `Vehicle Model: ${vehicle.trim()}` : null,
    notes.trim() ? `Details: ${notes.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    whatsappText
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const record = await submitEnquiry({
        customerName: name.trim(),
        phone: phone.trim(),
        vehicleModel: vehicle.trim(),
        productId: product?.id,
        message: notes.trim() || `Enquiry for ${product ? product.name : 'two-wheeler spares'}`,
        source: product ? 'product_page' : 'quick_enquiry',
      });
      setSavedEnquiry(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-950 px-6 py-4 text-white">
          <div>
            <h2 id="enquiry-modal-title" className="font-display text-xl font-bold">
              {product ? `Enquire: ${product.name}` : 'Quick Spare Part Enquiry'}
            </h2>
            {product && (
              <p className="mt-0.5 font-mono-tabular text-xs text-neutral-400">
                {product.sku} · {product.subcategory}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry modal"
            className="rounded-md p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {savedEnquiry ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                <CheckCircle2 className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-neutral-950">
                    Enquiry Logged ({savedEnquiry.id})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    Saved for {savedEnquiry.customerName}. For the fastest counter response on live
                    stock and pricing, tap below to send your pre-filled enquiry directly on
                    WhatsApp or call us.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send on WhatsApp</span>
                </a>
                <a
                  href={`tel:${business.phoneDial}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-900 hover:border-neutral-950"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call</span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="modal-name" className="block text-xs font-semibold text-neutral-800">
                    Your Name *
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name or workshop"
                    className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="modal-phone" className="block text-xs font-semibold text-neutral-800">
                    Phone Number *
                  </label>
                  <input
                    id="modal-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm font-mono-tabular text-neutral-950 focus:border-neutral-950 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="modal-vehicle" className="block text-xs font-semibold text-neutral-800">
                  Bike / Scooty Model
                </label>
                <input
                  id="modal-vehicle"
                  type="text"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  placeholder="e.g. Hero Splendor, Honda Activa, Bajaj Pulsar"
                  className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="modal-notes" className="block text-xs font-semibold text-neutral-800">
                  Part Details / Quantity
                </label>
                <textarea
                  id="modal-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share part requirements, oversize bore size, or quantity..."
                  className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-neutral-950 bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
                >
                  <MessageCircle className="h-4 w-4 text-red-500" />
                  <span>WhatsApp Now</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
