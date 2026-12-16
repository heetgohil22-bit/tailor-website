import React from 'react';
import { CalendarCheck, MessageCircle } from 'lucide-react';
import { BoutiqueSettings } from '../types/boutique';
import { formatWhatsAppUrl } from '../utils/delivery';

interface MobileStickyBarProps {
  settings: BoutiqueSettings;
  onOpenBooking: () => void;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({
  settings,
  onOpenBooking,
}) => {
  const waUrl = formatWhatsAppUrl(
    settings.whatsapp_number,
    'Namaste Manoj Tailor! I would like to book a fitting or home pickup.'
  );

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-ivory/95 backdrop-blur-md border-t border-gold/35 px-3 py-2.5 shadow-[0_-6px_24px_rgba(43,43,43,0.12)]">
      <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
        <button
          type="button"
          onClick={onOpenBooking}
          className="py-3 px-3 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm"
        >
          <CalendarCheck className="w-4 h-4 text-gold-light shrink-0" />
          Book Pickup / Fitting
        </button>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="py-3 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          WhatsApp Us
        </a>
      </div>
    </div>
  );
};
