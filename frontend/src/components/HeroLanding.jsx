import React from 'react';

const HeroLanding = ({ onOpenCustomOrder }) => {
  const handleScroll = () => {
    const catalog = document.getElementById('product-catalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#D97706]" />
            Handcrafted Wooden Sanctums Directory
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            Sacred Wooden Mandirs Crafted for Modern & Traditional Homes
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#64748B] leading-relaxed">
            Browse our curated catalog of seasoned Sevan & Saag (Teak) home temples with insured export crating to Gujarati homes across the UK, USA, Canada & India.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]">
              <span>🇬🇧</span> UK Delivery
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]">
              <span>🇺🇸</span> USA Delivery
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]">
              <span>🇨🇦</span> Canada Delivery
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]">
              <span>🇮🇳</span> Pan-India
            </span>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={handleScroll}
            className="px-5 py-2.5 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Browse Mandirs
          </button>
          {onOpenCustomOrder && (
            <button
              type="button"
              onClick={onOpenCustomOrder}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Custom Dimensions
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroLanding;
