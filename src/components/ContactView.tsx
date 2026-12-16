import React, { useState } from 'react';
import { Phone, MessageCircle, MapPin, Clock, Mail, CheckCircle2 } from 'lucide-react';
import { submitEnquiry } from '../services/api';
import { BusinessProfile, EnquiryRecord } from '../types/catalog';

interface ContactViewProps {
  business: BusinessProfile;
}

export const ContactView: React.FC<ContactViewProps> = ({ business }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedEnquiry, setSavedEnquiry] = useState<EnquiryRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 7) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (!message.trim()) {
      setError('Please describe the spare part or enquiry you need.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const record = await submitEnquiry({
        customerName: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        vehicleModel: vehicleModel.trim(),
        message: message.trim(),
        source: 'contact_form',
      });
      setSavedEnquiry(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    name.trim()
      ? `Hello Lucky Auto Spares,${savedEnquiry ? `\nRef: ${savedEnquiry.id}` : ''}\nName: ${name}\nPhone: ${phone}\nVehicle: ${vehicleModel || 'Not specified'}\nEnquiry: ${message}`
      : 'Hello Lucky Auto Spares, I would like to enquire about two-wheeler spare parts.'
  )}`;

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-neutral-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-red-500">
            Customer & Workshop Desk
          </p>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Contact Lucky Auto Spares
          </h1>
          <p className="mt-3 max-w-2xl text-base text-neutral-300">
            Reach us directly by phone or WhatsApp for immediate spare part checks, or submit your
            requirement below.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left: Direct Channels & Store Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-6">
              <h2 className="font-display text-2xl font-bold text-neutral-950">
                Direct Store Channels
              </h2>
              <p className="mt-1.5 text-xs text-neutral-500">
                Store contact details can be updated anytime from Store Manager.
              </p>

              <div className="mt-6 space-y-4">
                <a
                  href={`tel:${business.phoneDial}`}
                  className="flex items-center justify-between rounded-md border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-950"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-red-600 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-neutral-500">Direct Call</p>
                      <p className="font-mono-tabular text-sm font-semibold text-neutral-950">
                        {business.phoneDisplay}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-red-600">Call Now</span>
                </a>

                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-md border border-neutral-950 bg-neutral-950 p-4 text-white transition-colors hover:bg-neutral-800"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 text-red-500 shrink-0" />
                    <div>
                      <p className="text-xs text-neutral-400">Fast Part Check</p>
                      <p className="text-sm font-semibold">WhatsApp Enquiry Desk</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-red-500">Open Chat</span>
                </a>
              </div>

              <div className="mt-6 space-y-4 border-t border-neutral-200 pt-6 text-sm text-neutral-700">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-red-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-neutral-950">Store Location</p>
                    <p className="mt-0.5 text-neutral-600">{business.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-red-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-neutral-950">Business Hours</p>
                    <p className="mt-0.5 text-neutral-600">{business.hours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-red-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-neutral-950">Email</p>
                    <p className="mt-0.5 text-neutral-600 break-all">{business.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Validated Contact & Parts Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-neutral-200 bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-neutral-950">
                Send a Spare Part Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                Tell us your bike or scooty model and required part. Your enquiry is logged with
                our counter team for follow-up.
              </p>

              {savedEnquiry ? (
                <div className="mt-8 rounded-lg border border-neutral-200 bg-neutral-50 p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-neutral-950">
                        Enquiry Submitted ({savedEnquiry.id})
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600">
                        Thank you, {savedEnquiry.customerName}. Your request has been saved for our
                        store counter. For immediate pricing or stock confirmation, you can also
                        forward this request on WhatsApp or call us directly.
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <a
                          href={whatsappDirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Forward to WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSavedEnquiry(null);
                            setName('');
                            setPhone('');
                            setEmail('');
                            setVehicleModel('');
                            setMessage('');
                          }}
                          className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-900 hover:border-neutral-950 cursor-pointer"
                        >
                          Send Another Enquiry
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  {error && (
                    <div
                      role="alert"
                      className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-neutral-800">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name or workshop name"
                        className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-neutral-800">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 98XXXXXXXX"
                        className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm font-mono-tabular text-neutral-950 focus:border-neutral-950 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-neutral-800">
                        Email Address (Optional)
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-vehicle" className="block text-xs font-semibold text-neutral-800">
                        Two-Wheeler Make & Model
                      </label>
                      <input
                        id="contact-vehicle"
                        type="text"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="e.g. Honda Activa 6G / Splendor+"
                        className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-neutral-800">
                      Required Spare Parts / Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="List the spare parts, quantities, or service requirement..."
                      className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-md bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md border border-neutral-300 px-5 py-3 text-sm font-semibold text-neutral-900 hover:border-neutral-950 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-red-600" />
                      <span>Send via WhatsApp</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
