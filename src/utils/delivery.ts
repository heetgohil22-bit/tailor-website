import { DeliveryPartner, FulfillmentMode, OrderStatus } from '../types/boutique';

export const DELIVERY_TIME_SLOTS: string[] = [
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '12:00 PM - 01:00 PM',
  '01:00 PM - 02:00 PM',
  '02:00 PM - 03:00 PM',
  '03:00 PM - 04:00 PM',
  '04:00 PM - 05:00 PM',
  '05:00 PM - 06:00 PM',
  '06:00 PM - 07:00 PM',
  '07:00 PM - 08:00 PM',
  '08:00 PM - 09:00 PM',
  '09:00 PM - 10:00 PM',
  '10:00 PM - 11:00 PM',
];

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  'Order Placed',
  'Measurement/Fabric Picked Up',
  'Cutting & Stitching',
  'Ready for Trial',
  'Out for Delivery via Wefast/Porter',
  'Completed',
];

export interface DeliveryEstimate {
  partner: DeliveryPartner;
  estimatedCharge: number;
  isFree: boolean;
  badgeText: string;
  explanation: string;
}

export function calculateDeliveryEstimate(
  distanceKm: number | null,
  freeRadiusKm: number,
  fulfillmentMode: FulfillmentMode
): DeliveryEstimate {
  if (fulfillmentMode === 'Boutique Visit') {
    return {
      partner: 'None',
      estimatedCharge: 0,
      isFree: true,
      badgeText: 'Boutique Visit — No Delivery Charge',
      explanation: 'Visit our Vile Parle West studio directly for personal measurement & trial fitting.',
    };
  }

  if (distanceKm === null || Number.isNaN(distanceKm) || distanceKm < 0) {
    return {
      partner: 'Local Staff',
      estimatedCharge: 0,
      isFree: true,
      badgeText: `Free within ${freeRadiusKm} km • Wefast/Porter beyond`,
      explanation: `Enter your approximate distance from Vile Parle West to preview Local Staff (₹0 within ${freeRadiusKm} km) or Wefast/Porter charges.`,
    };
  }

  if (distanceKm <= freeRadiusKm) {
    return {
      partner: 'Local Staff',
      estimatedCharge: 0,
      isFree: true,
      badgeText: `FREE Local Delivery (Within ${freeRadiusKm} km)`,
      explanation: `Your location (${distanceKm} km) is within our ${freeRadiusKm} km free local zone — handled by Manoj Tailor staff at ₹0.`,
    };
  }

  const extraKm = Math.max(0, distanceKm - freeRadiusKm);
  const estimatedCharge = Math.round((50 + extraKm * 15) / 5) * 5;

  return {
    partner: 'Wefast',
    estimatedCharge,
    isFree: false,
    badgeText: `Wefast / Porter Delivery (~₹${estimatedCharge})`,
    explanation: `Distance (${distanceKm} km) exceeds our ${freeRadiusKm} km free radius. Dispatched safely via Wefast or Porter at distance-based actuals (~₹${estimatedCharge} estimate; exact partner fare confirmed on WhatsApp).`,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWhatsAppUrl(whatsappNumber: string, text: string): string {
  const digits = whatsappNumber.replace(/\D/g, '') || '919820687171';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function formatShortDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}
