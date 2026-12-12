import React from 'react';
import { openWhatsAppEnquiry, formatProductPrice } from '../utils/productShare';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546200230-01ccceb38ab6?q=80&w=600&auto=format&fit=crop&text=Wooden+Texture';

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

const ProductCard = ({
  product,
  isAdmin,
  onDelete,
  isShortlisted,
  onToggleShortlist,
  onViewDetails,
  viewMode = 'grid',
  selectedRegion = ''
}) => {
  const displayImage = (product.images && product.images.length > 0) ? product.images[0] : product.imageUrl;
  const formattedSize = product.size ? product.size.replace(/x/gi, '×').replace(/\s*inches/i, ' in') : '';
  const metaTags = [product.woodType, formattedSize].filter(Boolean).join(' • ');
  const shippingLabel = selectedRegion ? `Ships to ${selectedRegion}` : 'UK • USA • Canada';

  const handleWhatsApp = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openWhatsAppEnquiry(product);
  };

  const handleShortlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleShortlist(product);
  };

  const handleDetails = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onViewDetails) {
      onViewDetails(product);
    }
  };

  if (viewMode === 'list') {
    return (
      <article className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col sm:flex-row">
        {/* Left Image */}
        <div
          onClick={handleDetails}
          className="relative sm:w-56 md:w-64 aspect-[4/3] sm:aspect-auto sm:min-h-[180px] flex-shrink-0 bg-[#F1F5F9] overflow-hidden cursor-pointer group"
        >
          <img
            src={displayImage || FALLBACK_IMAGE}
            alt={product.name || 'Wooden Mandir'}
            onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          <button
            type="button"
            onClick={handleShortlist}
            aria-label={isShortlisted ? 'Remove from Shortlist' : 'Add to Shortlist'}
            title={isShortlisted ? 'Remove from Shortlist' : 'Add to Shortlist'}
            className={`absolute top-3 right-3 p-2 rounded-full border shadow-sm transition-colors cursor-pointer ${
              isShortlisted
                ? 'bg-rose-50 border-rose-200 text-rose-500'
                : 'bg-white/90 border-[#E2E8F0] text-[#64748B] hover:text-rose-500 hover:bg-white'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={isShortlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
              title="Delete Product"
              className="absolute top-3 left-3 p-2 rounded-full bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition-colors shadow-sm cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>

        {/* Middle Specs */}
        <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              {product.templeStyle && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#1E293B] border border-[#E2E8F0]">
                  {product.templeStyle} Mandir
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                {shippingLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={handleDetails}
              className="text-left text-lg font-bold text-[#0F172A] hover:text-[#D97706] transition-colors cursor-pointer line-clamp-1"
            >
              {product.name}
            </button>

            <p className="mt-1 text-xs font-medium text-[#64748B]">
              {metaTags || 'Handcrafted Wooden Temple'}
            </p>

            {product.description && (
              <p className="mt-2.5 text-sm text-[#64748B] line-clamp-2 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {/* Right Price & CTAs */}
        <div className="sm:w-56 p-5 bg-[#F8FAFC] border-t sm:border-t-0 sm:border-l border-[#E2E8F0] flex flex-col justify-between gap-3 flex-shrink-0">
          <div>
            <span className="text-[11px] font-medium text-[#64748B] block">Starting Price</span>
            <span className="text-xl font-bold text-[#0F172A]">₹{formatProductPrice(product.price)}</span>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleWhatsApp}
              className="w-full py-2.5 px-3 rounded-lg bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <WhatsAppIcon />
              <span>Enquire on WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleDetails}
              className="w-full py-2 px-3 rounded-lg bg-white hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
            >
              View Details
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden h-full">
      {/* Top 4:3 Image */}
      <div
        onClick={handleDetails}
        className="relative w-full aspect-[4/3] bg-[#F1F5F9] overflow-hidden cursor-pointer group"
      >
        <img
          src={displayImage || FALLBACK_IMAGE}
          alt={product.name || 'Wooden Mandir'}
          onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Floating Shortlist Heart (Top-Right) */}
        <button
          type="button"
          onClick={handleShortlist}
          aria-label={isShortlisted ? 'Remove from Shortlist' : 'Add to Shortlist'}
          title={isShortlisted ? 'Remove from Shortlist' : 'Add to Shortlist'}
          className={`absolute top-3 right-3 p-2 rounded-full border shadow-sm transition-colors cursor-pointer z-10 ${
            isShortlisted
              ? 'bg-rose-50 border-rose-200 text-rose-500'
              : 'bg-white/90 border-[#E2E8F0] text-[#64748B] hover:text-rose-500 hover:bg-white'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={isShortlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
          </svg>
        </button>

        {/* Admin Delete Button (Top-Left) */}
        {isAdmin && (
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
            title="Delete Product"
            className="absolute top-3 left-3 p-2 rounded-full bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition-colors shadow-sm cursor-pointer z-10"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}

        {product.templeStyle && (
          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#E2E8F0] text-[11px] font-semibold text-[#1E293B] shadow-xs">
            {product.templeStyle} Mandir
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-grow">
        <button
          type="button"
          onClick={handleDetails}
          className="text-left text-base font-bold text-[#0F172A] hover:text-[#D97706] transition-colors line-clamp-2 leading-snug cursor-pointer"
        >
          {product.name}
        </button>

        <p className="mt-1 text-xs font-medium text-[#64748B] truncate">
          {metaTags || 'Handcrafted Wooden Temple'}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-[#0F172A]">
            ₹{formatProductPrice(product.price)}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold truncate">
            {shippingLabel}
          </span>
        </div>

        {/* Card Actions */}
        <div className="mt-auto pt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="w-full py-2.5 px-3 rounded-lg bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <WhatsAppIcon />
            <span>Enquire on WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={handleDetails}
            className="w-full py-2 px-3 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
