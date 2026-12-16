import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, MessageCircle, Scissors, Truck, ShieldCheck } from 'lucide-react';
import { BoutiqueSettings } from '../types/boutique';
import { formatWhatsAppUrl } from '../utils/delivery';

interface FooterProps {
  settings: BoutiqueSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const waUrl = formatWhatsAppUrl(
    settings.whatsapp_number,
    'Namaste Manoj Tailor! I would like to book a stitching / pickup slot.'
  );

  return (
    <footer className="bg-charcoal text-ivory border-t border-gold/25 pb-24 md:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-ivory/10">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-maroon flex items-center justify-center">
                <Scissors className="w-4 h-4 text-gold-light" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-gold block leading-none">
                  Manoj Tailor
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-ivory/60">
                  Ladies Tailor &amp; Custom Boutique
                </span>
              </div>
            </div>

            <p className="text-sm text-ivory/75 leading-relaxed max-w-md pt-1">
              <MapPin className="w-4 h-4 text-gold inline mr-1.5 -mt-0.5" />
              {settings.shop_address}
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-ivory/5 border border-gold/30 text-xs text-gold-light">
              <Truck className="w-4 h-4 text-gold shrink-0" />
              <span>
                Home Pickup &amp; Delivery: {settings.delivery_start_time} –{' '}
                {settings.delivery_end_time} (7 Days) • {settings.delivery_partners_text}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
              Quick Links
            </p>
            <ul className="space-y-2 text-sm text-ivory/75">
              <li>
                <a href="#services" className="hover:text-gold transition-colors">
                  Services &amp; Pricing
                </a>
              </li>
              <li>
                <a href="#designs" className="hover:text-gold transition-colors">
                  Design Lookbook
                </a>
              </li>
              <li>
                <a href="#delivery-info" className="hover:text-gold transition-colors">
                  10 AM – 11 PM Delivery
                </a>
              </li>
              <li>
                <a href="#track-order" className="hover:text-gold transition-colors">
                  Track Order
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-gold transition-colors">
                  Customer Reviews
                </a>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-gold-light hover:text-gold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Boutique Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours & WhatsApp */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
              Timings &amp; Direct Support
            </p>
            <div className="text-sm text-ivory/80 space-y-1">
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gold shrink-0" />
                <span>Shop: Mon – Sat, 10:00 AM – 10:00 PM</span>
              </p>
              <p className="pl-6 text-xs text-ivory/65">
                Doorstep Pickup &amp; Delivery: Daily {settings.delivery_start_time} –{' '}
                {settings.delivery_end_time}
              </p>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Manoj Tailor
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ivory/50">
          <p>© {new Date().getFullYear()} Manoj Tailor — Ladies Specialist &amp; Custom Boutique.</p>
          <p>Made with love for every garment, every customer.</p>
        </div>
      </div>
    </footer>
  );
};
