import React from 'react';
import { Clock, MapPin, Phone, MessageCircle, Heart, Sparkles } from 'lucide-react';
import { BoutiqueSettings } from '../types/boutique';
import { formatWhatsAppUrl } from '../utils/delivery';

interface HeritageAndContactSectionProps {
  settings: BoutiqueSettings;
}

const SHOP_DAYS = [
  { key: 'Monday', time: '10:00 AM – 10:00 PM' },
  { key: 'Tuesday', time: '10:00 AM – 10:00 PM' },
  { key: 'Wednesday', time: '10:00 AM – 10:00 PM' },
  { key: 'Thursday', time: '10:00 AM – 10:00 PM' },
  { key: 'Friday', time: '10:00 AM – 10:00 PM' },
  { key: 'Saturday', time: '10:00 AM – 10:00 PM' },
  { key: 'Sunday', time: 'Boutique by Appointment • Home Delivery Open 10 AM – 11 PM' },
];

export const HeritageAndContactSection: React.FC<HeritageAndContactSectionProps> = ({
  settings,
}) => {
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const waHref = formatWhatsAppUrl(
    settings.whatsapp_number,
    'Namaste Manoj Tailor! I would like to enquire about custom ladies tailoring.'
  );

  return (
    <>
      {/* About & Craftsmanship (Preserving the heritage & trust of Manoj Tailor's) */}
      <section className="py-16 md:py-24 bg-ivory border-b border-gold/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.25em] text-maroon font-semibold">
                Our Story &amp; Craft
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                Crafted with Care in Vile Parle West
              </h2>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
                At Manoj Tailor, every stitch tells a story. With years of dedicated experience in
                ladies&apos; tailoring, we bring precision and passion to every garment — from
                elegantly fitted bridal blouses to graceful full-length Anarkalis.
              </p>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
                We understand that clothing is deeply personal. That&apos;s why we save your
                individual pattern measurements and take the time to understand your fabric, fit,
                and comfort — now paired with effortless doorstep pickup &amp; delivery from{' '}
                <strong>
                  {settings.delivery_start_time} to {settings.delivery_end_time}
                </strong>
                .
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-charcoal text-ivory p-6 text-center border border-gold/30">
                <p className="font-serif text-3xl sm:text-4xl font-bold text-gold">100%</p>
                <p className="text-xs uppercase tracking-widest text-ivory/75 mt-2">
                  Ladies Specialist
                </p>
              </div>
              <div className="rounded-2xl bg-maroon text-ivory p-6 text-center shadow-card">
                <Sparkles className="w-7 h-7 text-gold-light mx-auto mb-1" />
                <p className="text-xs uppercase tracking-widest text-ivory/90 mt-2">
                  Custom Pattern Fit
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-6 text-center border border-gold/30">
                <p className="font-serif text-3xl sm:text-4xl font-bold text-maroon">13h</p>
                <p className="text-xs uppercase tracking-widest text-charcoal/70 mt-2">
                  Delivery 10 AM – 11 PM
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-6 text-center border border-gold/30">
                <Heart className="w-7 h-7 text-maroon mx-auto mb-1" />
                <p className="text-xs uppercase tracking-widest text-charcoal/70 mt-2">
                  Made with Love
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Quote */}
      <div className="bg-charcoal text-ivory py-14 px-4 sm:px-6 text-center border-b border-gold/25">
        <div className="max-w-3xl mx-auto">
          <blockquote className="font-serif italic text-xl sm:text-3xl leading-relaxed text-ivory/95">
            “Fashion fades, but a perfectly fitted garment is forever — it doesn&apos;t just clothe
            you, it carries you.”
          </blockquote>
          <p className="mt-4 text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            — The Philosophy at Manoj Tailor
          </p>
        </div>
      </div>

      {/* Boutique Hours & Contact Cards */}
      <section className="py-16 md:py-24 bg-cream/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Shop Hours */}
          <div className="lg:col-span-6 bg-ivory rounded-3xl border border-gold/30 overflow-hidden shadow-boutique">
            <div className="bg-charcoal text-ivory px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold font-semibold">
                <Clock className="w-4 h-4" />
                Boutique &amp; Delivery Hours
              </div>
              <span className="text-[11px] text-ivory/75">7 Days Delivery</span>
            </div>
            <div className="divide-y divide-gold/15">
              {SHOP_DAYS.map((day) => {
                const isToday = day.key === todayName;
                return (
                  <div
                    key={day.key}
                    className={`px-6 py-3.5 flex items-center justify-between gap-4 text-sm ${
                      isToday ? 'bg-gold/10' : ''
                    }`}
                  >
                    <span className="font-medium text-charcoal flex items-center gap-2">
                      {day.key}
                      {isToday && (
                        <span className="px-2 py-0.5 rounded-full bg-gold text-charcoal text-[10px] font-bold uppercase tracking-wider">
                          Today
                        </span>
                      )}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-maroon text-right">
                      {day.time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contact Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-ivory rounded-2xl p-6 border border-gold/30 shadow-boutique flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-maroon text-gold-light flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-charcoal/55 font-semibold">
                  Call or WhatsApp
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-xl font-bold text-charcoal hover:text-maroon transition-colors"
                >
                  +{settings.whatsapp_number}
                </a>
                <p className="text-xs text-charcoal/70 mt-1">
                  Quick measurement support, slot changes &amp; Wefast/Porter fare updates.
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="bg-ivory rounded-2xl p-6 border border-gold/30 shadow-boutique flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-maroon text-gold-light flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-charcoal/55 font-semibold">
                  Boutique Address
                </p>
                <p className="text-sm sm:text-base font-semibold text-charcoal mt-1 leading-relaxed">
                  {settings.shop_address}
                </p>
                <p className="text-xs text-charcoal/70 mt-1.5">
                  Free Local Pickup &amp; Drop within {settings.free_delivery_radius_km} km • Citywide
                  service via {settings.delivery_partners_text}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
