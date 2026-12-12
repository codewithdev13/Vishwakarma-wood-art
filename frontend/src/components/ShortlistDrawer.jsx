import React from 'react';
import { Link } from 'react-router-dom';
import { openShortlistWhatsAppEnquiry, formatProductPrice } from '../utils/productShare';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546200230-01ccceb38ab6?q=80&w=600&auto=format&fit=crop&text=Wooden+Texture';

const ShortlistDrawer = ({ isOpen, onClose, shortlist = [], onRemove }) => {
  const safeShortlist = Array.isArray(shortlist) ? shortlist : [];

  const handleWhatsAppEnquiry = () => {
    if (safeShortlist.length === 0) return;
    openShortlistWhatsAppEnquiry(safeShortlist);
  };

  return (
    <div
      className={`fixed inset-0 z-[200] flex justify-end transition-all duration-300 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
      aria-labelledby="shortlist-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop overlay */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/55 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-over panel */}
      <div
        className={`relative w-full max-w-md bg-[#F8FAFC] h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col z-10 transition-transform duration-300 ease-out transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-5 bg-white border-b border-[#E2E8F0] flex justify-between items-center">
          <div>
            <h2 id="shortlist-title" className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
              My Shortlist
              <span className="text-xs font-semibold px-2.5 py-0.5 bg-[#F1F5F9] text-[#1E293B] rounded-full border border-[#E2E8F0]">
                {safeShortlist.length} {safeShortlist.length === 1 ? 'item' : 'items'}
              </span>
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">Review saved mandirs and enquire together</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            aria-label="Close shortlist"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* List of items */}
        <div className="flex-grow overflow-y-auto p-5 space-y-3">
          {safeShortlist.length === 0 ? (
            <div className="h-full flex flex-col justify-center items-center text-center px-4">
              <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mb-4 text-rose-400 border border-rose-100">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.6" stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-1.5">Your Shortlist is Empty</h3>
              <p className="text-xs text-[#64748B] max-w-[260px] leading-relaxed mb-6">
                Tap the heart icon on any wooden mandir card to save your favorite designs for quick comparison.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-[#1E293B] hover:bg-[#0F172A] text-white rounded-xl font-semibold text-xs shadow-sm transition-colors cursor-pointer"
              >
                Browse Mandirs
              </button>
            </div>
          ) : (
            safeShortlist.map((item) => {
              if (!item || !item._id) return null;
              const displayImage = (item.images && item.images.length > 0) ? item.images[0] : item.imageUrl;
              return (
                <div
                  key={item._id}
                  className="bg-white p-3.5 rounded-xl border border-[#E2E8F0] shadow-xs flex gap-3.5 items-center relative hover:shadow-sm transition-all"
                >
                  <img
                    src={displayImage || FALLBACK_IMAGE}
                    alt={item.name}
                    onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                    className="w-16 h-16 rounded-lg object-cover bg-[#F1F5F9] border border-[#E2E8F0] flex-shrink-0"
                  />
                  <div className="flex-grow min-w-0 pr-8">
                    <Link
                      to={`/product/${item._id}`}
                      onClick={onClose}
                      className="font-semibold text-[#0F172A] text-sm hover:text-[#D97706] transition-colors block truncate"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#64748B] mt-0.5 truncate">
                      {[item.woodType, item.size].filter(Boolean).join(' • ') || 'Handcrafted Wood'}
                    </p>
                    <p className="text-sm font-bold text-[#0F172A] mt-1">
                      ₹{formatProductPrice(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item)}
                    className="absolute right-3 p-1.5 text-[#64748B] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Remove from shortlist"
                    aria-label="Remove from shortlist"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        {safeShortlist.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E2E8F0]">
            <div className="flex justify-between items-center mb-3.5">
              <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Shortlisted Designs</span>
              <span className="text-base font-bold text-[#0F172A]">{safeShortlist.length}</span>
            </div>
            <button
              type="button"
              onClick={handleWhatsAppEnquiry}
              className="w-full py-3 px-4 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white font-semibold text-sm shadow-sm transition-colors flex justify-center items-center gap-2 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
              </svg>
              Enquire All on WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortlistDrawer;
