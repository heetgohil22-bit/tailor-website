import React, { useMemo, useState } from 'react';
import { Clock, Scissors, Sparkles } from 'lucide-react';
import { ServiceCategory, ServiceItem } from '../types/boutique';
import { formatINR } from '../utils/delivery';

interface ServicesSectionProps {
  services: ServiceItem[];
  loading: boolean;
  onBookService: (service: ServiceItem) => void;
}

const CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  'Blouses',
  'Salwar Suits & Anarkalis',
  'Lehengas',
  'Alterations & Pico/Fall',
];

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  loading,
  onBookService,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | ServiceCategory>('All');

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All') return services;
    return services.filter((s) => s.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <section id="services" className="py-16 md:py-24 bg-cream/60 border-b border-gold/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-maroon font-semibold mb-2">
            Tailoring Menu &amp; Transparent Pricing
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
            Services &amp; Custom Stitching
          </h2>
          <p className="mt-3 text-sm sm:text-base text-charcoal/75">
            Every garment is cut individually to your measurements with clean inner finishing,
            extra seam margins, and complimentary first-trial adjustments.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-maroon text-ivory shadow-sm'
                    : 'bg-ivory text-charcoal/80 border border-gold/30 hover:border-maroon/40 hover:text-maroon'
                }`}
              >
                {category === 'Salwar Suits & Anarkalis' ? 'Suits & Anarkalis' : category}
              </button>
            );
          })}
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-ivory rounded-2xl border border-gold/20 overflow-hidden animate-pulse"
              >
                <div className="h-44 bg-cream" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-cream rounded w-1/2" />
                  <div className="h-5 bg-cream rounded w-3/4" />
                  <div className="h-12 bg-cream rounded" />
                  <div className="h-10 bg-cream rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-12 bg-ivory rounded-2xl border border-gold/25">
            <Scissors className="w-8 h-8 text-gold mx-auto mb-2" />
            <p className="text-charcoal/75 font-medium">
              No active services found in this category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="bg-ivory rounded-2xl border border-gold/25 overflow-hidden shadow-boutique hover:shadow-card hover:border-gold/60 transition-all flex flex-col"
              >
                <div className="relative h-48 bg-cream overflow-hidden">
                  <img
                    src={service.image_url || '/images/salwar-suit.jpg'}
                    alt={service.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-ivory/95 backdrop-blur-sm text-[11px] font-semibold text-maroon border border-gold/30">
                    {service.category}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-serif text-lg font-bold text-charcoal leading-snug">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-charcoal/75 leading-relaxed flex-1">
                    {service.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-gold/20 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-charcoal/55 font-semibold">
                        Starting from
                      </span>
                      <span className="text-lg font-bold text-maroon">
                        {formatINR(service.starting_price)}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cream text-xs font-medium text-charcoal/80 border border-gold/20">
                      <Clock className="w-3.5 h-3.5 text-gold-dark" />
                      {service.turnaround_days} {service.turnaround_days === 1 ? 'day' : 'days'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookService(service)}
                    className="mt-4 w-full py-2.5 px-4 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                    Book This Service
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
