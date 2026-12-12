import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import ProductDetails from './pages/ProductDetails';
import Admin from './pages/Admin';
import HeroLanding from './components/HeroLanding';
import ProductCatalog from './components/ProductCatalog';
import ShortlistDrawer from './components/ShortlistDrawer';
import CustomOrderModal from './components/CustomOrderModal';
import InfoModal from './components/InfoModal';
import ErrorBoundary from './components/ErrorBoundary';
import { buildWhatsAppUrl } from './constants/contact';
import { formatProductPrice } from './utils/productShare';

// Set dynamic base URL for production APIs (Vercel) vs local dev
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '';

// Reusable storefront layout component
const StorefrontLayout = ({
  children,
  shortlist = [],
  setIsShortlistOpen,
  isAdmin,
  showAdminTable,
  setShowAdminTable,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  products = [],
  handleDeleteProduct,
  onOpenCustomOrder,
  onOpenInfoModal,
  onSelectFooterStyle
}) => {
  const safeShortlist = Array.isArray(shortlist) ? shortlist : [];
  const safeProducts = Array.isArray(products) ? products : [];
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToCatalog = (styleFilter) => {
    setIsMobileMenuOpen(false);
    if (styleFilter !== undefined && onSelectFooterStyle) {
      onSelectFooterStyle(styleFilter);
    }

    const doScroll = () => {
      const el = document.getElementById('product-catalog');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(doScroll, 120);
    } else {
      doScroll();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] relative text-[#0F172A]">
      {/* Admin Mode Bar (Visible when authenticated) */}
      {isAdmin && (
        <div className="bg-[#0F172A] text-white px-4 sm:px-6 py-2 flex justify-between items-center z-[100] relative text-xs border-b border-slate-700">
          <div className="font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Admin Mode Active
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setShowAdminTable(true)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-1 rounded-lg transition-colors cursor-pointer font-semibold"
            >
              Manage Products
            </button>
            <Link
              to="/admin"
              className="bg-[#D97706] hover:bg-amber-600 text-white px-3 py-1 rounded-lg font-semibold transition-colors shadow-xs"
            >
              + Add Product
            </Link>
          </div>
        </div>
      )}

      {/* Full-Width Top Navigation Bar (68px height, #1E293B) */}
      <header className="sticky top-0 z-50 w-full bg-[#1E293B] text-white border-b border-slate-700/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[68px] py-2.5 flex justify-between items-center gap-4">
          {/* Left: Brand Emblem + Title + 1-line tagline */}
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-3 group min-w-0"
          >
            <div className="w-9 h-9 rounded-lg bg-[#D97706] text-white flex items-center justify-center flex-shrink-0 shadow-xs group-hover:bg-amber-500 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3L4 9v12h16V9l-8-6z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 21v-6a3 3 0 016 0v6" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="block text-base sm:text-lg font-bold tracking-tight text-white leading-tight truncate">
                Vishwakarma Wood Art
              </span>
              <span className="block text-[11px] text-slate-300 leading-tight truncate">
                Handcrafted Wooden Sanctums • UK, USA &amp; Canada
              </span>
            </div>
          </Link>

          {/* Right: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-4" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => scrollToCatalog()}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Browse Mandirs
            </button>

            <button
              type="button"
              onClick={() => setIsShortlistOpen(true)}
              className="relative px-3 py-1.5 rounded-lg text-sm font-medium text-slate-100 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-rose-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
              <span>Shortlist</span>
              {safeShortlist.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-full bg-[#D97706] text-white">
                  {safeShortlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenCustomOrder()}
              className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-[#D97706] hover:bg-amber-500 text-white transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              Custom Order
            </button>

            <Link
              to="/admin"
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Admin
            </Link>
          </nav>

          {/* Mobile Actions */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setIsShortlistOpen(true)}
              className="relative p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Open Shortlist"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
              {safeShortlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#D97706] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {safeShortlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Toggle Menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-700 bg-[#1E293B] px-4 py-4 space-y-2 shadow-lg">
            <button
              type="button"
              onClick={() => scrollToCatalog()}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Browse Mandirs
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsShortlistOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>Shortlist</span>
              {safeShortlist.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#D97706] text-white text-xs font-bold">
                  {safeShortlist.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenCustomOrder();
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold bg-[#D97706] text-white hover:bg-amber-500 transition-colors cursor-pointer"
            >
              Custom Order
            </button>
            <Link
              to="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              Admin
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="flex-grow">{children}</div>

      {/* Multi-Column Clean Footer */}
      <footer className="w-full bg-white border-t border-[#E2E8F0] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Explore */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3.5">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToCatalog('')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Browse Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToCatalog('Door')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Door Mandirs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToCatalog('Open')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Open Mandirs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsShortlistOpen(true)}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Shortlist ({safeShortlist.length})
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: International Delivery */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3.5">
                International Delivery
              </h3>
              <ul className="space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('shipping-uk')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Shipping to UK
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('shipping-usa')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Shipping to USA
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('shipping-canada')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Shipping to Canada
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('packaging')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Packaging Standards
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Workshop & Craft */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3.5">
                Workshop &amp; Craft
              </h3>
              <ul className="space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('about')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    About Vishwakarma Wood Art
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('wood-guide')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Sevan vs. Saag Wood
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenCustomOrder()}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Custom Dimensions
                  </button>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#0F172A] transition-colors">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Connect */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3.5">
                Connect
              </h3>
              <ul className="space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <a
                    href={buildWhatsAppUrl('Hi Vishwakarma Wood Art, I would like to enquire about a handcrafted wooden mandir.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0F172A] transition-colors"
                  >
                    WhatsApp Direct
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0F172A] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('contact')}
                    className="hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#64748B]">
            <p>&copy; {new Date().getFullYear()} Vishwakarma Wood Art. All rights reserved.</p>
            <p>Handcrafted Wooden Sanctums • Delivered to UK, USA, Canada &amp; India</p>
          </div>
        </div>
      </footer>

      {/* Manage Products Modal (Admin Mode) */}
      {isAdmin && showAdminTable && (
        <div className="fixed inset-0 bg-slate-900/60 z-[200] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] overflow-hidden flex flex-col border border-[#E2E8F0]">
            <div className="p-5 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
              <h2 className="text-lg font-bold text-[#0F172A]">Inventory Management</h2>
              <button
                type="button"
                onClick={() => setShowAdminTable(false)}
                className="text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-[#E2E8F0]/50"
                aria-label="Close inventory modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="overflow-auto p-0 flex-grow">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="sticky top-0 bg-[#F8FAFC] z-10">
                  <tr className="text-[#64748B] uppercase tracking-wider text-xs border-b border-[#E2E8F0]">
                    <th className="p-4 font-semibold">Image</th>
                    <th className="p-4 font-semibold">Product Name</th>
                    <th className="p-4 font-semibold">Price</th>
                    <th className="p-4 font-semibold">Wood Type</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {safeProducts.map((p) => (
                    <tr key={p._id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors">
                      <td className="p-3">
                        <img
                          src={(p.images && p.images.length > 0) ? p.images[0] : p.imageUrl}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover border border-[#E2E8F0] bg-[#F1F5F9]"
                        />
                      </td>
                      <td className="p-4 font-medium text-[#0F172A]">{p.name}</td>
                      <td className="p-4 font-bold text-[#0F172A]">₹{formatProductPrice(p.price)}</td>
                      <td className="p-4 text-[#64748B]">
                        <span className="px-2.5 py-1 bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] rounded-md text-xs font-medium">
                          {p.woodType || 'Wood'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p._id)}
                          className="text-red-600 hover:text-white border border-red-200 rounded-lg hover:bg-red-600 font-semibold px-3 py-1 transition-all cursor-pointer text-xs"
                        >
                          Delete Item
                        </button>
                      </td>
                    </tr>
                  ))}
                  {safeProducts.length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-[#64748B]">
                        Inventory is empty.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  const [products, setProducts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(() => !!sessionStorage.getItem('adminToken'));
  const [showAdminTable, setShowAdminTable] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Shortlist state management
  const [shortlist, setShortlist] = useState(() => {
    const saved = localStorage.getItem('wood_art_shortlist');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error('Failed to parse shortlist from localStorage:', err);
      return [];
    }
  });
  const [isShortlistOpen, setIsShortlistOpen] = useState(false);

  // Global modals & footer preset filter
  const [customOrderModal, setCustomOrderModal] = useState({ isOpen: false, region: 'UK' });
  const [infoModalKey, setInfoModalKey] = useState(null);
  const [externalStyleFilter, setExternalStyleFilter] = useState(null);

  useEffect(() => {
    const syncAdminState = () => {
      setIsAdmin(!!sessionStorage.getItem('adminToken'));
    };
    window.addEventListener('storage', syncAdminState);
    return () => window.removeEventListener('storage', syncAdminState);
  }, []);

  const handleToggleShortlist = (product) => {
    if (!product || !product._id) return;
    setShortlist((prev) => {
      const current = Array.isArray(prev) ? prev : [];
      const exists = current.some((item) => item && item._id === product._id);
      const updated = exists
        ? current.filter((item) => item && item._id !== product._id)
        : [...current, product];
      localStorage.setItem('wood_art_shortlist', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveFromShortlist = (product) => {
    if (!product || !product._id) return;
    setShortlist((prev) => {
      const current = Array.isArray(prev) ? prev : [];
      const updated = current.filter((item) => item && item._id !== product._id);
      localStorage.setItem('wood_art_shortlist', JSON.stringify(updated));
      return updated;
    });
  };

  const handleDeleteProduct = async (id) => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const token = sessionStorage.getItem('adminToken');
      await axios.delete(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts((prev) => (Array.isArray(prev) ? prev.filter((p) => p && p._id !== id) : []));
      setShortlist((prev) => {
        const current = Array.isArray(prev) ? prev : [];
        const updated = current.filter((item) => item && item._id !== id);
        localStorage.setItem('wood_art_shortlist', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error(err);
      alert('Error deleting product');
    }
  };

  const openCustomOrder = (region = 'UK') => {
    setCustomOrderModal({ isOpen: true, region: typeof region === 'string' ? region : 'UK' });
  };

  const handleSelectFooterStyle = (styleValue) => {
    setExternalStyleFilter({ value: styleValue, ts: Date.now() });
  };

  return (
    <Router>
      <ErrorBoundary>
        <Routes>
          <Route
            path="/"
            element={
              <StorefrontLayout
                shortlist={shortlist}
                setIsShortlistOpen={setIsShortlistOpen}
                isAdmin={isAdmin}
                showAdminTable={showAdminTable}
                setShowAdminTable={setShowAdminTable}
                isMobileMenuOpen={isMobileMenuOpen}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
                products={products}
                handleDeleteProduct={handleDeleteProduct}
                onOpenCustomOrder={openCustomOrder}
                onOpenInfoModal={setInfoModalKey}
                onSelectFooterStyle={handleSelectFooterStyle}
              >
                <HeroLanding onOpenCustomOrder={() => openCustomOrder('UK')} />
                <ProductCatalog
                  isAdmin={isAdmin}
                  products={products}
                  setProducts={setProducts}
                  handleDeleteProductOutside={handleDeleteProduct}
                  shortlist={shortlist}
                  onToggleShortlist={handleToggleShortlist}
                  externalStyleFilter={externalStyleFilter}
                  onOpenCustomOrder={openCustomOrder}
                />
              </StorefrontLayout>
            }
          />

          <Route
            path="/product/:id"
            element={
              <StorefrontLayout
                shortlist={shortlist}
                setIsShortlistOpen={setIsShortlistOpen}
                isAdmin={isAdmin}
                showAdminTable={showAdminTable}
                setShowAdminTable={setShowAdminTable}
                isMobileMenuOpen={isMobileMenuOpen}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
                products={products}
                handleDeleteProduct={handleDeleteProduct}
                onOpenCustomOrder={openCustomOrder}
                onOpenInfoModal={setInfoModalKey}
                onSelectFooterStyle={handleSelectFooterStyle}
              >
                <ProductDetails
                  shortlist={shortlist}
                  onToggleShortlist={handleToggleShortlist}
                />
              </StorefrontLayout>
            }
          />

          <Route path="/admin" element={<Admin />} />
          <Route path="/Admin" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>

      {/* Global Shortlist Drawer Panel */}
      <ShortlistDrawer
        isOpen={isShortlistOpen}
        onClose={() => setIsShortlistOpen(false)}
        shortlist={shortlist}
        onRemove={handleRemoveFromShortlist}
      />

      {/* Custom Order Consultation Modal */}
      <CustomOrderModal
        key={customOrderModal.isOpen ? `open-${customOrderModal.region}` : 'closed'}
        isOpen={customOrderModal.isOpen}
        initialRegion={customOrderModal.region}
        onClose={() => setCustomOrderModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Directory Info Modal (Shipping, Wood Guide, About) */}
      <InfoModal
        infoKey={infoModalKey}
        onClose={() => setInfoModalKey(null)}
        onOpenCustomOrder={() => openCustomOrder('UK')}
      />
    </Router>
  );
}

export default App;
