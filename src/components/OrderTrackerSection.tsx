import React, { useEffect, useState } from 'react';
import {
  Search,
  Truck,
  CheckCircle2,
  Package,
  Scissors,
  Clock,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import { BoutiqueSettings, TrackedOrder } from '../types/boutique';
import { ORDER_STATUS_STEPS, formatINR, formatWhatsAppUrl } from '../utils/delivery';
import { trackOrdersByQuery } from '../services/boutiqueApi';
import { useToast } from './Toast';

interface OrderTrackerSectionProps {
  settings: BoutiqueSettings;
  initialOrderCode?: string;
}

export const OrderTrackerSection: React.FC<OrderTrackerSectionProps> = ({
  settings,
  initialOrderCode,
}) => {
  const { showToast } = useToast();
  const [query, setQuery] = useState<string>(initialOrderCode || '');
  const [results, setResults] = useState<TrackedOrder[] | null>(null);
  const [searching, setSearching] = useState<boolean>(false);

  const runSearch = async (searchValue: string) => {
    const clean = searchValue.trim();
    if (!clean) {
      showToast('Enter an Order Code (e.g. MT-1001) or 10-digit Phone Number.', 'info');
      return;
    }
    setSearching(true);
    try {
      const found = await trackOrdersByQuery(clean);
      setResults(found);
      if (found.length === 0) {
        showToast(`No order found matching "${clean}".`, 'info');
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to fetch order status right now.',
        'error'
      );
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (initialOrderCode) {
      setQuery(initialOrderCode);
      void runSearch(initialOrderCode);
    }
  }, [initialOrderCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <section id="track-order" className="py-16 md:py-24 bg-ivory border-b border-gold/20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-maroon font-semibold mb-2">
            Real-Time Outfit Progress
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
            Track Your Stitching &amp; Delivery
          </h2>
          <p className="mt-3 text-sm sm:text-base text-charcoal/75">
            Enter your Order Code (e.g. <code className="text-maroon font-semibold">MT-1001</code>)
            or your 10-digit mobile number to check live stitching stage and Wefast/Porter dispatch
            updates.
          </p>
        </div>

        {/* Search Box */}
        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 mb-4"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-charcoal/45 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order Code (MT-1001) or Phone Number..."
              aria-label="Order Code or Phone Number"
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-cream/70 border border-gold/40 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-7 py-3.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {searching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking...
              </>
            ) : (
              'Track Order'
            )}
          </button>
        </form>

        {/* Sample Order Code Helper Chips */}
        <div className="text-center mb-10 text-xs text-charcoal/65">
          Try sample order:{' '}
          {['MT-1001', 'MT-1002', 'MT-1003'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQuery(sample);
                void runSearch(sample);
              }}
              className="mx-1 px-2.5 py-1 rounded-full bg-cream border border-gold/30 hover:border-maroon text-maroon font-semibold transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Results */}
        {results !== null && results.length > 0 && (
          <div className="space-y-6 animate-fade-in">
            {results.map((order) => {
              const currentIndex = Math.max(0, ORDER_STATUS_STEPS.indexOf(order.status));
              const waUrl = formatWhatsAppUrl(
                settings.whatsapp_number,
                `Hi Manoj Tailor, checking update on my Order ${order.order_code} (${order.customer_name}). Current status shows: ${order.status}.`
              );

              return (
                <div
                  key={order.id}
                  className="bg-cream rounded-3xl p-6 sm:p-8 border border-gold/35 shadow-boutique space-y-6"
                >
                  {/* Top Summary */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gold/25">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif text-2xl font-bold text-charcoal">
                          {order.order_code}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-maroon text-ivory text-xs font-semibold">
                          {order.status}
                        </span>
                        {order.delivery_partner !== 'None' && (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ivory border border-gold/40 text-xs font-semibold text-charcoal">
                            <Truck className="w-3.5 h-3.5 text-maroon" />
                            {order.delivery_partner}
                            {order.estimated_delivery_charge > 0
                              ? ` (${formatINR(order.estimated_delivery_charge)})`
                              : ' (Free Local)'}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-charcoal/80">
                        <strong>{order.customer_name}</strong> ({order.phone_masked}) •{' '}
                        {order.service_title || 'Custom Stitching'}
                      </p>
                      {order.custom_service_note && (
                        <p className="mt-1 text-xs text-charcoal/65 italic">
                          “{order.custom_service_note}”
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right text-xs text-charcoal/75 space-y-1">
                      <p className="inline-flex items-center gap-1 sm:justify-end">
                        <Clock className="w-3.5 h-3.5 text-gold-dark" />
                        {order.preferred_date} • {order.time_slot}
                      </p>
                      <p>{order.fulfillment_mode}</p>
                    </div>
                  </div>

                  {/* 6-Stage Progress Stepper */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {ORDER_STATUS_STEPS.map((stepName, idx) => {
                      const done = idx <= currentIndex;
                      const current = idx === currentIndex;
                      const StepIcon =
                        idx === 0
                          ? Package
                          : idx === 2
                            ? Scissors
                            : idx === 4
                              ? Truck
                              : CheckCircle2;

                      return (
                        <div
                          key={stepName}
                          className={`rounded-2xl p-3 border text-center transition-all ${
                            current
                              ? 'bg-maroon text-ivory border-maroon shadow-sm'
                              : done
                                ? 'bg-ivory border-gold/50 text-charcoal'
                                : 'bg-ivory/40 border-gold/20 text-charcoal/45'
                          }`}
                        >
                          <StepIcon
                            className={`w-5 h-5 mx-auto mb-2 ${
                              current ? 'text-gold-light' : done ? 'text-maroon' : 'text-charcoal/30'
                            }`}
                          />
                          <p className="text-[11px] font-semibold leading-snug">{stepName}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Ask Update on WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
