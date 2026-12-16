import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Loader2, MessageSquarePlus, X } from 'lucide-react';
import { ReviewItem } from '../types/boutique';
import { submitPublicReview } from '../services/boutiqueApi';
import { formatShortDate } from '../utils/delivery';
import { RatingSummaryBar } from './RatingSummaryBar';
import { StarRating } from './StarRating';
import { useToast } from './Toast';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
  loading: boolean;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews, loading }) => {
  const { showToast } = useToast();
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [customerName, setCustomerName] = useState('');
  const [outfitType, setOutfitType] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const visibleReviews = useMemo(() => {
    const base =
      selectedStar === null ? reviews : reviews.filter((r) => r.rating === selectedStar);
    return [...base].sort((a, b) => {
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [reviews, selectedStar]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !outfitType.trim() || !comment.trim()) {
      showToast('Please fill in your name, outfit stitched, and review comment.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicReview({
        customer_name: customerName,
        outfit_type: outfitType,
        rating,
        comment,
      });
      setSubmittedNotice(true);
      setCustomerName('');
      setOutfitType('');
      setRating(5);
      setComment('');
      showToast('Review submitted for verification!', 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to submit review right now.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-16 md:py-24 bg-cream/60 border-b border-gold/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-maroon font-semibold mb-2">
              Customer Love &amp; Fit Feedback
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Verified Reviews &amp; Ratings
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setSubmittedNotice(false);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold shadow-sm transition-colors self-start md:self-auto"
          >
            <MessageSquarePlus className="w-4 h-4 text-gold-light" />
            Write a Review
          </button>
        </div>

        {/* 1-5 Star Rating Breakdown Bar */}
        <RatingSummaryBar
          reviews={reviews}
          selectedStar={selectedStar}
          onSelectStar={setSelectedStar}
        />

        {/* Reviews Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-ivory border border-gold/20 animate-pulse p-6"
              />
            ))}
          </div>
        ) : visibleReviews.length === 0 ? (
          <div className="bg-ivory rounded-2xl p-10 text-center border border-gold/25">
            <p className="text-charcoal/75 font-medium">
              No {selectedStar ? `${selectedStar}-star` : ''} verified reviews yet.
            </p>
            {selectedStar !== null && (
              <button
                type="button"
                onClick={() => setSelectedStar(null)}
                className="mt-3 text-sm font-semibold text-maroon underline underline-offset-4"
              >
                Show all reviews
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className={`bg-ivory rounded-2xl p-6 border shadow-boutique flex flex-col justify-between transition-all ${
                  review.is_featured
                    ? 'border-gold ring-1 ring-gold/40'
                    : 'border-gold/25 hover:border-gold/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <StarRating rating={review.rating} size="sm" />
                    {review.is_featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/20 text-gold-dark text-[10px] font-bold uppercase tracking-wider">
                        <Award className="w-3 h-3" /> Featured
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-charcoal/85 leading-relaxed">“{review.comment}”</p>
                </div>

                <div className="mt-5 pt-4 border-t border-gold/20 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-serif font-bold text-charcoal text-base">
                      {review.customer_name}
                    </p>
                    <span className="inline-block mt-0.5 text-xs font-semibold text-maroon">
                      {review.outfit_type}
                    </span>
                  </div>
                  <span className="text-[11px] text-charcoal/50">
                    {formatShortDate(review.created_at)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-ivory rounded-3xl max-w-lg w-full border border-gold/35 shadow-2xl overflow-hidden animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-charcoal text-ivory px-6 py-5 flex items-center justify-between border-b border-gold/25">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold font-semibold">
                  Share Your Experience
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-bold mt-0.5">
                  Write a Review for Manoj Tailor
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close review modal"
                className="p-2 rounded-full hover:bg-ivory/10 text-ivory/75 hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {submittedNotice ? (
                <div className="text-center py-4 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-serif text-2xl font-bold text-charcoal">
                    Thank You for Your Feedback!
                  </h4>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    Thank you! Your review has been submitted and will appear once verified by Manoj
                    Tailor.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-7 py-2.5 rounded-full bg-maroon text-ivory text-sm font-semibold"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-2">
                      Your Rating *
                    </label>
                    <div className="flex items-center gap-3">
                      <StarRating
                        rating={rating}
                        size="lg"
                        interactive
                        onChange={(val) => setRating(val)}
                      />
                      <span className="text-sm font-semibold text-maroon">{rating} / 5 Stars</span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Sneha Patwardhan"
                      className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-outfit"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                    >
                      Outfit / Service Stitched *
                    </label>
                    <input
                      id="review-outfit"
                      type="text"
                      required
                      value={outfitType}
                      onChange={(e) => setOutfitType(e.target.value)}
                      placeholder="e.g. Bridal Blouse, Anarkali Suit, Lehenga Alteration"
                      className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5"
                    >
                      Your Review *
                    </label>
                    <textarea
                      id="review-comment"
                      rows={4}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tell us about the fitting, stitching neatness, or doorstep delivery experience..."
                      className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-maroon/40"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-5 py-2.5 rounded-full border border-gold/40 text-sm font-semibold text-charcoal hover:bg-cream"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      Submit Review
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
