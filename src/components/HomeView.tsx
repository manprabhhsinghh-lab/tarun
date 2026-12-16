import React from 'react';
import { ArrowRight, Phone, MessageCircle, ChevronRight } from 'lucide-react';
import { BRAND_IMAGES, CATEGORY_TREE } from '../data/catalog';
import { BusinessProfile, MainCategory, ProductItem } from '../types/catalog';
import { PageRoute } from './Navbar';

interface HomeViewProps {
  business: BusinessProfile;
  products: ProductItem[];
  onExploreProducts: () => void;
  onSelectCategory: (category: MainCategory) => void;
  onSelectProduct: (product: ProductItem) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenEnquiry: (product?: ProductItem) => void;
}

const FEATURED_CATEGORIES: {
  category: MainCategory;
  image: string;
  summary: string;
  previewCount: number;
}[] = [
  {
    category: 'Motorcycle Spare Parts',
    image: BRAND_IMAGES.motorcycleParts,
    summary:
      'Complete drivetrain, top-end engine, braking, filtration, cable, and electrical spares built for commuter and performance motorcycles.',
    previewCount: 10,
  },
  {
    category: 'Scooty Spare Parts',
    image: BRAND_IMAGES.scootyParts,
    summary:
      'CVT drive belts, variator rollers, combi-brake shoes, hydraulic shock absorbers, body panels, and starter assemblies for gearless scooters.',
    previewCount: 7,
  },
  {
    category: 'Other Products',
    image: BRAND_IMAGES.oilsAccessories,
    summary:
      'JASO MA2 & MB 4T engine oils, O-ring chain lubricants, mirrors, grips, maintenance fluids, and everyday workshop essentials.',
    previewCount: 5,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    num: '01.',
    title: 'Genuine & Quality-Checked Spares',
    body: 'Every piston kit, clutch assembly, belt, and brake component is sourced from trusted OEM-grade manufacturers so riders get safe, consistent performance.',
  },
  {
    num: '02.',
    title: 'Honest & Competitive Pricing',
    body: 'Direct sourcing and long-standing supplier relationships allow us to offer dependable two-wheeler components at fair everyday prices.',
  },
  {
    num: '03.',
    title: 'Comprehensive Two-Wheeler Range',
    body: 'From 100cc commuter motorcycles to 125cc gearless scooties, we stock hard-to-find engine internals alongside routine service consumables.',
  },
  {
    num: '04.',
    title: '25 Years of Counter Expertise',
    body: 'Decades of hands-on counter experience help mechanics and vehicle owners identify the exact fitment on the first visit.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Before working with Lucky Auto Spares, sourcing matching variator rollers and genuine CVT belts for older scooters took multiple market runs. Now one call gets our workshop the right fitment the same day.',
    name: 'Rajesh Sharma',
    role: 'Owner, Sharma Two-Wheeler Workshop',
    context: '12+ years sourcing motorcycle & scooty spares',
  },
  {
    quote:
      'I needed a complete chain set and clutch plates for my daily commuter bike. They guided me to the exact OEM-spec kit instead of pushing expensive extras, and the bike has run smoothly for months.',
    name: 'Vikramjit Singh',
    role: 'Daily Commuter Rider',
    context: 'Motorcycle drivetrain & maintenance customer',
  },
  {
    quote:
      'Reliability matters when our service bay has ten bikes waiting. Their stock accuracy on brake shoes, cables, and 4T engine oils keeps our turnaround quick and our customers confident.',
    name: 'Imran Khan',
    role: 'Lead Mechanic, City Care Service Point',
    context: 'Regular trade & fleet spare parts buyer',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  business,
  onExploreProducts,
  onSelectCategory,
  onNavigate,
  onOpenEnquiry,
}) => {
  const whatsappUrl = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Auto Spares, I would like to enquire about two-wheeler spare parts.'
  )}`;

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="absolute inset-0">
          <img
            src={BRAND_IMAGES.heroMotorcycle}
            alt="Precision modern motorcycle parked in a dark architectural studio"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-70"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-neutral-950 to-transparent"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-neutral-300">
              {business.name} <span aria-hidden="true" className="mx-2 text-red-600">·</span>{' '}
              Approximately 25 Years of Two-Wheeler Expertise
            </p>

            <h1 className="font-display mt-4 text-4xl font-bold tracking-tight text-white text-balance sm:text-5xl lg:text-6xl leading-[1.05]">
              Your Trusted Destination for Two-Wheeler Spare Parts.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              Genuine quality, affordable pricing, and reliable motorcycle and scooty components
              under one roof—built on long-term relationships with riders and workshops.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreProducts}
                className="inline-flex items-center gap-2.5 rounded-md bg-red-600 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 cursor-pointer"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 rounded-md border border-neutral-600 bg-neutral-900/70 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white hover:bg-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>

        {/* Full-width Proof Strip anchored neatly below hero */}
        <div className="relative border-t border-neutral-800/90 bg-neutral-950/90">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-neutral-800/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0 px-4 sm:px-6 lg:px-8">
            <div className="py-5 pr-4">
              <p className="font-display text-2xl font-bold text-white font-mono-tabular">
                ~25 Years
              </p>
              <p className="mt-1 text-xs text-neutral-400">Experience in Two-Wheeler Spares</p>
            </div>
            <div className="py-5 px-4">
              <p className="font-display text-2xl font-bold text-white font-mono-tabular">
                22 Categories
              </p>
              <p className="mt-1 text-xs text-neutral-400">Motorcycle, Scooty & Maintenance</p>
            </div>
            <div className="py-5 pr-4 sm:px-4">
              <p className="font-display text-2xl font-bold text-white">Genuine Spec</p>
              <p className="mt-1 text-xs text-neutral-400">OEM-Matched Fitment & Durability</p>
            </div>
            <div className="py-5 pl-4">
              <p className="font-display text-2xl font-bold text-white">Direct Support</p>
              <p className="mt-1 text-xs text-neutral-400">WhatsApp & Counter Call Assistance</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PRODUCT CATEGORIES */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-red-600">
                Product Divisions
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-neutral-950 text-balance sm:text-4xl">
                Complete Two-Wheeler Spare Part Coverage
              </h2>
            </div>
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900 hover:text-red-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Full Catalogue</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {FEATURED_CATEGORIES.map((item) => {
              const subList = CATEGORY_TREE[item.category];
              return (
                <article
                  key={item.category}
                  className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-neutral-300"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                    <img
                      src={item.image}
                      alt={item.category}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="text-xs font-medium text-neutral-500">
                      <span>{item.previewCount} Subcategories</span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>Genuine Quality</span>
                    </div>
                    <h3 className="font-display mt-2 text-2xl font-bold text-neutral-950">
                      {item.category}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                      {item.summary}
                    </p>
                    <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                      {subList.slice(0, 5).join(' · ')}
                      {subList.length > 5 ? ` · +${subList.length - 5} more` : ''}
                    </p>
                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        onClick={() => onSelectCategory(item.category)}
                        className="inline-flex w-full items-center justify-between rounded-md border border-neutral-900 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white cursor-pointer"
                      >
                        <span>Browse {item.category}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE LUCKY AUTO SPARES + 25-YEAR LEGACY */}
      <section className="border-y border-neutral-200 bg-neutral-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            {/* Left: Legacy Story & Workshop Visual */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-red-600">
                  25-Year Legacy & Craftsmanship
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-neutral-950 text-balance sm:text-4xl">
                  Built on Trust. Ready for the Digital Era.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-neutral-600">
                  For approximately 25 years, Lucky Auto Spares has stood beside everyday riders,
                  local mechanics, and service centres with dependable two-wheeler spare parts. We
                  are carrying that same counter-level honesty into an easy-to-browse digital
                  catalogue.
                </p>
              </div>

              <div className="mt-8 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-900">
                <img
                  src={BRAND_IMAGES.heritageWorkshop}
                  alt="Lucky Auto Spares organized two-wheeler parts counter and shelving"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-950 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <span>Read Our Full 25-Year Story</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right: Why Choose Lucky Auto Spares Editorial Grid */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 sm:grid-cols-2">
                {WHY_CHOOSE_ITEMS.map((item) => (
                  <div key={item.num} className="bg-white p-8">
                    <p className="font-mono-tabular text-sm font-semibold text-red-600">
                      {item.num}
                    </p>
                    <h3 className="font-display mt-3 text-xl font-bold text-neutral-950">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CUSTOMER TESTIMONIALS (Adjacent to Legacy & Why Choose Claims) */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-red-600">
              Trusted by Mechanics & Riders
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-neutral-950 text-balance sm:text-4xl">
              Long-Term Relationships Built Part by Part
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-white p-7"
              >
                <blockquote className="text-sm leading-relaxed text-neutral-700">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-neutral-100 pt-4">
                  <p className="text-sm font-semibold text-neutral-950">{t.name}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {t.role} <span aria-hidden="true">·</span> {t.context}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DIRECT CONVERSION / CONTACT STRIP */}
      <section className="bg-neutral-950 py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
              Need a Specific Motorcycle or Scooty Part Today?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-300 sm:text-base">
              Share your vehicle model and required component. Our counter team confirms fitment,
              availability, and pricing promptly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-red-600 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Enquiry</span>
            </a>
            <a
              href={`tel:${business.phoneDial}`}
              className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-white"
            >
              <Phone className="h-4 w-4" />
              <span>Call Store</span>
            </a>
            <button
              type="button"
              onClick={() => onOpenEnquiry()}
              className="inline-flex items-center gap-2 rounded-md border border-neutral-700 px-5 py-3 text-sm font-semibold text-neutral-200 whitespace-nowrap shrink-0 transition-colors hover:border-white hover:text-white cursor-pointer"
            >
              <span>Enquiry Form</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
