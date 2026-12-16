import React, { useMemo, useState } from 'react';
import { Eye, Sparkles, X, ArrowRight } from 'lucide-react';
import { LookbookCategory, LookbookItem } from '../types/boutique';

interface LookbookSectionProps {
  items: LookbookItem[];
  loading: boolean;
  onOrderSimilar: (item: LookbookItem) => void;
}

const LOOKBOOK_CATEGORIES: Array<'All' | LookbookCategory> = [
  'All',
  'Back Neck Designs',
  'Sleeve Patterns',
  'Bridal Blouses',
  'Festive Suits',
];

export const LookbookSection: React.FC<LookbookSectionProps> = ({
  items,
  loading,
  onOrderSimilar,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | LookbookCategory>('All');
  const [activeItem, setActiveItem] = useState<LookbookItem | null>(null);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <section id="designs" className="py-16 md:py-24 bg-ivory border-b border-gold/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-maroon font-semibold mb-2">
            Signature Patterns &amp; Craftsmanship
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
            Boutique Lookbook &amp; Design Gallery
          </h2>
          <p className="mt-3 text-sm sm:text-base text-charcoal/75">
            Explore our most-requested blouse necklines, embroidered sleeve styles, and festive
            silhouettes. Click any piece to view stitching notes or order a similar fit.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {LOOKBOOK_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-charcoal text-gold-light shadow-sm'
                    : 'bg-cream text-charcoal/80 border border-gold/30 hover:border-maroon/40 hover:text-maroon'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="aspect-[3/4] rounded-2xl bg-cream animate-pulse border border-gold/20"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="group relative text-left rounded-2xl overflow-hidden bg-cream border border-gold/25 shadow-boutique hover:shadow-card transition-all focus:outline-none focus:ring-2 focus:ring-maroon"
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/95 via-charcoal/65 to-transparent p-4 pt-10 text-ivory">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-gold/90 text-charcoal text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-sm sm:text-base font-semibold leading-snug">
                    {item.title}
                  </h3>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-gold-light font-medium opacity-90 group-hover:opacity-100">
                    <Eye className="w-3.5 h-3.5" /> View Stitching Notes
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lookbook Detail Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-[100] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="bg-ivory rounded-3xl max-w-3xl w-full overflow-hidden border border-gold/35 shadow-2xl grid grid-cols-1 md:grid-cols-2 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-cream aspect-[4/5] md:aspect-auto md:h-full max-h-[420px] md:max-h-none overflow-hidden">
              <img
                src={activeItem.image_url}
                alt={activeItem.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cream border border-gold/35 text-xs font-semibold text-maroon">
                    <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
                    {activeItem.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    aria-label="Close modal"
                    className="p-1.5 rounded-full hover:bg-cream text-charcoal/70 hover:text-charcoal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h3 className="mt-4 font-serif text-2xl sm:text-3xl font-bold text-charcoal leading-tight">
                  {activeItem.title}
                </h3>

                <div className="mt-4 p-4 rounded-2xl bg-cream/80 border border-gold/25">
                  <p className="text-[11px] uppercase tracking-wider text-maroon font-semibold mb-1.5">
                    Master Tailor Stitching Notes
                  </p>
                  <p className="text-sm text-charcoal/85 leading-relaxed">
                    {activeItem.description ||
                      'Tailored with clean inner lining, reinforced piping, and custom measurement margins.'}
                  </p>
                </div>

                <p className="mt-4 text-xs text-charcoal/65 leading-relaxed">
                  Want this exact neckline, sleeve finish, or custom color variation? Click below to
                  pre-fill this design in your booking request.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-gold/20 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = activeItem;
                    setActiveItem(null);
                    onOrderSimilar(chosen);
                  }}
                  className="flex-1 py-3 px-5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Order Similar Design
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
