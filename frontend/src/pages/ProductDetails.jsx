import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ProductImageLightbox from '../components/ProductImageLightbox';
import ProductMeta from '../components/ProductMeta';
import { openWhatsAppEnquiry, shareProduct, formatProductPrice } from '../utils/productShare';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546200230-01ccceb38ab6?q=80&w=600&auto=format&fit=crop&text=Wooden+Texture';

const ProductDetails = ({ shortlist, onToggleShortlist }) => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`/api/products/${id}`);
        setProduct(data);
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center bg-[#F8FAFC]">
        <div className="text-base text-[#0F172A] font-semibold animate-pulse">Loading mandir details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center bg-[#F8FAFC] px-4">
        <div className="text-xl font-bold text-[#0F172A] mb-2">Product not found</div>
        <p className="text-sm text-[#64748B] mb-5">This mandir design may have been removed or updated.</p>
        <Link to="/" className="px-4 py-2 rounded-xl bg-[#1E293B] text-white text-xs font-semibold hover:bg-[#0F172A] transition-colors">
          Return to Collection
        </Link>
      </div>
    );
  }

  // Fallback to imageUrl if images array is empty or undefined
  const images = (product.images && product.images.length > 0)
    ? product.images
    : [product.imageUrl || FALLBACK_IMAGE];

  const mainImage = images[activeImageIndex] || FALLBACK_IMAGE;

  const isShortlisted = Array.isArray(shortlist) && product ? shortlist.some((item) => item && item._id === product._id) : false;

  const handleWhatsApp = () => {
    openWhatsAppEnquiry(product);
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      await shareProduct(product, mainImage);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6">
      <ProductMeta product={product} imageUrl={mainImage} />
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#0F172A] mb-6 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Directory
        </Link>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row border border-[#E2E8F0]">
          {/* Image Gallery Column */}
          <div className="md:w-1/2 p-5 sm:p-7 bg-[#F8FAFC] border-b md:border-b-0 md:border-r border-[#E2E8F0] flex flex-col min-h-0">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative w-full rounded-xl overflow-hidden bg-white shadow-xs mb-4 flex items-center justify-center md:aspect-[4/3] focus:outline-none border border-[#E2E8F0] cursor-zoom-in"
              aria-label="Open full-screen product image"
            >
              <img
                src={mainImage}
                alt={product.name}
                onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                className="w-full h-auto max-h-[min(80vh,720px)] md:max-h-none md:h-full object-contain pointer-events-none group-hover:opacity-95 transition-opacity"
              />
            </button>

            {images.length > 1 && (
              <div className="flex-shrink-0 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`flex-shrink-0 w-18 h-18 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIndex === idx
                        ? 'border-[#D97706] ring-2 ring-[#D97706]/25'
                        : 'border-[#E2E8F0] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info Column */}
          <div className="md:w-1/2 p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {product.woodType && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#1E293B] border border-[#E2E8F0]">
                  {product.woodType} Wood
                </span>
              )}
              {product.templeStyle && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  {product.templeStyle} Mandir
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                Ships to UK, USA &amp; Canada
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mb-2 leading-tight">{product.name}</h1>
            <p className="text-2xl font-bold text-[#0F172A] mb-6">₹{formatProductPrice(product.price)}</p>

            <div className="mb-6">
              <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2 border-b border-[#E2E8F0] pb-2">
                Product Description
              </h3>
              <p className="text-[#64748B] text-sm leading-relaxed whitespace-pre-line">
                {product.description || 'An elegant, handcrafted premium wooden sanctum designed to bring peace and sacred tradition into your home.'}
              </p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">Wood Type</span>
                <span className="block text-sm font-bold text-[#0F172A]">{product.woodType || 'Premium Hardwood'}</span>
              </div>
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">Dimensions</span>
                <span className="block text-sm font-bold text-[#0F172A]">{product.size || 'Custom Sizes'}</span>
              </div>
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">Style</span>
                <span className="block text-sm font-bold text-[#0F172A]">{product.templeStyle ? `${product.templeStyle} Mandir` : 'Traditional'}</span>
              </div>
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">Availability</span>
                <span className="block text-sm font-bold text-[#0F172A]">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Made to Order'}
                </span>
              </div>
            </div>

            {/* Care & Craftsmanship Info */}
            <div className="mb-6 border-t border-[#E2E8F0] pt-5 space-y-3 text-xs text-[#64748B]">
              <div>
                <h4 className="font-bold text-[#0F172A] mb-0.5">Care Instructions</h4>
                <p className="leading-relaxed">
                  Gently wipe with a soft, dry micro-fiber cloth. Avoid harsh chemical cleansers and direct prolonged sunlight.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-[#0F172A] mb-0.5">Estimated Delivery &amp; Packaging</h4>
                <p className="leading-relaxed">
                  Handcrafted to order in 4–8 weeks with foam-cushioned export wooden crating and insured transit to UK, USA, Canada &amp; India.
                </p>
              </div>
            </div>

            <div className="mt-auto flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="flex-1 py-3 px-5 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white font-semibold text-sm transition-colors shadow-sm flex justify-center items-center gap-2 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
                Enquire on WhatsApp
              </button>

              <button
                type="button"
                onClick={handleShare}
                disabled={isSharing}
                className="py-3 px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold text-sm transition-colors flex justify-center items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
                {isSharing ? 'Sharing...' : 'Share'}
              </button>

              <button
                type="button"
                onClick={() => onToggleShortlist(product)}
                className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-colors flex justify-center items-center gap-2 cursor-pointer ${
                  isShortlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill={isShortlisted ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
                {isShortlisted ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <ProductImageLightbox
          images={images}
          activeIndex={activeImageIndex}
          onClose={() => setLightboxOpen(false)}
          onSelectIndex={setActiveImageIndex}
          alt={product.name}
        />
      )}
    </div>
  );
};

export default ProductDetails;
