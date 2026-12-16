import React from 'react';
import { ArrowRight, CheckCircle2, Phone, MessageCircle } from 'lucide-react';
import { BRAND_IMAGES } from '../data/catalog';
import { BusinessProfile } from '../types/catalog';
import { PageRoute } from './Navbar';

interface AboutViewProps {
  business: BusinessProfile;
  onNavigate: (page: PageRoute) => void;
  onOpenEnquiry: () => void;
}

const MILESTONES = [
  {
    period: 'Foundation (~25 Years Ago)',
    title: 'Started with Everyday Rider Trust',
    detail:
      'Lucky Auto Spares began as a focused two-wheeler counter committed to supplying honest, genuine-grade spares without shortcuts.',
  },
  {
    period: 'Expansion Era',
    title: 'Full Motorcycle & Scooty Coverage',
    detail:
      'As gearless scooters and modern 4-stroke motorcycles transformed Indian roads, we expanded across 22 specialized engine, CVT, braking, and electrical categories.',
  },
  {
    period: 'Workshop Partnerships',
    title: 'Preferred Partner for Local Mechanics',
    detail:
      'Built lasting relationships with neighborhood garages and service bays through reliable fitment guidance and fair, consistent pricing.',
  },
  {
    period: 'Digital Forward',
    title: 'Carrying Our Legacy Online',
    detail:
      'Now riders and workshops can browse our two-wheeler spare part divisions, check component details, and send instant WhatsApp or direct enquiries online.',
  },
];

const CORE_VALUES = [
  {
    title: 'Genuine Quality First',
    description:
      'Safety-critical components like brake shoes, piston kits, drive chains, and CVT belts are sourced with strict attention to OEM specifications.',
  },
  {
    title: 'Affordable & Transparent Pricing',
    description:
      'Quality maintenance should remain accessible for daily commuters and independent workshops alike—no inflated markups.',
  },
  {
    title: 'Customer Satisfaction & Fitment Accuracy',
    description:
      'Our 25 years of hands-on experience ensure you get the exact part matching your two-wheeler model and engine generation.',
  },
  {
    title: 'Long-Term Relationships',
    description:
      'Most of our customers return year after year—from their first commuter bike to their family scooter—because trust is our real inventory.',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({
  business,
  onNavigate,
  onOpenEnquiry,
}) => {
  const whatsappUrl = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Auto Spares, I would like to connect regarding spare parts.'
  )}`;

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="bg-neutral-950 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-red-500">
              About Lucky Auto Spares
            </p>
            <h1 className="font-display mt-3 text-4xl font-bold tracking-tight text-white text-balance sm:text-5xl">
              25 Years of Two-Wheeler Expertise, Built for Modern Riders.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-neutral-300 sm:text-lg">
              For approximately two and a half decades, Lucky Auto Spares has been a dependable
              name for motorcycle and scooty spare parts—combining genuine quality, competitive
              pricing, and personal service.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Story Split */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:px-8">
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
              <img
                src={BRAND_IMAGES.heritageWorkshop}
                alt="Inside the Lucky Auto Spares two-wheeler parts counter"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-neutral-950 text-balance">
              From Counter Trust to Digital Convenience
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              Two-wheelers keep families moving, businesses running, and daily commutes reliable.
              Since our earliest days around 25 years ago, our promise at Lucky Auto Spares has
              remained simple: stock dependable parts, price them honestly, and stand behind every
              component that leaves our counter.
            </p>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              Today, we are carrying this legacy forward into the digital era—making it effortless
              for riders, fleet operators, and workshop mechanics to search our catalogue across
              motorcycle, scooty, oil, and accessory divisions and connect directly via call or
              WhatsApp.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('catalogue')}
                className="inline-flex items-center gap-2 rounded-md bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer"
              >
                <span>Explore Product Catalogue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex items-center gap-2 rounded-md border border-neutral-300 px-5 py-3 text-sm font-semibold text-neutral-900 hover:border-neutral-950 transition-colors cursor-pointer"
              >
                <span>Send an Enquiry</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="border-y border-neutral-200 bg-neutral-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-red-600">Our Standards</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-neutral-950 text-balance">
              What Guides Every Recommendation
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="rounded-lg border border-neutral-200 bg-white p-7"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-red-600 shrink-0" />
                  <h3 className="font-display text-xl font-bold text-neutral-950">{val.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 25-Year Journey Timeline */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-red-600">Journey</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-neutral-950">
              A Quarter Century in Two-Wheeler Spares
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {MILESTONES.map((step, index) => (
              <div
                key={step.title}
                className="rounded-lg border border-neutral-200 bg-white p-6"
              >
                <p className="font-mono-tabular text-xs font-semibold text-red-600">
                  0{index + 1}. {step.period}
                </p>
                <h3 className="font-display mt-2.5 text-xl font-bold text-neutral-950">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">{step.detail}</p>
              </div>
            ))}
          </div>

          {/* Direct Store Contact Bar */}
          <div className="mt-14 flex flex-col gap-6 rounded-lg border border-neutral-200 bg-neutral-950 p-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-2xl font-bold">
                Partner With Lucky Auto Spares
              </h3>
              <p className="mt-1.5 text-sm text-neutral-300">
                Whether you are an independent workshop or a rider maintaining your own bike, we
                are ready to help.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={`tel:${business.phoneDial}`}
                className="inline-flex items-center gap-2 rounded-md border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-white hover:border-white transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>Call Now</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
