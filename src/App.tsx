import { useEffect, useMemo, useState } from 'react';
import { AboutView } from './components/AboutView';
import { CatalogueManagerModal } from './components/CatalogueManagerModal';
import { CatalogueView } from './components/CatalogueView';
import { ContactView } from './components/ContactView';
import { EnquiryModal } from './components/EnquiryModal';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar, PageRoute } from './components/Navbar';
import { ProductDetailView } from './components/ProductDetailView';
import { DEFAULT_BUSINESS_PROFILE, INITIAL_PRODUCTS } from './data/catalog';
import { fetchBusinessProfile, fetchProducts } from './services/api';
import {
  BusinessProfile,
  EnquiryContext,
  MainCategory,
  ProductItem,
} from './types/catalog';

export default function App() {
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [business, setBusiness] = useState<BusinessProfile>(DEFAULT_BUSINESS_PROFILE);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMainCategory, setSelectedMainCategory] = useState<MainCategory | 'All'>('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState('All');

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryContext, setEnquiryContext] = useState<EnquiryContext | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchProducts(), fetchBusinessProfile()])
      .then(([serverProducts, serverBusiness]) => {
        if (!active) return;
        if (Array.isArray(serverProducts) && serverProducts.length > 0) {
          setProducts(serverProducts);
        }
        if (serverBusiness) {
          setBusiness(serverBusiness);
        }
      })
      .catch(() => {
        // Retain initial bundled fallback if backend is restarting
      });
    return () => {
      active = false;
    };
  }, []);

  const navigateTo = (page: PageRoute) => {
    setCurrentPage(page);
    if (page !== 'product') {
      setSelectedProductId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: MainCategory) => {
    setSelectedMainCategory(category);
    setSelectedSubcategory('All');
    setSearchQuery('');
    navigateTo('catalogue');
  };

  const handleSelectProduct = (product: ProductItem) => {
    setSelectedProductId(product.id);
    setCurrentPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEnquiry = (product?: ProductItem, prefilledNote?: string) => {
    setEnquiryContext({ product, prefilledNote });
    setEnquiryOpen(true);
  };

  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter(
        (p) =>
          p.id !== activeProduct.id && p.mainCategory === activeProduct.mainCategory
      )
      .slice(0, 3);
  }, [products, activeProduct]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-950">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        onOpenEnquiry={() => handleOpenEnquiry()}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomeView
            business={business}
            products={products}
            onExploreProducts={() => {
              setSelectedMainCategory('All');
              setSelectedSubcategory('All');
              navigateTo('catalogue');
            }}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
            onNavigate={navigateTo}
            onOpenEnquiry={(prod) => handleOpenEnquiry(prod)}
          />
        )}

        {currentPage === 'catalogue' && (
          <CatalogueView
            products={products}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedMainCategory={selectedMainCategory}
            onSelectMainCategory={setSelectedMainCategory}
            selectedSubcategory={selectedSubcategory}
            onSelectSubcategory={setSelectedSubcategory}
            onSelectProduct={handleSelectProduct}
            onOpenEnquiry={(prod) => handleOpenEnquiry(prod)}
            onOpenManager={() => setManagerOpen(true)}
          />
        )}

        {currentPage === 'product' && activeProduct && (
          <ProductDetailView
            product={activeProduct}
            relatedProducts={relatedProducts}
            business={business}
            onBackToCatalogue={() => navigateTo('catalogue')}
            onSelectProduct={handleSelectProduct}
            onOpenEnquiry={(prod, note) => handleOpenEnquiry(prod, note)}
          />
        )}

        {currentPage === 'about' && (
          <AboutView
            business={business}
            onNavigate={navigateTo}
            onOpenEnquiry={() => handleOpenEnquiry()}
          />
        )}

        {currentPage === 'contact' && <ContactView business={business} />}
      </main>

      <Footer
        business={business}
        onNavigate={navigateTo}
        onSelectCategory={handleSelectCategory}
      />

      <EnquiryModal
        isOpen={enquiryOpen}
        context={enquiryContext}
        business={business}
        onClose={() => setEnquiryOpen(false)}
      />

      <CatalogueManagerModal
        isOpen={managerOpen}
        products={products}
        business={business}
        adminToken={adminToken}
        onAuthTokenChange={setAdminToken}
        onProductsChange={setProducts}
        onBusinessChange={setBusiness}
        onClose={() => setManagerOpen(false)}
      />
    </div>
  );
}
