import React, { useMemo, useState } from 'react';
import {
  Eye,
  MessageCircle,
  Truck,
  X,
  Search,
  MapPin,
  Clock,
  Save,
} from 'lucide-react';
import {
  BoutiqueSettings,
  DeliveryPartner,
  OrderItem,
  OrderStatus,
} from '../../types/boutique';
import {
  ORDER_STATUS_STEPS,
  formatINR,
  formatWhatsAppUrl,
} from '../../utils/delivery';
import { resolveReferenceImageUrl, updateOrderAdmin } from '../../services/boutiqueApi';
import { useToast } from '../Toast';

interface OrdersManagerTabProps {
  orders: OrderItem[];
  settings: BoutiqueSettings;
  onRefresh: () => Promise<void>;
}

const PARTNERS: DeliveryPartner[] = ['Local Staff', 'Wefast', 'Porter', 'None'];

export const OrdersManagerTab: React.FC<OrdersManagerTabProps> = ({
  orders,
  settings,
  onRefresh,
}) => {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [draftEdits, setDraftEdits] = useState<
    Record<string, { partner: DeliveryPartner; charge: string }>
  >({});

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = async (order: OrderItem, newStatus: OrderStatus) => {
    setBusyId(order.id);
    try {
      await updateOrderAdmin(order.id, { status: newStatus });
      await onRefresh();
      showToast(`Order ${order.order_code} updated to "${newStatus}"`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveLogistics = async (order: OrderItem) => {
    const draft = draftEdits[order.id];
    const partner = draft ? draft.partner : order.delivery_partner;
    const charge = draft ? Math.max(0, Number(draft.charge) || 0) : order.estimated_delivery_charge;

    setBusyId(order.id);
    try {
      await updateOrderAdmin(order.id, {
        delivery_partner: partner,
        estimated_delivery_charge: charge,
      });
      await onRefresh();
      showToast(`Delivery details saved for ${order.order_code}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save delivery details.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleInspectPhoto = async (rawPath: string) => {
    try {
      const resolved = await resolveReferenceImageUrl(rawPath);
      if (!resolved) {
        showToast('Reference image could not be loaded.', 'error');
        return;
      }
      setPreviewImageUrl(resolved);
    } catch {
      showToast('Failed to load reference image.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-charcoal">
          Orders &amp; Delivery Manager
        </h2>
        <p className="text-sm text-charcoal/70">
          Update stitching progress, set Wefast/Porter charges, inspect reference photos, and
          notify customers on WhatsApp.
        </p>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order Code (MT-1001), customer name, or phone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/70 border border-gold/35 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
          className="px-4 py-2.5 rounded-xl bg-cream/70 border border-gold/35 text-sm font-medium"
        >
          <option value="All">All Statuses ({orders.length})</option>
          {ORDER_STATUS_STEPS.map((st) => (
            <option key={st} value={st}>
              {st} ({orders.filter((o) => o.status === st).length})
            </option>
          ))}
        </select>
      </div>

      {/* Orders Cards */}
      {filteredOrders.length === 0 ? (
        <div className="bg-cream/60 rounded-2xl p-10 text-center border border-gold/25">
          <p className="text-charcoal/75">No orders match your filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const draft = draftEdits[order.id] ?? {
              partner: order.delivery_partner,
              charge: String(order.estimated_delivery_charge),
            };

            const waMessage = `Namaste ${order.customer_name}! Update from Manoj Tailor for Order ${order.order_code}: Status is now "${order.status}".${
              order.delivery_partner !== 'None'
                ? ` Delivery Partner: ${order.delivery_partner}${
                    order.estimated_delivery_charge > 0
                      ? ` (Delivery charge: ${formatINR(order.estimated_delivery_charge)})`
                      : ' (Free local delivery)'
                  }.`
                : ''
            } Scheduled slot: ${order.preferred_date} (${order.time_slot}).`;

            const waUrl = formatWhatsAppUrl(order.phone || settings.whatsapp_number, waMessage);

            return (
              <div
                key={order.id}
                className="bg-ivory rounded-2xl p-5 sm:p-6 border border-gold/30 shadow-sm space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-serif text-xl font-bold text-charcoal">
                        {order.order_code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-maroon text-ivory text-xs font-semibold">
                        {order.status}
                      </span>
                      <span className="text-xs text-charcoal/60">
                        {order.fulfillment_mode}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-charcoal">
                      {order.customer_name} • <span className="text-maroon">{order.phone}</span>
                    </p>
                    <p className="text-xs text-charcoal/75">
                      <strong>Service:</strong> {order.service_title || 'Custom Tailoring'}
                      {order.custom_service_note && ` — ${order.custom_service_note}`}
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs text-charcoal/70 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gold-dark" />
                        {order.preferred_date} • {order.time_slot}
                      </span>
                      {order.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-maroon" />
                          {order.address}
                          {order.distance_km !== null ? ` (${order.distance_km} km)` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Quick Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {order.reference_image_url && (
                      <button
                        type="button"
                        onClick={() => void handleInspectPhoto(order.reference_image_url)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cream border border-gold/40 text-xs font-semibold text-charcoal hover:border-maroon"
                      >
                        <Eye className="w-3.5 h-3.5 text-maroon" />
                        Inspect Reference Photo
                      </button>
                    )}

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Notify on WhatsApp
                    </a>
                  </div>
                </div>

                {/* Bottom Bar: Status Dropdown + Delivery Partner & Charge */}
                <div className="pt-4 border-t border-gold/20 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal/65 mb-1">
                      Order Status (Updates Public Tracker)
                    </label>
                    <select
                      value={order.status}
                      disabled={busyId === order.id}
                      onChange={(e) =>
                        void handleStatusChange(order, e.target.value as OrderStatus)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-cream/70 border border-gold/35 text-xs sm:text-sm font-semibold text-charcoal"
                    >
                      {ORDER_STATUS_STEPS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal/65 mb-1">
                      <Truck className="w-3 h-3 inline mr-1" />
                      Delivery Partner
                    </label>
                    <select
                      value={draft.partner}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [order.id]: {
                            ...draft,
                            partner: e.target.value as DeliveryPartner,
                          },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-cream/70 border border-gold/35 text-xs sm:text-sm font-medium"
                    >
                      {PARTNERS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal/65 mb-1">
                      Extra Fee (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={draft.charge}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, charge: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-cream/70 border border-gold/35 text-xs sm:text-sm font-medium"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => void handleSaveLogistics(order)}
                      className="w-full py-2 px-3 rounded-xl bg-charcoal hover:bg-maroon text-ivory text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save Delivery
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full-Size Reference Photo Lightbox */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-[120] bg-charcoal/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImageUrl(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-ivory rounded-2xl overflow-hidden border border-gold/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-charcoal text-ivory flex items-center justify-between">
              <span className="text-sm font-semibold">Customer Reference Design Photo</span>
              <button
                type="button"
                onClick={() => setPreviewImageUrl(null)}
                className="p-1 rounded-full hover:bg-ivory/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-cream flex items-center justify-center max-h-[80vh]">
              <img
                src={previewImageUrl}
                alt="Customer reference design"
                className="max-h-[72vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
