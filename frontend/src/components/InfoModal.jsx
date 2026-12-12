import React, { useEffect } from 'react';
import { buildWhatsAppUrl } from '../constants/contact';

const INFO_CONTENT = {
  'shipping-uk': {
    title: 'Shipping to the United Kingdom (UK)',
    badge: 'International Delivery',
    paragraphs: [
      'We regularly craft and deliver custom wooden mandirs to families across London, Leicester, Birmingham, Manchester, and wider UK regions.',
      'Each temple is wrapped in multi-layer moisture-barrier foam and sealed in an export-grade ISPM-15 fumigated wooden crate with insured door-to-door air or sea freight options.'
    ],
    cta: 'Ask About UK Delivery'
  },
  'shipping-usa': {
    title: 'Shipping to the United States (USA)',
    badge: 'International Delivery',
    paragraphs: [
      'From New Jersey, New York, Texas, and California to Illinois and Georgia, we safely deliver handcrafted home sanctums across all 50 US states.',
      'Our logistics partners handle customs clearance and doorstep freight scheduling with full transit insurance included.'
    ],
    cta: 'Ask About USA Delivery'
  },
  'shipping-canada': {
    title: 'Shipping to Canada',
    badge: 'International Delivery',
    paragraphs: [
      'We deliver handcrafted wooden temples across Toronto, Brampton, Mississauga, Vancouver, Calgary, and Edmonton.',
      'Every piece undergoes kiln-seasoning and protective finishing suited for North American indoor climate conditions.'
    ],
    cta: 'Ask About Canada Delivery'
  },
  'packaging': {
    title: 'Export Packaging Standards',
    badge: 'White-Glove Care',
    paragraphs: [
      'Every mandir is inspected by senior artisans before receiving corner guards, bubble & EPE foam cushioning, moisture-seal wrapping, and a custom-fitted wooden export crate.',
      'Delicate domes (shikhars), bells, and carved pillars are individually cushioned so your temple arrives ready for worship.'
    ],
    cta: 'Discuss Packaging & Transit'
  },
  'about': {
    title: 'About Vishwakarma Wood Art',
    badge: 'Workshop & Craft',
    paragraphs: [
      'Vishwakarma Wood Art preserves generations of traditional Indian woodcarving craftsmanship—creating sacred home temples that blend timeless architectural detail with everyday durability.',
      'Every mandir is carved by skilled artisans using hand-selected Sevan and Saag (Teak) wood, tailored for modern and traditional homes worldwide.'
    ],
    cta: 'Chat With Our Artisans'
  },
  'wood-guide': {
    title: 'Sevan vs. Saag (Teak) Wood',
    badge: 'Material Guide',
    paragraphs: [
      'Sevan Wood (White Teak / Gmelina arborea): Naturally light-toned with a smooth, fine grain. Ideal for intricate carvings, bright puja spaces, and warm honey or natural finishes.',
      'Saag Wood (Indian Teak): Renowned for rich golden-brown grain, natural oils, high strength, and generational longevity against humidity and climate shifts.'
    ],
    cta: 'Get Wood Advice on WhatsApp'
  },
  'contact': {
    title: 'Contact Vishwakarma Wood Art',
    badge: 'Direct Support',
    paragraphs: [
      'Have questions about dimensions, wood polish, delivery timelines, or custom idol space? Connect directly with our workshop team on WhatsApp for photos, videos, and quotes.',
      'Typical crafting & delivery timeline is 4–8 weeks depending on customization and destination.'
    ],
    cta: 'Message Us on WhatsApp'
  }
};

const InfoModal = ({ infoKey, onClose, onOpenCustomOrder }) => {
  useEffect(() => {
    if (!infoKey) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [infoKey, onClose]);

  if (!infoKey || !INFO_CONTENT[infoKey]) return null;

  const content = INFO_CONTENT[infoKey];

  const handleWhatsApp = () => {
    window.open(
      buildWhatsAppUrl(`Hi Vishwakarma Wood Art, I'd like to know more about: ${content.title}`),
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
            {content.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/50 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <h2 id="info-modal-title" className="text-xl font-bold text-[#0F172A]">
            {content.title}
          </h2>
          <div className="space-y-3 text-sm text-[#64748B] leading-relaxed">
            {content.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>

          <div className="pt-3 flex flex-col sm:flex-row gap-2.5 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {content.cta}
            </button>
            {onOpenCustomOrder && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCustomOrder();
                }}
                className="py-2.5 px-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
              >
                Custom Quote
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoModal;
