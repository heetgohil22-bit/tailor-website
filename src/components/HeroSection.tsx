import React from 'react';
import { ArrowRight, Clock, Sparkles, Star, Truck, CheckCircle2 } from 'lucide-react';
import { BoutiqueSettings, ReviewItem } from '../types/boutique';
import { computeReviewStats } from './RatingSummaryBar';

interface HeroSectionProps {
  reviews: ReviewItem[];
  settings: BoutiqueSettings;
  onOpenBooking: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  reviews,
  settings,
  onOpenBooking,
}) => {
  const { average, total } = computeReviewStats(reviews);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-ivory bg-subtle-pattern pt-10 pb-16 md:pt-16 md:pb-24 border-b border-gold/20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6">
            {/* Highlight Delivery Pill */}
            <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-cream border border-gold/40 text-xs sm:text-sm font-medium text-charcoal shadow-sm">
              <Truck className="w-4 h-4 text-maroon shrink-0" />
              <span>
                Home Delivery Available:{' '}
                <strong className="text-maroon">
                  {settings.delivery_start_time} – {settings.delivery_end_time}
                </strong>{' '}
                | Powered by <strong className="text-charcoal">{settings.delivery_partners_text}</strong>
              </span>
            </div>

            {/* Live Aggregate Rating Badge */}
            <a
              href="#reviews"
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/80 border border-gold/30 shadow-sm hover:border-gold transition-colors ml-0 sm:ml-2"
            >
              <span className="inline-flex items-center gap-1 font-bold text-charcoal text-sm">
                {total > 0 ? average.toFixed(1) : '4.9'}
                <Star className="w-4 h-4 fill-gold text-gold" />
              </span>
              <span className="text-xs text-charcoal/75">
                based on <strong className="text-charcoal">{total}</strong> verified customer reviews
              </span>
            </a>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal leading-[1.12] tracking-tight">
              Bespoke Ladies Tailoring,{' '}
              <span className="text-maroon italic font-semibold">Crafted to Your Fit</span> &amp;
              Delivered to Your Door.
            </h1>

            <p className="text-base sm:text-lg text-charcoal/80 leading-relaxed max-w-2xl">
              From bridal maggam blouses and festive Anarkalis to everyday salwar suits and
              precision alterations — Manoj Tailor blends decades of master craftsmanship in Vile
              Parle West with doorstep pickup &amp; delivery from morning{' '}
              <strong className="text-charcoal">10:00 AM to 11:00 PM</strong>, 7 days a week.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onOpenBooking}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm sm:text-base shadow-card transition-all active:scale-[0.98]"
              >
                Book Home Pickup / Fitting
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#designs"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-cream hover:bg-gold/15 border border-gold/50 text-charcoal font-semibold text-sm sm:text-base transition-all"
              >
                <Sparkles className="w-4 h-4 text-gold-dark" />
                Explore Designs
              </a>
            </div>

            {/* Trust Micro-Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-gold/20">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal/80">
                <CheckCircle2 className="w-4 h-4 text-maroon shrink-0" />
                <span>Free Pickup ≤ {settings.free_delivery_radius_km} km</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal/80">
                <Clock className="w-4 h-4 text-maroon shrink-0" />
                <span>7 Days • 10 AM – 11 PM</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal/80 col-span-2 sm:col-span-1">
                <Truck className="w-4 h-4 text-maroon shrink-0" />
                <span>Citywide via Wefast &amp; Porter</span>
              </div>
            </div>
          </div>

          {/* Right Editorial Collage */}
          <div className="lg:col-span-5">
            <div className="relative grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden border border-gold/30 shadow-boutique bg-cream aspect-[3/4]">
                  <img
                    src="/images/bridal-lehenga.jpg"
                    alt="Custom Bridal Lehenga Choli by Manoj Tailor"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl bg-charcoal text-ivory p-4 border border-gold/30 shadow-boutique">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
                    Doorstep Convenience
                  </p>
                  <p className="font-serif text-lg font-semibold mt-1">
                    10:00 AM – 11:00 PM
                  </p>
                  <p className="text-xs text-ivory/75 mt-1">
                    Late-evening slots available for working women &amp; bridal trials.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="rounded-2xl bg-cream p-4 border border-gold/35 shadow-boutique">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-maroon font-semibold">
                    100% Ladies Specialist
                  </p>
                  <p className="font-serif text-lg font-semibold text-charcoal mt-1">
                    Master Pattern Fit
                  </p>
                  <p className="text-xs text-charcoal/70 mt-1">
                    Measurements saved securely for effortless repeat orders.
                  </p>
                </div>
                <div className="rounded-2xl overflow-hidden border border-gold/30 shadow-boutique bg-cream aspect-[3/4]">
                  <img
                    src="/images/back-neck-design.jpg"
                    alt="Designer Back Neck Silk Blouse by Manoj Tailor"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
