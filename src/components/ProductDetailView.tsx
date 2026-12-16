import React, { useState } from 'react';
import { ArrowLeft, Phone, MessageCircle, Layers, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { BusinessProfile, ProductItem } from '../types/catalog';
import { PartVisual } from './PartVisual';

interface ProductDetailViewProps {
  product: ProductItem;
  relatedProducts: ProductItem[];
  business: BusinessProfile;
  onBackToCatalogue: () => void;
  onSelectProduct: (product: ProductItem) => void;
  onOpenEnquiry: (product: ProductItem, prefilledNote?: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  relatedProducts,
  business,
  onBackToCatalogue,
  onSelectProduct,
  onOpenEnquiry,
}) => {
  const [preferSchematic, setPreferSchematic] = useState(false);
  const [vehicleModel, setVehicleModel] = useState('');
  const [quantity, setQuantity] = useState('1');

  const whatsappMessage = [
    `Hello Lucky Auto Spares, I would like to enquire about:`,
    `Part: ${product.name} (${product.sku})`,
    `Category: ${product.mainCategory} - ${product.subcategory}`,
    vehicleModel.trim() ? `Vehicle Model: ${vehicleModel.trim()}` : null,
    `Quantity: ${quantity || '1'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const prefilledNote = [
    vehicleModel.trim() ? `Vehicle Model: ${vehicleModel.trim()}` : null,
    `Requested Qty: ${quantity || '1'}`,
  ]
    .filter(Boolean)
    .join(' | ');

  return (
    <div className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <button
              type="button"
              onClick={onBackToCatalogue}
              className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 hover:text-red-600 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Catalogue</span>
            </button>
            <span aria-hidden="true">/</span>
            <span>{product.mainCategory}</span>
            <span aria-hidden="true">/</span>
            <span className="text-neutral-900 font-medium">{product.subcategory}</span>
          </div>
          <span className="font-mono-tabular text-xs text-neutral-500">SKU: {product.sku}</span>
        </div>
      </div>

      {/* Main Sticky Two-Column Product Module */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8">
          {/* Left: Product Visual & Schematic Toggle */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-950">
              <div className="aspect-[4/3] w-full">
                <PartVisual
                  imageUrl={product.imageUrl}
                  schematic={product.schematic}
                  alt={product.name}
                  sku={product.sku}
                  preferSchematic={preferSchematic}
                  className="h-full w-full"
                />
              </div>
            </div>

            {product.imageUrl && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreferSchematic(false)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    !preferSchematic
                      ? 'border-neutral-950 bg-neutral-950 text-white'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Studio Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreferSchematic(true)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    preferSchematic
                      ? 'border-neutral-950 bg-neutral-950 text-white'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Technical Diagram</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Contiguous Product Specification & Enquiry Module */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-red-600">
              {product.mainCategory} · {product.subcategory}
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              {product.fullDescription}
            </p>

            {/* Editable Price & Stock Status Box */}
            <div className="mt-6 grid grid-cols-1 gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-neutral-500">Pricing</p>
                <p className="mt-1 font-mono-tabular text-base font-semibold text-neutral-950">
                  {product.priceLabel}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-neutral-500">Stock Availability</p>
                <p className="mt-1 text-base font-semibold text-neutral-950">
                  {product.stockStatus}
                </p>
              </div>
            </div>

            {/* Compatibility Text Line */}
            <div className="mt-6 border-t border-neutral-200 pt-5">
              <p className="text-xs font-semibold text-neutral-500">Typical Two-Wheeler Fitment</p>
              <p className="mt-1.5 text-sm text-neutral-800">
                {product.compatibility.join(' · ')}
              </p>
            </div>

            {/* Quick Enquiry Fitment Inputs */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="pdp-vehicle-model"
                  className="block text-xs font-medium text-neutral-700"
                >
                  Your Bike / Scooty Model (Optional)
                </label>
                <input
                  id="pdp-vehicle-model"
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="e.g. 125cc Commuter / Activa / Pulsar"
                  className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="pdp-quantity"
                  className="block text-xs font-medium text-neutral-700"
                >
                  Quantity
                </label>
                <input
                  id="pdp-quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-mono-tabular text-neutral-950 focus:border-neutral-950 focus:outline-none"
                />
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onOpenEnquiry(product, prefilledNote)}
                className="inline-flex flex-1 items-center justify-center rounded-md bg-red-600 px-5 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-red-700 cursor-pointer"
              >
                Enquire Now
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-neutral-950 px-5 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-neutral-800"
              >
                <MessageCircle className="h-4 w-4 text-red-500" />
                <span>WhatsApp Enquiry</span>
              </a>
              <a
                href={`tel:${business.phoneDial}`}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 px-5 py-3.5 text-sm font-semibold text-neutral-900 whitespace-nowrap transition-colors hover:border-neutral-950"
              >
                <Phone className="h-4 w-4" />
                <span>Call Store</span>
              </a>
            </div>

            {/* Technical Specifications Table */}
            <div className="mt-10">
              <h2 className="font-display text-xl font-bold text-neutral-950">
                Component Specifications
              </h2>
              <div className="mt-3 overflow-hidden rounded-lg border border-neutral-200">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-neutral-200">
                    <tr className="bg-neutral-50/70">
                      <th className="w-2/5 px-4 py-3 font-medium text-neutral-600">
                        Catalogue Reference
                      </th>
                      <td className="px-4 py-3 font-mono-tabular text-neutral-950">
                        {product.sku}
                      </td>
                    </tr>
                    {product.specs.map((spec) => (
                      <tr key={spec.label} className="bg-white">
                        <th className="w-2/5 px-4 py-3 font-medium text-neutral-600">
                          {spec.label}
                        </th>
                        <td className="px-4 py-3 text-neutral-950">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Spare Parts */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-neutral-200 bg-neutral-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-neutral-950">
              More in {product.mainCategory}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProducts.map((rel) => (
                <article
                  key={rel.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(rel)}
                    className="aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
                  >
                    <PartVisual
                      imageUrl={rel.imageUrl}
                      schematic={rel.schematic}
                      alt={rel.name}
                      sku={rel.sku}
                      className="h-full w-full"
                    />
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-neutral-500">{rel.subcategory}</p>
                    <h3 className="font-display mt-1 text-lg font-bold text-neutral-950">
                      {rel.name}
                    </h3>
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(rel)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        <span>Inspect Part</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
