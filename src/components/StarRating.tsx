import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (star: number) => void;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  size = 'md',
  interactive = false,
  onChange,
}) => {
  const iconClass =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';

  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        if (interactive && onChange) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              className="p-0.5 transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                className={`${iconClass} ${
                  star <= rating
                    ? 'fill-gold text-gold'
                    : 'fill-transparent text-charcoal/25 hover:text-gold/70'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`${iconClass} ${
              filled ? 'fill-gold text-gold' : 'fill-transparent text-charcoal/20'
            }`}
          />
        );
      })}
    </div>
  );
};
