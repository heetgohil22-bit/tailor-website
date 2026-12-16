import React, { useState } from 'react';
import { Plus, Edit3, Eye, EyeOff, X, Loader2 } from 'lucide-react';
import { ServiceCategory, ServiceItem } from '../../types/boutique';
import { saveServiceAdmin } from '../../services/boutiqueApi';
import { formatINR } from '../../utils/delivery';
import { useToast } from '../Toast';

interface ServicesManagerTabProps {
  services: ServiceItem[];
  onRefresh: () => Promise<void>;
}

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Blouses',
  'Salwar Suits & Anarkalis',
  'Lehengas',
  'Alterations & Pico/Fall',
];

export const ServicesManagerTab: React.FC<ServicesManagerTabProps> = ({
  services,
  onRefresh,
}) => {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('Blouses');
  const [startingPrice, setStartingPrice] = useState('850');
  const [turnaroundDays, setTurnaroundDays] = useState('4');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/back-neck-design.jpg');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(undefined);
    setTitle('');
    setCategory('Blouses');
    setStartingPrice('900');
    setTurnaroundDays('4');
    setDescription('');
    setImageUrl('/images/back-neck-design.jpg');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (service: ServiceItem) => {
    setEditingId(service.id);
    setTitle(service.title);
    setCategory(service.category);
    setStartingPrice(String(service.starting_price));
    setTurnaroundDays(String(service.turnaround_days));
    setDescription(service.description);
    setImageUrl(service.image_url);
    setIsActive(service.is_active);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a service title.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveServiceAdmin({
        id: editingId,
        title: title.trim(),
        category,
        starting_price: Math.max(0, Number(startingPrice) || 0),
        turnaround_days: Math.max(1, Number(turnaroundDays) || 1),
        description: description.trim(),
        image_url: imageUrl.trim() || '/images/salwar-suit.jpg',
        is_active: isActive,
      });
      setModalOpen(false);
      await onRefresh();
      showToast(editingId ? 'Service updated!' : 'New service added!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service: ServiceItem) => {
    try {
      await saveServiceAdmin({
        id: service.id,
        title: service.title,
        category: service.category,
        starting_price: service.starting_price,
        turnaround_days: service.turnaround_days,
        description: service.description,
        image_url: service.image_url,
        is_active: !service.is_active,
      });
      await onRefresh();
      showToast(
        service.is_active ? 'Service hidden from storefront.' : 'Service activated!',
        'info'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to toggle service.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Services &amp; Pricing Manager
          </h2>
          <p className="text-sm text-charcoal/70">
            Add new stitching services, update ₹ pricing, turnaround days, or toggle visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((srv) => (
          <div
            key={srv.id}
            className={`bg-ivory rounded-2xl p-5 border shadow-sm flex gap-4 items-start ${
              srv.is_active ? 'border-gold/30' : 'border-charcoal/15 opacity-65'
            }`}
          >
            <img
              src={srv.image_url || '/images/salwar-suit.jpg'}
              alt={srv.title}
              className="w-20 h-24 rounded-xl object-cover border border-gold/25 shrink-0"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-maroon">
                  {srv.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    srv.is_active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-charcoal/10 text-charcoal/60'
                  }`}
                >
                  {srv.is_active ? 'Active' : 'Hidden'}
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold text-charcoal leading-snug">
                {srv.title}
              </h3>
              <p className="text-xs text-charcoal/70 line-clamp-2">{srv.description}</p>
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-maroon">
                  {formatINR(srv.starting_price)} •{' '}
                  <span className="font-normal text-charcoal/70">
                    {srv.turnaround_days} days
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(srv)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cream border border-gold/35 text-xs font-semibold hover:border-maroon"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(srv)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cream border border-gold/35 text-xs font-semibold hover:border-maroon"
                  >
                    {srv.is_active ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Show
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Service Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[120] bg-charcoal/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-ivory rounded-3xl max-w-lg w-full border border-gold/35 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-charcoal text-ivory px-6 py-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">
                {editingId ? 'Edit Tailoring Service' : 'Add Tailoring Service'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                    className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-xs font-medium"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                    Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={turnaroundDays}
                    onChange={(e) => setTurnaroundDays(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                  Image URL
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Visible on public storefront
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-gold/40 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-maroon text-ivory text-xs font-semibold inline-flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
