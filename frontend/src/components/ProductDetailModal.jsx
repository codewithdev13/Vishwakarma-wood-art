import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductImageLightbox from './ProductImageLightbox';
import { openWhatsAppEnquiry, shareProduct, formatProductPrice } from '../utils/productShare';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546200230-01ccceb38ab6?q=80&w=600&auto=format&fit=crop&text=Wooden+Texture';

const ProductDetailModal = ({ product, onClose, isShortlisted, onToggleShortlist }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !lightboxOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, lightboxOpen, onClose]);

  if (!product) return null;

  const images = (product.images && product.images.length > 0)
    ? product.images
    : [product.imageUrl || FALLBACK_IMAGE];

  const mainImage = images[activeIndex] || FALLBACK_IMAGE;

  const handleShare = async () => {
    setIsSharing(true);
    try {
      await shareProduct(product, mainImage);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        onClick={onClose}
      >
        <div
          className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden flex flex-col md:flex-row"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Left: Image Gallery */}
          <div className="md:w-1/2 bg-[#F8FAFC] p-5 flex flex-col border-b md:border-b-0 md:border-r border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#E2E8F0] flex items-center justify-center cursor-zoom-in"
              aria-label="Enlarge product image"
            >
              <img
                src={mainImage}
                alt={product.name}
                onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
              />
              <span className="absolute bottom-2.5 right-2.5 bg-slate-900/75 text-white text-[11px] font-medium px-2.5 py-1 rounded-md backdrop-blur-xs">
                Click to zoom
              </span>
            </button>

            {images.length > 1 && (
              <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 cursor-pointer transition-all ${
                      activeIndex === idx
                        ? 'border-[#D97706] ring-2 ring-[#D97706]/20'
                        : 'border-[#E2E8F0] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Specs & Actions */}
          <div className="md:w-1/2 p-6 overflow-y-auto flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {product.woodType && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#1E293B] border border-[#E2E8F0]">
                      {product.woodType} Wood
                    </span>
                  )}
                  {product.templeStyle && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      {product.templeStyle} Mandir
                    </span>
                  )}
                </div>
                <h2 id="quick-view-title" className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3 flex-wrap">
              <span className="text-2xl font-bold text-[#0F172A]">
                ₹{formatProductPrice(product.price)}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                Ships to UK, USA & Canada
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="block text-[#64748B] font-medium mb-0.5">Dimensions</span>
                <span className="font-semibold text-[#0F172A]">{product.size || 'Custom Sizes Available'}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="block text-[#64748B] font-medium mb-0.5">Availability</span>
                <span className="font-semibold text-[#0F172A]">
                  {product.stock > 0 ? `${product.stock} ready to ship` : 'Handcrafted to Order'}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Description
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed whitespace-pre-line">
                {product.description || 'Handcrafted by master artisans using seasoned timber, traditional carving motifs, and insured export packaging for global delivery.'}
              </p>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B] space-y-1">
              <p><strong className="text-[#0F172A]">Export Packaging:</strong> Foam-cushioned wooden crating for UK, USA & Canada transit.</p>
              <p><strong className="text-[#0F172A]">Customization:</strong> Size, drawer layout & finish can be tailored on request.</p>
            </div>

            <div className="mt-auto pt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => openWhatsAppEnquiry(product)}
                className="w-full py-3 px-4 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
                Enquire on WhatsApp
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onToggleShortlist(product)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isShortlisted
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={isShortlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                  </svg>
                  {isShortlisted ? 'Saved' : 'Shortlist'}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  disabled={isSharing}
                  className="py-2 px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
                  </svg>
                  {isSharing ? '...' : 'Share'}
                </button>

                <Link
                  to={`/product/${product._id}`}
                  onClick={onClose}
                  className="py-2 px-3 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] hover:bg-slate-200 text-xs font-semibold text-[#0F172A] flex items-center justify-center gap-1 transition-colors"
                >
                  Full Page →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <ProductImageLightbox
          images={images}
          activeIndex={activeIndex}
          onClose={() => setLightboxOpen(false)}
          onSelectIndex={setActiveIndex}
          alt={product.name}
        />
      )}
    </>
  );
};

export default ProductDetailModal;
