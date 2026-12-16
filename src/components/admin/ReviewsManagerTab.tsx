import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  Award,
  Trash2,
  Plus,
  X,
  Loader2,
} from 'lucide-react';
import { ReviewItem } from '../../types/boutique';
import { RatingSummaryBar } from '../RatingSummaryBar';
import { StarRating } from '../StarRating';
import {
  createManualReviewAdmin,
  deleteReviewAdmin,
  updateReviewAdmin,
} from '../../services/boutiqueApi';
import { formatShortDate } from '../../utils/delivery';
import { useToast } from '../Toast';

interface ReviewsManagerTabProps {
  reviews: ReviewItem[];
  onRefresh: () => Promise<void>;
}

type ApprovalFilter = 'all' | 'pending' | 'approved';

export const ReviewsManagerTab: React.FC<ReviewsManagerTabProps> = ({
  reviews,
  onRefresh,
}) => {
  const { showToast } = useToast();
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>('all');
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteReview, setConfirmDeleteReview] = useState<ReviewItem | null>(null);

  // Add Manual Review Modal
  const [manualOpen, setManualOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mOutfit, setMOutfit] = useState('');
  const [mRating, setMRating] = useState(5);
  const [mComment, setMComment] = useState('');
  const [mFeatured, setMFeatured] = useState(false);
  const [savingManual, setSavingManual] = useState(false);

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (approvalFilter === 'pending' && r.is_approved) return false;
      if (approvalFilter === 'approved' && !r.is_approved) return false;
      if (selectedStar !== null && r.rating !== selectedStar) return false;
      return true;
    });
  }, [reviews, approvalFilter, selectedStar]);

  const pendingCount = reviews.filter((r) => !r.is_approved).length;
  const approvedCount = reviews.filter((r) => r.is_approved).length;

  const handleToggleApproval = async (review: ReviewItem) => {
    setBusyId(review.id);
    try {
      await updateReviewAdmin(review.id, { is_approved: !review.is_approved });
      await onRefresh();
      showToast(
        review.is_approved
          ? 'Review hidden from public storefront.'
          : 'Review approved and published!',
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update review.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (review: ReviewItem) => {
    setBusyId(review.id);
    try {
      await updateReviewAdmin(review.id, { is_featured: !review.is_featured });
      await onRefresh();
      showToast(
        review.is_featured ? 'Removed from featured reviews.' : 'Review pinned as Featured!',
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update featured flag.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteReview) return;
    setBusyId(confirmDeleteReview.id);
    try {
      await deleteReviewAdmin(confirmDeleteReview.id);
      setConfirmDeleteReview(null);
      await onRefresh();
      showToast('Review deleted permanently.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete review.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mOutfit.trim() || !mComment.trim()) {
      showToast('Please fill in all fields for the manual review.', 'error');
      return;
    }
    setSavingManual(true);
    try {
      await createManualReviewAdmin({
        customer_name: mName.trim(),
        outfit_type: mOutfit.trim(),
        rating: mRating,
        comment: mComment.trim(),
        is_approved: true,
        is_featured: mFeatured,
      });
      setManualOpen(false);
      setMName('');
      setMOutfit('');
      setMRating(5);
      setMComment('');
      setMFeatured(false);
      await onRefresh();
      showToast('Manual review added & published!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add manual review.', 'error');
    } finally {
      setSavingManual(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Reviews &amp; Ratings Manager
          </h2>
          <p className="text-sm text-charcoal/70">
            Approve incoming customer reviews, feature top testimonials, or add WhatsApp reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Manual Review
        </button>
      </div>

      {/* Live 1-5 Star Distribution Bar (All Reviews or Approved) */}
      <RatingSummaryBar
        reviews={reviews}
        selectedStar={selectedStar}
        onSelectStar={setSelectedStar}
        title="All Reviews Rating Distribution (Click Star to Filter)"
      />

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'all', label: `All (${reviews.length})` },
            { key: 'pending', label: `Pending Approval (${pendingCount})` },
            { key: 'approved', label: `Approved (${approvedCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setApprovalFilter(tab.key)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
              approvalFilter === tab.key
                ? 'bg-charcoal text-gold-light'
                : 'bg-cream text-charcoal/80 border border-gold/30 hover:border-maroon'
            }`}
          >
            {tab.label}
          </button>
        ))}

        {selectedStar !== null && (
          <button
            type="button"
            onClick={() => setSelectedStar(null)}
            className="px-3 py-1.5 rounded-full bg-maroon/10 text-maroon text-xs font-semibold"
          >
            Clear {selectedStar}★ Filter ×
          </button>
        )}
      </div>

      {/* Reviews List */}
      {filtered.length === 0 ? (
        <div className="bg-cream/60 rounded-2xl p-10 text-center border border-gold/25">
          <p className="text-charcoal/75 font-medium">No reviews match the current filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => {
            const isBusy = busyId === review.id;
            return (
              <div
                key={review.id}
                className={`bg-ivory rounded-2xl p-5 border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  !review.is_approved
                    ? 'border-amber-300 bg-amber-50/30'
                    : review.is_featured
                      ? 'border-gold'
                      : 'border-gold/25'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StarRating rating={review.rating} size="sm" />
                    <span className="font-serif font-bold text-base text-charcoal">
                      {review.customer_name}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-cream border border-gold/25 text-xs font-semibold text-maroon">
                      {review.outfit_type}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        review.is_approved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {review.is_approved ? 'Published' : 'Pending Approval'}
                    </span>
                    {review.is_featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/25 text-gold-dark text-[11px] font-bold uppercase tracking-wider">
                        <Award className="w-3 h-3" /> Featured
                      </span>
                    )}
                    <span className="text-xs text-charcoal/50">
                      {formatShortDate(review.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-charcoal/85 leading-relaxed">“{review.comment}”</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleApproval(review)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors disabled:opacity-50 ${
                      review.is_approved
                        ? 'bg-cream border border-gold/40 text-charcoal hover:bg-amber-50'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {review.is_approved ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Hide / Unpublish
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve &amp; Publish
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleFeatured(review)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors disabled:opacity-50 ${
                      review.is_featured
                        ? 'bg-gold/25 border-gold text-charcoal'
                        : 'bg-ivory border-gold/35 text-charcoal/75 hover:border-gold'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-gold-dark" />
                    {review.is_featured ? 'Unfeature' : 'Pin / Feature'}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteReview(review)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteReview && (
        <div
          className="fixed inset-0 z-[120] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteReview(null)}
        >
          <div
            className="bg-ivory rounded-2xl max-w-md w-full p-6 border border-gold/35 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl font-bold text-charcoal">Delete Review?</h3>
            <p className="text-sm text-charcoal/75">
              Are you sure you want to permanently delete the review from{' '}
              <strong>{confirmDeleteReview.customer_name}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteReview(null)}
                className="px-4 py-2 rounded-full border border-gold/35 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Manual Review Modal */}
      {manualOpen && (
        <div
          className="fixed inset-0 z-[120] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setManualOpen(false)}
        >
          <div
            className="bg-ivory rounded-3xl max-w-lg w-full border border-gold/35 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-charcoal text-ivory px-6 py-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">Add WhatsApp / In-Person Review</h3>
              <button type="button" onClick={() => setManualOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateManual} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1">
                  Star Rating
                </label>
                <StarRating rating={mRating} size="lg" interactive onChange={setMRating} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1">
                  Outfit / Service *
                </label>
                <input
                  type="text"
                  required
                  value={mOutfit}
                  onChange={(e) => setMOutfit(e.target.value)}
                  placeholder="e.g. Bridal Blouse"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1">
                  Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={mComment}
                  onChange={(e) => setMComment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={mFeatured}
                  onChange={(e) => setMFeatured(e.target.checked)}
                  className="rounded border-gold text-maroon focus:ring-maroon"
                />
                Pin as Featured Review on homepage
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setManualOpen(false)}
                  className="px-4 py-2 rounded-full border border-gold/40 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingManual}
                  className="px-6 py-2.5 rounded-full bg-maroon text-ivory text-xs font-semibold inline-flex items-center gap-2"
                >
                  {savingManual && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save &amp; Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
