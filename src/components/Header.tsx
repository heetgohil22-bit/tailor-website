import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Scissors, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onOpenBooking: () => void;
}

const NAV_ITEMS = [
  { label: 'Services', href: '#services' },
  { label: 'Designs', href: '#designs' },
  { label: 'Delivery Info', href: '#delivery-info' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Track Order', href: '#track-order' },
];

export const Header: React.FC<HeaderProps> = ({ onOpenBooking }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 backdrop-blur-md border-b border-gold/25 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-maroon text-ivory flex items-center justify-center shadow-sm group-hover:bg-maroon-dark transition-colors">
            <Scissors className="w-4 h-4 text-gold-light" />
          </div>
          <div>
            <span className="font-serif text-xl md:text-2xl font-bold tracking-tight text-charcoal block leading-none">
              Manoj Tailor
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-maroon font-semibold">
              Ladies Boutique &amp; Custom Fit
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-charcoal/80 hover:text-maroon transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal/65 hover:text-maroon px-2.5 py-1.5 rounded-lg hover:bg-cream transition-colors"
            title="Admin Dashboard"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-gold-dark" />
            Admin
          </Link>
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-5 py-2.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold shadow-sm hover:shadow transition-all active:scale-[0.98]"
          >
            Book Now
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-lg text-charcoal hover:bg-cream transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-ivory border-t border-gold/20 px-4 py-4 space-y-2 shadow-lg animate-fade-in">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal hover:bg-cream hover:text-maroon transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-gold/20 flex items-center justify-between gap-3">
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal/70 hover:text-maroon px-3 py-2"
            >
              <ShieldCheck className="w-4 h-4 text-gold-dark" />
              Admin Login
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking();
              }}
              className="px-5 py-2.5 rounded-full bg-maroon text-ivory text-sm font-semibold"
            >
              Book Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
