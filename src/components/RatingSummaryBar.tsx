import React from 'react';
import { Star } from 'lucide-react';
import { ReviewItem } from '../types/boutique';
import { StarRating } from './StarRating';

interface RatingSummaryBarProps {
  reviews: ReviewItem[];
  selectedStar: number | null;
  onSelectStar: (star: number | null) => void;
  title?: string;
}

export function computeReviewStats(reviews: ReviewItem[]) {
  const total = reviews.length;
  const average =
    total === 0
      ? 0
      : Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / total) * 10) / 10;

  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const percentage = total === 0 ? 0 : Math.round((count / total) * 100);
    return { star, count, percentage };
  });

  return { total, average, breakdown };
}

export const RatingSummaryBar: React.FC<RatingSummaryBarProps> = ({
  reviews,
  selectedStar,
  onSelectStar,
  title = 'Verified Customer Ratings',
}) => {
  const { total, average, breakdown } = computeReviewStats(reviews);

  return (
    <div className="bg-cream border border-gold/25 rounded-2xl p-6 md:p-8 shadow-boutique">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Big Average Score */}
        <div className="md:col-span-4 text-center md:text-left md:border-r md:border-gold/25 md:pr-6">
          <p className="text-xs uppercase tracking-[0.2em] text-maroon font-semibold mb-2">
            {title}
          </p>
          <div className="flex items-baseline justify-center md:justify-start gap-2">
            <span className="font-serif text-5xl font-bold text-charcoal">
              {total > 0 ? average.toFixed(1) : '0.0'}
            </span>
            <span className="text-lg text-charcoal/50 font-medium">/ 5.0</span>
          </div>
          <div className="mt-2 flex justify-center md:justify-start">
            <StarRating rating={average} size="md" />
          </div>
          <p className="mt-2 text-sm text-charcoal/70">
            Based on <strong className="text-charcoal">{total}</strong> verified{' '}
            {total === 1 ? 'review' : 'reviews'}
          </p>
          {selectedStar !== null && (
            <button
              type="button"
              onClick={() => onSelectStar(null)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-maroon hover:text-maroon-dark underline underline-offset-4"
            >
              Showing {selectedStar}★ reviews — Clear filter
            </button>
          )}
        </div>

        {/* Right: 1–5 Star Progress Bars (Clickable) */}
        <div className="md:col-span-8 space-y-2.5">
          {breakdown.map((row) => {
            const isActive = selectedStar === row.star;
            return (
              <button
                key={row.star}
                type="button"
                onClick={() => onSelectStar(isActive ? null : row.star)}
                className={`w-full flex items-center gap-3 px-2.5 py-1.5 rounded-lg transition-all text-left group ${
                  isActive
                    ? 'bg-maroon/10 ring-1 ring-maroon/40'
                    : 'hover:bg-ivory/80'
                }`}
                title={`Filter by ${row.star} star reviews`}
              >
                <span className="flex items-center gap-1 w-12 shrink-0 text-sm font-semibold text-charcoal">
                  {row.star}
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                </span>

                <div className="flex-1 h-2.5 bg-ivory rounded-full overflow-hidden border border-gold/20">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isActive ? 'bg-maroon' : 'bg-gold'
                    }`}
                    style={{ width: `${row.percentage}%` }}
                  />
                </div>

                <span className="w-20 shrink-0 text-right text-xs font-medium text-charcoal/75 group-hover:text-maroon">
                  {row.percentage}% ({row.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
