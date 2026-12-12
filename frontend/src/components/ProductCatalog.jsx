import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';
import ProductDetailModal from './ProductDetailModal';
import { buildWhatsAppUrl } from '../constants/contact';

const WOOD_FILTER_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'Sevan', value: 'Sevan' },
  { label: 'Saag / Teak', value: 'Saag' }
];

const STYLE_FILTER_OPTIONS = [
  { label: 'Door Mandir', value: 'Door' },
  { label: 'Open Mandir', value: 'Open' },
  { label: 'Wall Mounted', value: 'Wall Mounted' }
];

const SIZE_FILTER_OPTIONS = [
  { label: 'Any Size', value: '' },
  { label: 'Small', value: 'Small' },
  { label: 'Medium', value: 'Medium' },
  { label: 'Large', value: 'Large' }
];

const REGION_FILTER_OPTIONS = ['UK', 'USA', 'Canada', 'India'];

const FilterAccordion = ({ title, isOpen, onToggle, children }) => (
  <div className="border-b border-[#E2E8F0] py-3.5">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#0F172A] cursor-pointer"
      aria-expanded={isOpen}
    >
      <span>{title}</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
    {isOpen && <div className="mt-3">{children}</div>}
  </div>
);

const matchesSizeFilter = (product, sizeCategory) => {
  if (!sizeCategory) return true;
  const rawSize = (product.size || '').toLowerCase();
  const rawName = (product.name || '').toLowerCase();

  if (sizeCategory === 'Small') {
    return rawSize.includes('18x12x24') || rawSize.includes('small') || rawName.includes('small') || rawName.includes('mini');
  }
  if (sizeCategory === 'Medium') {
    return rawSize.includes('24x18x36') || rawSize.includes('medium') || rawName.includes('medium');
  }
  if (sizeCategory === 'Large') {
    return rawSize.includes('36x24x48') || rawSize.includes('large') || rawName.includes('large') || rawName.includes('grand');
  }
  return true;
};

const matchesStyleFilter = (product, styleFilter) => {
  if (!styleFilter) return true;
  const styleVal = (product.templeStyle || '').toLowerCase();
  const nameVal = (product.name || '').toLowerCase();
  const descVal = (product.description || '').toLowerCase();

  if (styleFilter === 'Door') {
    return styleVal === 'door' || nameVal.includes('door');
  }
  if (styleFilter === 'Open') {
    return styleVal === 'open' || nameVal.includes('open');
  }
  if (styleFilter === 'Wall Mounted') {
    return styleVal.includes('wall') || nameVal.includes('wall') || descVal.includes('wall mounted') || descVal.includes('wall-mounted');
  }
  return true;
};

const matchesWoodFilter = (product, woodFilter) => {
  if (!woodFilter) return true;
  const woodVal = (product.woodType || '').toLowerCase();
  if (woodFilter === 'Saag') {
    return woodVal === 'saag' || woodVal.includes('teak');
  }
  return woodVal === woodFilter.toLowerCase();
};

const ProductCatalog = ({
  isAdmin,
  products,
  setProducts,
  handleDeleteProductOutside,
  shortlist,
  onToggleShortlist,
  externalStyleFilter,
  onOpenCustomOrder
}) => {
  const [loading, setLoading] = useState(true);

  // Filters & view state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWood, setSelectedWood] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');

  // Accordion open state
  const [openSections, setOpenSections] = useState({
    wood: true,
    style: true,
    size: true,
    region: true
  });

  // Mobile drawer & Quick View modal
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);

  useEffect(() => {
    document.title = 'Vishwakarma Wood Art | Handcrafted Wooden Sanctums';
  }, []);

  useEffect(() => {
    if (externalStyleFilter && externalStyleFilter.value !== undefined) {
      setSelectedStyle(externalStyleFilter.value);
    }
  }, [externalStyleFilter]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get('/api/products');
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [setProducts]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedWood('');
    setSelectedStyle('');
    setSelectedSize('');
    setSelectedRegion('');
    setSortBy('featured');
  };

  const handleDeleteProduct = async (id) => {
    if (handleDeleteProductOutside) {
      await handleDeleteProductOutside(id);
      return;
    }
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const token = sessionStorage.getItem('adminToken');
      await axios.delete(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts((prev) => (Array.isArray(prev) ? prev.filter((p) => p && p._id !== id) : []));
    } catch (err) {
      console.error(err);
      alert('Error deleting product');
    }
  };

  const displayProducts = useMemo(() => {
    const base = Array.isArray(products) ? products.filter((p) => p && p._id) : [];
    const q = searchQuery.trim().toLowerCase();

    const filtered = base.filter((product) => {
      if (q) {
        const haystack = [
          product.name,
          product.woodType,
          product.templeStyle,
          product.size,
          product.description
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (!matchesWoodFilter(product, selectedWood)) return false;
      if (!matchesStyleFilter(product, selectedStyle)) return false;
      if (!matchesSizeFilter(product, selectedSize)) return false;

      // All handcrafted mandirs ship to UK, USA, Canada & India;
      // if product explicitly declares regions, respect it, otherwise allow all.
      if (selectedRegion && Array.isArray(product.deliveryRegions) && product.deliveryRegions.length > 0) {
        if (!product.deliveryRegions.includes(selectedRegion)) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }
    return filtered;
  }, [products, searchQuery, selectedWood, selectedStyle, selectedSize, selectedRegion, sortBy]);

  const displayShortlist = Array.isArray(shortlist) ? shortlist : [];
  const hasActiveFilters = Boolean(searchQuery.trim() || selectedWood || selectedStyle || selectedSize || selectedRegion);

  const handleCustomConsultation = () => {
    if (onOpenCustomOrder) {
      onOpenCustomOrder(selectedRegion || 'UK');
    } else {
      window.open(
        buildWhatsAppUrl('Hi Vishwakarma Wood Art, I need a custom size wooden mandir consultation.'),
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const renderSidebarContent = () => (
    <div className="space-y-4">
      {/* Live Search Input */}
      <div>
        <label htmlFor="catalog-search" className="sr-only">
          Search mandirs, wood, size
        </label>
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="catalog-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mandirs, wood, size..."
            className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#D97706] outline-none transition-colors"
          />
        </div>
      </div>

      {/* Collapsible Filter Accordions */}
      <div className="border-t border-[#E2E8F0]">
        <FilterAccordion
          title="Wood Type"
          isOpen={openSections.wood}
          onToggle={() => toggleSection('wood')}
        >
          <div className="flex flex-wrap gap-2">
            {WOOD_FILTER_OPTIONS.map((opt) => {
              const active = selectedWood === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedWood(opt.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </FilterAccordion>

        <FilterAccordion
          title="Temple Style"
          isOpen={openSections.style}
          onToggle={() => toggleSection('style')}
        >
          <div className="flex flex-col gap-1.5">
            {STYLE_FILTER_OPTIONS.map((opt) => {
              const active = selectedStyle === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedStyle(active ? '' : opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-between ${
                    active
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {active && <span className="text-[10px]">✓</span>}
                </button>
              );
            })}
          </div>
        </FilterAccordion>

        <FilterAccordion
          title="Size / Dimensions"
          isOpen={openSections.size}
          onToggle={() => toggleSection('size')}
        >
          <div className="grid grid-cols-2 gap-2">
            {SIZE_FILTER_OPTIONS.map((opt) => {
              const active = selectedSize === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedSize(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </FilterAccordion>

        <FilterAccordion
          title="Delivery Region"
          isOpen={openSections.region}
          onToggle={() => toggleSection('region')}
        >
          <div className="grid grid-cols-2 gap-2">
            {REGION_FILTER_OPTIONS.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(active ? '' : region)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </FilterAccordion>
      </div>

      {/* Clear Filters Button */}
      <button
        type="button"
        onClick={clearFilters}
        className="w-full py-2.5 px-4 rounded-full bg-[#F1F5F9] hover:bg-slate-200 text-[#0F172A] text-xs font-semibold transition-colors cursor-pointer"
      >
        Clear Filters
      </button>

      {/* Bottom Info / Consultation Card */}
      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#D97706]" />
          <h4 className="text-sm font-bold text-[#0F172A]">Need a Custom Size?</h4>
        </div>
        <p className="text-xs text-[#64748B] leading-relaxed">
          Share your space measurements & idol height for a bespoke Sevan or Saag mandir quote.
        </p>
        <button
          type="button"
          onClick={handleCustomConsultation}
          className="w-full py-2 px-3 rounded-lg bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
          </svg>
          WhatsApp Consultation
        </button>
      </div>
    </div>
  );

  return (
    <main id="product-catalog" className="w-full max-w-7xl mx-auto py-8 px-4 sm:px-6 flex-grow scroll-mt-20">
      <div className="flex flex-col lg:flex-row gap-7 items-start">
        {/* Desktop Left Filter Sidebar (272px, sticky) */}
        <aside className="hidden lg:block w-[272px] flex-shrink-0 bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-sm sticky top-24">
          {renderSidebarContent()}
        </aside>

        {/* Right Main Content Area */}
        <div className="flex-1 w-full min-w-0">
          {/* Catalog Header Bar */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm px-4 sm:px-5 py-3.5 mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[#64748B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
              </button>

              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                Showing {displayProducts.length} {displayProducts.length === 1 ? 'design' : 'designs'}
              </h2>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="hidden sm:inline-block text-xs font-semibold text-[#D97706] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              {/* View Toggle (Grid / List) */}
              <div className="flex items-center gap-1 bg-[#F8FAFC] p-1 rounded-full border border-[#E2E8F0]" role="group" aria-label="View mode">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                  aria-label="Grid View"
                  aria-pressed={viewMode === 'grid'}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  title="List View"
                  aria-label="List View"
                  aria-pressed={viewMode === 'list'}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="hidden sm:inline text-xs font-medium text-[#64748B]">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#D97706] outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid or List */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-[#F1F5F9]" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-[#F1F5F9] rounded w-3/4" />
                    <div className="h-3 bg-[#F1F5F9] rounded w-1/2" />
                    <div className="h-9 bg-[#F1F5F9] rounded-lg w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayProducts.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mx-auto mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-1">No Matching Mandirs Found</h3>
              <p className="text-sm text-[#64748B] max-w-md mx-auto">
                No designs match your current search or filter selection. Reset filters or request a custom mandir size.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={handleCustomConsultation}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold cursor-pointer transition-colors"
                >
                  Request Custom Size
                </button>
              </div>
            </div>
          ) : (
            <div
              className={
                viewMode === 'list'
                  ? 'flex flex-col gap-4'
                  : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
              }
            >
              {displayProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  isAdmin={isAdmin}
                  onDelete={() => handleDeleteProduct(product._id)}
                  isShortlisted={displayShortlist.some((item) => item && item._id === product._id)}
                  onToggleShortlist={onToggleShortlist}
                  onViewDetails={(item) => setDetailProduct(item)}
                  viewMode={viewMode}
                  selectedRegion={selectedRegion}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-[180] transition-opacity duration-200 ${
          isFilterDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setIsFilterDrawerOpen(false)}
        />
        <div
          className={`absolute left-0 top-0 bottom-0 w-full max-w-xs bg-white shadow-2xl border-r border-[#E2E8F0] transition-transform duration-200 flex flex-col ${
            isFilterDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0F172A]">Filters</h3>
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(false)}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              aria-label="Close filters"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="p-5 overflow-y-auto flex-1">{renderSidebarContent()}</div>
          <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC]">
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-semibold cursor-pointer"
            >
              Show {displayProducts.length} Designs
            </button>
          </div>
        </div>
      </div>

      {/* Product Details Quick View Modal */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        isShortlisted={
          detailProduct ? displayShortlist.some((item) => item && item._id === detailProduct._id) : false
        }
        onToggleShortlist={onToggleShortlist}
      />
    </main>
  );
};

export default ProductCatalog;
