import React from 'react';
import { Phone, MessageCircle, Mail, MapPin } from 'lucide-react';
import { BusinessProfile, MainCategory } from '../types/catalog';
import { PageRoute } from './Navbar';

interface FooterProps {
  business: BusinessProfile;
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (category: MainCategory) => void;
}

export const Footer: React.FC<FooterProps> = ({
  business,
  onNavigate,
  onSelectCategory,
}) => {
  const whatsappUrl = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Auto Spares, I would like to enquire about two-wheeler spare parts.'
  )}`;

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div>
            <p className="font-display text-2xl font-bold tracking-wider text-white">
              {business.name}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">
              Approximately 25 years of experience supplying genuine motorcycle and scooty spare
              parts, lubricants, and accessories to riders and workshops.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-white">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalogue')}
                  className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Product Catalogue
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  About Us (25-Year Legacy)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Contact & Location
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white">Spare Part Divisions</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {(
                [
                  'Motorcycle Spare Parts',
                  'Scooty Spare Parts',
                  'Other Products',
                ] as MainCategory[]
              ).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white">Direct Contact</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${business.phoneDial}`}
                  className="inline-flex items-center gap-2.5 text-neutral-300 hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4 text-red-500 shrink-0" />
                  <span className="font-mono-tabular">{business.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-neutral-300 hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-red-500 shrink-0" />
                  <span>WhatsApp Enquiry Desk</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${business.email}`}
                  className="inline-flex items-center gap-2.5 text-neutral-400 hover:text-white transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-red-500 shrink-0" />
                  <span>{business.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-neutral-400">
                <MapPin className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span>{business.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-neutral-800/80 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {business.name}. All rights reserved.
          </p>
          <p>{business.hours}</p>
        </div>
      </div>
    </footer>
  );
};
