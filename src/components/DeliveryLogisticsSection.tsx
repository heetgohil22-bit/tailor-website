import React, { useState } from 'react';
import {
  Clock,
  MapPin,
  Truck,
  CheckCircle2,
  PackageCheck,
  Scissors,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';
import { BoutiqueSettings, FulfillmentMode } from '../types/boutique';
import { calculateDeliveryEstimate, DELIVERY_TIME_SLOTS } from '../utils/delivery';

interface DeliveryLogisticsSectionProps {
  settings: BoutiqueSettings;
  onStartBookingWithDelivery: (prefill: {
    fulfillmentMode: FulfillmentMode;
    distanceKm: number | null;
    timeSlot: string;
  }) => void;
}

export const DeliveryLogisticsSection: React.FC<DeliveryLogisticsSectionProps> = ({
  settings,
  onStartBookingWithDelivery,
}) => {
  const [mode, setMode] = useState<FulfillmentMode>('Home Pickup & Delivery 10AM-11PM');
  const [distanceInput, setDistanceInput] = useState<string>('2.5');
  const [selectedSlot, setSelectedSlot] = useState<string>('07:00 PM - 08:00 PM');

  const parsedDist = distanceInput.trim() === '' ? null : Number(distanceInput);
  const estimate = calculateDeliveryEstimate(
    parsedDist,
    Number(settings.free_delivery_radius_km) || 3,
    mode
  );

  return (
    <section id="delivery-info" className="py-16 md:py-24 bg-cream/70 border-b border-gold/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Highlight Banner */}
        <div className="rounded-3xl bg-charcoal text-ivory p-6 sm:p-10 border border-gold/30 shadow-boutique relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold-light text-xs font-semibold uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                7 Days a Week • {settings.delivery_start_time} to {settings.delivery_end_time}
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
                Doorstep Pickup &amp; Home Delivery Across Mumbai —{' '}
                <span className="text-gold italic font-semibold">Morning 10 to Night 11</span>
              </h2>
              <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-2xl">
                Busy schedule or late evening trial? Book a convenient 1-hour window anytime between{' '}
                <strong className="text-ivory">
                  {settings.delivery_start_time} and {settings.delivery_end_time}
                </strong>
                . Enjoy <strong className="text-gold-light">FREE local pickup &amp; delivery</strong>{' '}
                within {settings.free_delivery_radius_km} km of Vile Parle West, and reliable citywide
                dispatch via <strong className="text-ivory">{settings.delivery_partners_text}</strong>{' '}
                beyond the local radius.
              </p>
            </div>

            <div className="lg:col-span-4 bg-ivory/5 border border-gold/25 rounded-2xl p-5 space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
                Transparent Delivery Policy
              </p>
              <div className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>
                  <strong>0 – {settings.free_delivery_radius_km} km:</strong> Free Local Staff
                  Pickup &amp; Drop (₹0)
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Truck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>
                  <strong>Above {settings.free_delivery_radius_km} km:</strong> Fast doorstep
                  delivery via <strong>{settings.delivery_partners_text}</strong> at distance-based
                  actuals
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Visual 3-Step Explanation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-ivory rounded-2xl p-6 border border-gold/25 shadow-boutique">
            <div className="w-11 h-11 rounded-full bg-maroon/10 text-maroon flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-dark">
              Step 01
            </span>
            <h3 className="font-serif text-xl font-bold text-charcoal mt-1">
              Book Slot (10 AM – 11 PM)
            </h3>
            <p className="mt-2 text-sm text-charcoal/75 leading-relaxed">
              Choose your preferred 1-hour slot any day of the week—including early mornings or late
              evenings up to 11:00 PM—and upload a reference photo.
            </p>
          </div>

          <div className="bg-ivory rounded-2xl p-6 border border-gold/25 shadow-boutique">
            <div className="w-11 h-11 rounded-full bg-maroon/10 text-maroon flex items-center justify-center mb-4">
              <Scissors className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-dark">
              Step 02
            </span>
            <h3 className="font-serif text-xl font-bold text-charcoal mt-1">
              Fabric Pickup &amp; Measurement
            </h3>
            <p className="mt-2 text-sm text-charcoal/75 leading-relaxed">
              Send an existing well-fitted sample garment or schedule a boutique/doorstep
              measurement pickup via Local Staff or Wefast/Porter.
            </p>
          </div>

          <div className="bg-ivory rounded-2xl p-6 border border-gold/25 shadow-boutique">
            <div className="w-11 h-11 rounded-full bg-maroon/10 text-maroon flex items-center justify-center mb-4">
              <PackageCheck className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-dark">
              Step 03
            </span>
            <h3 className="font-serif text-xl font-bold text-charcoal mt-1">
              On-Time Doorstep Delivery
            </h3>
            <p className="mt-2 text-sm text-charcoal/75 leading-relaxed">
              Track stitching live with your Order Code. Once pressed &amp; finished, receive it
              safely at home via Manoj Tailor staff or Wefast/Porter.
            </p>
          </div>
        </div>

        {/* Interactive "Check Delivery & Charges" Helper */}
        <div className="bg-ivory rounded-3xl p-6 sm:p-8 border border-gold/35 shadow-boutique">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-maroon font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
                  Interactive Estimator
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
                  Check Delivery &amp; Charges
                </h3>
                <p className="text-sm text-charcoal/75 mt-1">
                  Preview your delivery partner, free local eligibility, and 10:00 AM – 11:00 PM
                  hourly slots before confirming.
                </p>
              </div>

              {/* Fulfillment Toggle */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-2">
                  Select Fulfillment Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      'Home Pickup & Delivery 10AM-11PM',
                      'Boutique Visit',
                    ] as FulfillmentMode[]
                  ).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMode(option)}
                      className={`px-4 py-3 rounded-xl text-left border text-xs sm:text-sm font-semibold transition-all ${
                        mode === option
                          ? 'bg-maroon text-ivory border-maroon shadow-sm'
                          : 'bg-cream/60 text-charcoal border-gold/30 hover:border-maroon/40'
                      }`}
                    >
                      {option === 'Home Pickup & Delivery 10AM-11PM'
                        ? 'Home Pickup & Delivery (10AM–11PM)'
                        : 'Boutique Visit (Vile Parle W)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Distance Input */}
              {mode === 'Home Pickup & Delivery 10AM-11PM' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="delivery-distance-check"
                      className="text-xs font-semibold uppercase tracking-wider text-charcoal/70"
                    >
                      Approx. Distance from Vile Parle West (km)
                    </label>
                    <span className="text-xs font-semibold text-maroon">
                      Free ≤ {settings.free_delivery_radius_km} km
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <MapPin className="w-4 h-4 text-maroon absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="delivery-distance-check"
                        type="number"
                        min="0"
                        max="50"
                        step="0.5"
                        value={distanceInput}
                        onChange={(e) => setDistanceInput(e.target.value)}
                        placeholder="e.g. 2.5 or 7"
                        className="w-full pl-10 pr-12 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-charcoal/55 font-semibold">
                        km
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      {[2, 5, 10].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDistanceInput(String(preset))}
                          className="px-2.5 py-2 rounded-lg bg-cream border border-gold/30 text-xs font-semibold text-charcoal hover:border-maroon hover:text-maroon"
                        >
                          {preset} km
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Hourly Slot Selector */}
              <div>
                <label
                  htmlFor="delivery-slot-preview"
                  className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1.5"
                >
                  Available Hourly Slots ({settings.delivery_start_time} –{' '}
                  {settings.delivery_end_time})
                </label>
                <select
                  id="delivery-slot-preview"
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                >
                  {DELIVERY_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right: Live Estimate Result Card */}
            <div className="lg:col-span-6 bg-cream rounded-2xl p-6 border border-gold/35 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-charcoal/60">
                  Live Delivery Estimate
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    estimate.isFree
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {estimate.partner === 'None' ? 'In-Boutique' : estimate.partner}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-ivory border border-gold/25">
                <p className="font-serif text-xl font-bold text-maroon">{estimate.badgeText}</p>
                <p className="mt-1.5 text-sm text-charcoal/80 leading-relaxed">
                  {estimate.explanation}
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-charcoal/70 bg-ivory/70 rounded-xl p-3 border border-gold/20">
                <Info className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
                <span>
                  Selected window: <strong>{selectedSlot}</strong> (7 days a week). For Wefast /
                  Porter orders outside {settings.free_delivery_radius_km} km, exact courier fare
                  is shared on WhatsApp before dispatch.
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartBookingWithDelivery({
                    fulfillmentMode: mode,
                    distanceKm: parsedDist,
                    timeSlot: selectedSlot,
                  })
                }
                className="w-full py-3.5 px-6 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                Book With This Time Slot
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
