import React, { useMemo } from 'react';
import { Search, SlidersHorizontal, ArrowRight, X, Settings2 } from 'lucide-react';
import { CATEGORY_TREE } from '../data/catalog';
import { MainCategory, ProductItem } from '../types/catalog';
import { PartVisual } from './PartVisual';

interface CatalogueViewProps {
  products: ProductItem[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedMainCategory: MainCategory | 'All';
  onSelectMainCategory: (cat: MainCategory | 'All') => void;
  selectedSubcategory: string;
  onSelectSubcategory: (sub: string) => void;
  onSelectProduct: (product: ProductItem) => void;
  onOpenEnquiry: (product?: ProductItem) => void;
  onOpenManager: () => void;
}

const MAIN_CATEGORIES: (MainCategory | 'All')[] = [
  'All',
  'Motorcycle Spare Parts',
  'Scooty Spare Parts',
  'Other Products',
];

export const CatalogueView: React.FC<CatalogueViewProps> = ({
  products,
  searchQuery,
  onSearchChange,
  selectedMainCategory,
  onSelectMainCategory,
  selectedSubcategory,
  onSelectSubcategory,
  onSelectProduct,
  onOpenEnquiry,
  onOpenManager,
}) => {
  const availableSubcategories = useMemo(() => {
    if (selectedMainCategory === 'All') {
      return [
        ...CATEGORY_TREE['Motorcycle Spare Parts'],
        ...CATEGORY_TREE['Scooty Spare Parts'],
        ...CATEGORY_TREE['Other Products'],
      ];
    }
    return CATEGORY_TREE[selectedMainCategory];
  }, [selectedMainCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (selectedMainCategory !== 'All' && item.mainCategory !== selectedMainCategory) {
        return false;
      }
      if (selectedSubcategory !== 'All' && item.subcategory !== selectedSubcategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.name,
        item.sku,
        item.mainCategory,
        item.subcategory,
        item.shortDescription,
        ...item.compatibility,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, searchQuery, selectedMainCategory, selectedSubcategory]);

  const handleResetFilters = () => {
    onSearchChange('');
    onSelectMainCategory('All');
    onSelectSubcategory('All');
  };

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Dark Header Band */}
      <section className="bg-neutral-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-red-500">
                Two-Wheeler Spare Parts Directory
              </p>
              <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Product Catalogue
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Search motorcycle spares, scooty components, lubricants, and accessories. Prices
                and stock figures use editable placeholders—contact our counter for live quotes.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenManager}
              className="inline-flex items-center gap-2 self-start rounded-md border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-200 whitespace-nowrap shrink-0 transition-colors hover:border-white hover:text-white cursor-pointer"
            >
              <Settings2 className="h-4 w-4 text-red-500" />
              <span>Manage Catalogue & Store Info</span>
            </button>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Toolbar */}
      <section className="border-b border-neutral-200 bg-neutral-50 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Box */}
            <div className="relative w-full lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search part name, bike type, SKU, or category..."
                aria-label="Search spare parts catalogue"
                className="w-full rounded-md border border-neutral-300 bg-white py-2.5 pl-10 pr-10 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-red-600/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Main Category Segmented Controls */}
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-md bg-neutral-200/70 p-1"
              role="tablist"
              aria-label="Filter by main category"
            >
              {MAIN_CATEGORIES.map((cat) => {
                const active = selectedMainCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      onSelectMainCategory(cat);
                      onSelectSubcategory('All');
                    }}
                    className={`rounded px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-700 hover:bg-white/80 hover:text-neutral-950'
                    }`}
                  >
                    {cat === 'All' ? 'All Spares' : cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subcategory Filter Row */}
          <div className="flex items-start gap-3">
            <div className="hidden sm:flex items-center gap-1.5 pt-1.5 text-xs font-medium text-neutral-500 whitespace-nowrap shrink-0">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Subcategory:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onSelectSubcategory('All')}
                className={`rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedSubcategory === 'All'
                    ? 'border-red-600 bg-red-600 text-white'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                }`}
              >
                All Subcategories
              </button>
              {availableSubcategories.map((sub) => {
                const active = selectedSubcategory === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => onSelectSubcategory(sub)}
                    className={`rounded border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between border-b border-neutral-200 pb-4 text-xs text-neutral-500">
            <p className="font-mono-tabular">
              Showing <span className="font-semibold text-neutral-950">{filteredProducts.length}</span>{' '}
              {filteredProducts.length === 1 ? 'component' : 'components'}
            </p>
            {(searchQuery || selectedMainCategory !== 'All' || selectedSubcategory !== 'All') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-semibold text-red-600 hover:text-red-700 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
              <h2 className="font-display text-2xl font-bold text-neutral-950">
                No Matching Spare Parts Found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
                Try clearing your search terms or ask our counter directly—we stock many more OEM
                and aftermarket model-specific spares in-store.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 hover:border-neutral-950 cursor-pointer"
                >
                  Show All Categories
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEnquiry()}
                  className="rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer"
                >
                  Request Unlisted Part
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
                >
                  {/* Visual Slot */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    aria-label={`View details for ${product.name}`}
                  >
                    <PartVisual
                      imageUrl={product.imageUrl}
                      schematic={product.schematic}
                      alt={product.name}
                      sku={product.sku}
                      className="h-full w-full"
                    />
                  </button>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    {/* Unboxed Metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                      <span className="truncate">
                        {product.mainCategory.replace(' Spare Parts', '')}{' '}
                        <span aria-hidden="true">·</span> {product.subcategory}
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] text-neutral-400">
                        {product.sku}
                      </span>
                    </div>

                    <h2 className="font-display mt-2 text-xl font-bold text-neutral-950">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left hover:text-red-600 transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600">
                      {product.shortDescription}
                    </p>

                    {/* Editable Price & Stock Placeholders */}
                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4 text-xs">
                      <div>
                        <p className="text-neutral-400">Price</p>
                        <p className="mt-0.5 font-mono-tabular font-medium text-neutral-900">
                          {product.priceLabel}
                        </p>
                      </div>
                      <div>
                        <p className="text-neutral-400">Availability</p>
                        <p className="mt-0.5 font-medium text-neutral-700">
                          {product.stockStatus}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-auto pt-5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-300 px-3.5 py-2.5 text-xs font-semibold text-neutral-900 whitespace-nowrap transition-colors hover:border-neutral-950 cursor-pointer"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenEnquiry(product)}
                        className="inline-flex flex-1 items-center justify-center rounded-md bg-red-600 px-3.5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-red-700 cursor-pointer"
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
