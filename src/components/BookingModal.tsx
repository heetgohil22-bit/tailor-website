import React, { useEffect, useState } from 'react';
import {
  X,
  Upload,
  CheckCircle2,
  Copy,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  Truck,
  Store,
  Calendar,
  Clock,
  MapPin,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import {
  BoutiqueSettings,
  FulfillmentMode,
  OrderItem,
  ServiceItem,
} from '../types/boutique';
import {
  calculateDeliveryEstimate,
  DELIVERY_TIME_SLOTS,
  formatINR,
  formatWhatsAppUrl,
} from '../utils/delivery';
import { createBookingOrder, uploadReferencePhoto } from '../services/boutiqueApi';
import { useToast } from './Toast';

export interface BookingPrefill {
  serviceId?: string | null;
  customNote?: string;
  fulfillmentMode?: FulfillmentMode;
  distanceKm?: number | null;
  timeSlot?: string;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: ServiceItem[];
  settings: BoutiqueSettings;
  prefill?: BookingPrefill | null;
  onOrderCreated: (order: OrderItem) => void;
  onGoToTracker: (orderCode: string) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  services,
  settings,
  prefill,
  onOrderCreated,
  onGoToTracker,
}) => {
  const { showToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [referencePreview, setReferencePreview] = useState<string>('');

  // Step 2
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>(
    'Home Pickup & Delivery 10AM-11PM'
  );
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState<string>('07:00 PM - 08:00 PM');
  const [address, setAddress] = useState<string>('');
  const [distanceInput, setDistanceInput] = useState<string>('2.5');

  // Step 3
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderItem | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setConfirmedOrder(null);
    setSelectedServiceId(prefill?.serviceId ?? services[0]?.id ?? '');
    setCustomNote(prefill?.customNote ?? '');
    if (prefill?.fulfillmentMode) setFulfillmentMode(prefill.fulfillmentMode);
    if (prefill?.distanceKm !== undefined && prefill.distanceKm !== null) {
      setDistanceInput(String(prefill.distanceKm));
    }
    if (prefill?.timeSlot) setTimeSlot(prefill.timeSlot);
  }, [isOpen, prefill, services]);

  if (!isOpen) return null;

  const parsedDistance =
    fulfillmentMode === 'Boutique Visit' || distanceInput.trim() === ''
      ? null
      : Number(distanceInput);
  const deliveryEstimate = calculateDeliveryEstimate(
    parsedDistance,
    Number(settings.free_delivery_radius_km) || 3,
    fulfillmentMode
  );

  const selectedService = services.find((s) => s.id === selectedServiceId) ?? null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Please select an image smaller than 10 MB.', 'error');
      return;
    }
    setReferenceFile(file);
    setReferencePreview(URL.createObjectURL(file));
  };

  const handleNextStep1 = () => {
    if (!selectedServiceId && !customNote.trim()) {
      showToast('Please select a tailoring service or describe your outfit.', 'error');
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (!preferredDate) {
      showToast('Please select a preferred date.', 'error');
      return;
    }
    if (fulfillmentMode === 'Home Pickup & Delivery 10AM-11PM' && !address.trim()) {
      showToast('Please enter your pickup & delivery address.', 'error');
      return;
    }
    setStep(3);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      showToast('Please enter a valid 10-digit mobile / WhatsApp number.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let uploadedRefPath = '';
      if (referenceFile) {
        uploadedRefPath = await uploadReferencePhoto(referenceFile);
      }

      const order = await createBookingOrder({
        customer_name: customerName.trim(),
        phone: phone.trim(),
        service_id: selectedServiceId || null,
        custom_service_note: customNote.trim(),
        fulfillment_mode: fulfillmentMode,
        preferred_date: preferredDate,
        time_slot: timeSlot,
        address:
          fulfillmentMode === 'Boutique Visit'
            ? 'In-boutique measurement visit (Vile Parle West)'
            : address.trim(),
        distance_km: parsedDistance,
        delivery_partner: deliveryEstimate.partner,
        estimated_delivery_charge: deliveryEstimate.estimatedCharge,
        reference_image_url: uploadedRefPath,
      });

      setConfirmedOrder(order);
      onOrderCreated(order);
      showToast(`Booking confirmed! Your Order Code is ${order.order_code}`, 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to place booking. Please try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyOrderCode = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.order_code);
      showToast(`Copied ${confirmedOrder.order_code} to clipboard!`, 'info');
    } catch {
      showToast(`Order code: ${confirmedOrder.order_code}`, 'info');
    }
  };

  const whatsappSummaryUrl = confirmedOrder
    ? formatWhatsAppUrl(
        settings.whatsapp_number,
        `Namaste Manoj Tailor! I just booked an order.\nOrder Code: ${confirmedOrder.order_code}\nName: ${confirmedOrder.customer_name}\nService: ${selectedService?.title || 'Custom Stitching'}\nMode: ${confirmedOrder.fulfillment_mode}\nDate & Slot: ${confirmedOrder.preferred_date} (${confirmedOrder.time_slot})\nDelivery Partner: ${confirmedOrder.delivery_partner}${
          confirmedOrder.estimated_delivery_charge > 0
            ? ` (Est. ₹${confirmedOrder.estimated_delivery_charge})`
            : ''
        }${confirmedOrder.custom_service_note ? `\nNotes: ${confirmedOrder.custom_service_note}` : ''}`
      )
    : '#';

  return (
    <div
      className="fixed inset-0 z-[110] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-ivory rounded-3xl max-w-2xl w-full border border-gold/35 shadow-2xl overflow-hidden my-auto animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-charcoal text-ivory px-6 py-5 flex items-center justify-between border-b border-gold/25">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
              Manoj Tailor • Ladies Boutique
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-bold mt-0.5">
              {confirmedOrder
                ? 'Booking Confirmed!'
                : 'Book Fitting or Home Pickup (10 AM – 11 PM)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="p-2 rounded-full hover:bg-ivory/10 text-ivory/75 hover:text-ivory"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        {!confirmedOrder && (
          <div className="bg-cream px-6 py-3 border-b border-gold/20 flex items-center justify-between text-xs font-semibold">
            {[
              { num: 1, label: '1. Service & Photo' },
              { num: 2, label: '2. Pickup & Slot' },
              { num: 3, label: '3. Confirm Details' },
            ].map((item) => (
              <div
                key={item.num}
                className={`flex items-center gap-1.5 ${
                  step === item.num
                    ? 'text-maroon'
                    : step > item.num
                      ? 'text-emerald-700'
                      : 'text-charcoal/45'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-bold ${
                    step === item.num
                      ? 'bg-maroon text-ivory'
                      : step > item.num
                        ? 'bg-emerald-600 text-white'
                        : 'bg-ivory border border-gold/40 text-charcoal/50'
                  }`}
                >
                  {step > item.num ? '✓' : item.num}
                </span>
                <span className="hidden sm:inline">{item.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {confirmedOrder ? (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-maroon font-semibold">
                  Unique Order Tracking Code
                </p>
                <div className="mt-2 inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-cream border border-gold/45">
                  <span className="font-serif text-3xl font-bold tracking-wider text-charcoal">
                    {confirmedOrder.order_code}
                  </span>
                  <button
                    type="button"
                    onClick={copyOrderCode}
                    className="p-2 rounded-xl bg-ivory hover:bg-gold/20 text-maroon border border-gold/30 transition-colors"
                    title="Copy Order Code"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="bg-cream/80 rounded-2xl p-4 text-left text-sm space-y-2 border border-gold/25">
                <p>
                  <strong className="text-charcoal">Customer:</strong> {confirmedOrder.customer_name}{' '}
                  ({confirmedOrder.phone})
                </p>
                <p>
                  <strong className="text-charcoal">Service:</strong>{' '}
                  {selectedService?.title || 'Custom Tailoring'}
                </p>
                <p>
                  <strong className="text-charcoal">Schedule:</strong> {confirmedOrder.preferred_date}{' '}
                  • {confirmedOrder.time_slot}
                </p>
                <p>
                  <strong className="text-charcoal">Fulfillment:</strong>{' '}
                  {confirmedOrder.fulfillment_mode}
                  {confirmedOrder.delivery_partner !== 'None' &&
                    ` (${confirmedOrder.delivery_partner}${
                      confirmedOrder.estimated_delivery_charge > 0
                        ? ` — Est. ₹${confirmedOrder.estimated_delivery_charge}`
                        : ' — Free Local'
                    })`}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={whatsappSummaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Details on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const code = confirmedOrder.order_code;
                    onClose();
                    onGoToTracker(code);
                  }}
                  className="flex-1 py-3 px-5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Track Live Status
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-2"
                >
                  Choose Stitching Service
                </label>
                <select
                  id="booking-service"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-cream/60 border border-gold/35 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                >
                  {services.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.title} — Starting {formatINR(srv.starting_price)} ({srv.turnaround_days}{' '}
                      days)
                    </option>
                  ))}
                  <option value="">Other / Multiple Outfits (Specify below)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-2"
                >
                  Design Notes, Neck/Sleeve Preferences &amp; Outfit Count
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Padded princess cut blouse with deep keyhole back, gold piping, or 2 salwar suits..."
                  className="w-full px-4 py-3 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-2">
                  Upload Reference Blouse / Suit Design Photo (Optional)
                </label>
                <label className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border-2 border-dashed border-gold/45 bg-cream/40 hover:bg-cream/80 cursor-pointer transition-colors">
                  {referencePreview ? (
                    <img
                      src={referencePreview}
                      alt="Reference preview"
                      className="w-20 h-20 rounded-xl object-cover border border-gold/30 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-ivory border border-gold/30 flex items-center justify-center text-maroon shrink-0">
                      <Upload className="w-6 h-6" />
                    </div>
                  )}
                  <div className="text-center sm:text-left flex-1">
                    <p className="text-sm font-semibold text-charcoal">
                      {referenceFile ? referenceFile.name : 'Click to upload inspiration photo'}
                    </p>
                    <p className="text-xs text-charcoal/65 mt-0.5 flex items-center justify-center sm:justify-start gap-1">
                      <ImageIcon className="w-3.5 h-3.5" />
                      JPG, PNG or WebP (max 10 MB) — saved securely for our master tailor
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNextStep1}
                  className="px-7 py-3 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center gap-2 transition-colors"
                >
                  Next: Pickup &amp; Time Slot
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : step === 2 ? (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-2">
                  Choose Visit or Home Pickup &amp; Delivery
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMode('Home Pickup & Delivery 10AM-11PM')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      fulfillmentMode === 'Home Pickup & Delivery 10AM-11PM'
                        ? 'bg-maroon/10 border-maroon ring-1 ring-maroon'
                        : 'bg-cream/50 border-gold/30 hover:border-maroon/40'
                    }`}
                  >
                    <Truck className="w-5 h-5 text-maroon mb-2" />
                    <p className="font-semibold text-sm text-charcoal">
                      Home Pickup &amp; Delivery
                    </p>
                    <p className="text-xs text-charcoal/70 mt-0.5">
                      {settings.delivery_start_time} – {settings.delivery_end_time} (7 days)
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentMode('Boutique Visit')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      fulfillmentMode === 'Boutique Visit'
                        ? 'bg-maroon/10 border-maroon ring-1 ring-maroon'
                        : 'bg-cream/50 border-gold/30 hover:border-maroon/40'
                    }`}
                  >
                    <Store className="w-5 h-5 text-maroon mb-2" />
                    <p className="font-semibold text-sm text-charcoal">Boutique Visit</p>
                    <p className="text-xs text-charcoal/70 mt-0.5">
                      Visit Vile Parle West studio
                    </p>
                  </button>
                </div>
              </div>

              {fulfillmentMode === 'Home Pickup & Delivery 10AM-11PM' && (
                <>
                  <div>
                    <label
                      htmlFor="booking-address"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                    >
                      Complete Pickup &amp; Delivery Address
                    </label>
                    <textarea
                      id="booking-address"
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / Wing, Building Name, Street, Area (e.g., Irla, Vile Parle West / Juhu / Andheri)"
                      className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="booking-distance"
                        className="text-xs font-semibold uppercase tracking-wider text-charcoal/75"
                      >
                        Approx. Distance from Vile Parle West (km)
                      </label>
                      <span className="text-xs font-semibold text-maroon">
                        Free ≤ {settings.free_delivery_radius_km} km
                      </span>
                    </div>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-maroon absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="booking-distance"
                        type="number"
                        min="0"
                        max="50"
                        step="0.5"
                        value={distanceInput}
                        onChange={(e) => setDistanceInput(e.target.value)}
                        className="w-full pl-10 pr-12 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-charcoal/55">
                        km
                      </span>
                    </div>

                    <div
                      className={`mt-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
                        deliveryEstimate.isFree
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      <strong>{deliveryEstimate.badgeText}:</strong> {deliveryEstimate.explanation}
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 inline mr-1 text-maroon" />
                    Preferred Date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    value={preferredDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-slot"
                    className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 inline mr-1 text-maroon" />
                    Time Slot (10 AM – 11 PM)
                  </label>
                  <select
                    id="booking-slot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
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

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-full border border-gold/45 text-charcoal font-semibold text-sm inline-flex items-center gap-1.5 hover:bg-cream"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNextStep2}
                  className="px-7 py-3 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center gap-2"
                >
                  Next: Your Contact Details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="space-y-5">
              <div className="bg-cream/80 rounded-2xl p-4 border border-gold/25 text-xs sm:text-sm space-y-1.5">
                <p className="font-semibold text-maroon uppercase tracking-wider text-[11px]">
                  Booking Summary
                </p>
                <p>
                  <strong>Service:</strong> {selectedService?.title || 'Custom Stitching'}
                </p>
                <p>
                  <strong>Slot:</strong> {preferredDate} • {timeSlot}
                </p>
                <p>
                  <strong>Fulfillment:</strong> {fulfillmentMode} —{' '}
                  <span className="font-semibold text-charcoal">{deliveryEstimate.badgeText}</span>
                </p>
              </div>

              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                >
                  Your Full Name *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Priya Deshmukh"
                  className="w-full px-4 py-3 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                >
                  Mobile / WhatsApp Number *
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9820112233"
                  className="w-full px-4 py-3 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full border border-gold/45 text-charcoal font-semibold text-sm inline-flex items-center gap-1.5 hover:bg-cream disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Confirming Booking...
                    </>
                  ) : (
                    <>
                      Confirm &amp; Generate Order Code
                      <CheckCircle2 className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
