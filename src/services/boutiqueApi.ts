import {
  SEED_LOOKBOOK,
  SEED_MEASUREMENTS,
  SEED_ORDERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
} from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  BoutiqueSettings,
  CreateOrderInput,
  CustomerMeasurement,
  LookbookItem,
  OrderItem,
  ReviewItem,
  ServiceItem,
  TrackedOrder,
} from '../types/boutique';

const STORAGE_KEYS = {
  services: 'mt_demo_services_v1',
  lookbook: 'mt_demo_lookbook_v1',
  reviews: 'mt_demo_reviews_v1',
  orders: 'mt_demo_orders_v1',
  measurements: 'mt_demo_measurements_v1',
  settings: 'mt_demo_settings_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function extractStoragePathFromPublicUrl(url: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx !== -1) {
    return decodeURIComponent(url.slice(idx + marker.length));
  }
  return null;
}

// ============================================================================
// PUBLIC DATA FETCHERS
// ============================================================================

export async function fetchBoutiqueSettings(): Promise<BoutiqueSettings> {
  if (!supabase) {
    return readLocal(STORAGE_KEYS.settings, SEED_SETTINGS);
  }
  const { data, error } = await supabase
    .from('boutique_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error || !data) {
    return SEED_SETTINGS;
  }
  return data as BoutiqueSettings;
}

export async function fetchServices(includeInactive = false): Promise<ServiceItem[]> {
  if (!supabase) {
    const list = readLocal<ServiceItem[]>(STORAGE_KEYS.services, SEED_SERVICES);
    return includeInactive ? list : list.filter((s) => s.is_active);
  }
  let query = supabase.from('services').select('*').order('created_at', { ascending: true });
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as ServiceItem[];
}

export async function fetchLookbook(): Promise<LookbookItem[]> {
  if (!supabase) {
    return readLocal<LookbookItem[]>(STORAGE_KEYS.lookbook, SEED_LOOKBOOK);
  }
  const { data, error } = await supabase
    .from('lookbook')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as LookbookItem[];
}

export async function fetchReviews(includeUnapproved = false): Promise<ReviewItem[]> {
  if (!supabase) {
    const list = readLocal<ReviewItem[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    const filtered = includeUnapproved ? list : list.filter((r) => r.is_approved);
    return [...filtered].sort((a, b) => {
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }
  let query = supabase
    .from('reviews')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (!includeUnapproved) {
    query = query.eq('is_approved', true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as ReviewItem[];
}

// ============================================================================
// PUBLIC MUTATIONS (REVIEWS, REFERENCE UPLOAD, BOOKING, ORDER TRACKING)
// ============================================================================

export async function submitPublicReview(input: {
  customer_name: string;
  outfit_type: string;
  rating: number;
  comment: string;
}): Promise<ReviewItem> {
  if (!supabase) {
    const existing = readLocal<ReviewItem[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    const created: ReviewItem = {
      id: generateUuid(),
      customer_name: input.customer_name.trim(),
      outfit_type: input.outfit_type.trim(),
      rating: input.rating,
      comment: input.comment.trim(),
      is_approved: false,
      is_featured: false,
      created_at: new Date().toISOString(),
    };
    writeLocal(STORAGE_KEYS.reviews, [created, ...existing]);
    return created;
  }

  const { error } = await supabase.from('reviews').insert({
    customer_name: input.customer_name.trim(),
    outfit_type: input.outfit_type.trim(),
    rating: input.rating,
    comment: input.comment.trim(),
    is_approved: false,
    is_featured: false,
  });
  if (error) throw new Error(error.message);

  return {
    id: generateUuid(),
    customer_name: input.customer_name.trim(),
    outfit_type: input.outfit_type.trim(),
    rating: input.rating,
    comment: input.comment.trim(),
    is_approved: false,
    is_featured: false,
    created_at: new Date().toISOString(),
  };
}

export async function uploadReferencePhoto(file: File): Promise<string> {
  if (!supabase) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read reference image.'));
      reader.readAsDataURL(file);
    });
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `bookings/${safeName}`;

  const { error } = await supabase.storage
    .from('reference-uploads')
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (error) throw new Error(`Reference upload failed: ${error.message}`);
  // Return storage path so Admin can resolve signed URLs securely
  return filePath;
}

export async function resolveReferenceImageUrl(storedPathOrUrl: string): Promise<string> {
  if (!storedPathOrUrl) return '';
  if (
    storedPathOrUrl.startsWith('http://') ||
    storedPathOrUrl.startsWith('https://') ||
    storedPathOrUrl.startsWith('data:') ||
    storedPathOrUrl.startsWith('/')
  ) {
    return storedPathOrUrl;
  }
  if (!supabase) return storedPathOrUrl;

  const { data, error } = await supabase.storage
    .from('reference-uploads')
    .createSignedUrl(storedPathOrUrl, 3600);
  if (error || !data?.signedUrl) return '';
  return data.signedUrl;
}

export async function createBookingOrder(input: CreateOrderInput): Promise<OrderItem> {
  if (!supabase) {
    const existing = readLocal<OrderItem[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const services = readLocal<ServiceItem[]>(STORAGE_KEYS.services, SEED_SERVICES);
    const matchedService = services.find((s) => s.id === input.service_id);
    const maxCodeNum = existing.reduce((max, o) => {
      const n = parseInt(o.order_code.replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 1004);

    const created: OrderItem = {
      id: generateUuid(),
      order_code: `MT-${maxCodeNum + 1}`,
      customer_name: input.customer_name.trim(),
      phone: input.phone.trim(),
      service_id: input.service_id,
      service_title: matchedService?.title,
      custom_service_note: input.custom_service_note.trim(),
      fulfillment_mode: input.fulfillment_mode,
      preferred_date: input.preferred_date,
      time_slot: input.time_slot,
      address: input.address.trim(),
      distance_km: input.distance_km,
      delivery_partner: input.delivery_partner,
      estimated_delivery_charge: input.estimated_delivery_charge,
      reference_image_url: input.reference_image_url,
      status: 'Order Placed',
      created_at: new Date().toISOString(),
    };
    writeLocal(STORAGE_KEYS.orders, [created, ...existing]);
    return created;
  }

  const { data, error } = await supabase.rpc('create_customer_order', {
    p_customer_name: input.customer_name.trim(),
    p_phone: input.phone.trim(),
    p_service_id: input.service_id,
    p_custom_service_note: input.custom_service_note.trim(),
    p_fulfillment_mode: input.fulfillment_mode,
    p_preferred_date: input.preferred_date,
    p_time_slot: input.time_slot,
    p_address: input.address.trim(),
    p_distance_km: input.distance_km,
    p_delivery_partner: input.delivery_partner,
    p_estimated_delivery_charge: input.estimated_delivery_charge,
    p_reference_image_url: input.reference_image_url,
  });

  if (error) throw new Error(error.message);
  return data as OrderItem;
}

export async function trackOrdersByQuery(query: string): Promise<TrackedOrder[]> {
  const clean = query.trim();
  if (!clean) return [];

  if (!supabase) {
    const orders = readLocal<OrderItem[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const digits = clean.replace(/\D/g, '');
    const matched = orders.filter((o) => {
      if (o.order_code.toUpperCase() === clean.toUpperCase()) return true;
      if (digits.length >= 10) {
        const orderDigits = o.phone.replace(/\D/g, '');
        return orderDigits.slice(-10) === digits.slice(-10);
      }
      return false;
    });

    return matched.map((o) => ({
      id: o.id,
      order_code: o.order_code,
      customer_name: o.customer_name,
      phone_masked: o.phone.length >= 4 ? `******${o.phone.slice(-4)}` : o.phone,
      service_id: o.service_id,
      service_title: o.service_title ?? null,
      custom_service_note: o.custom_service_note,
      fulfillment_mode: o.fulfillment_mode,
      preferred_date: o.preferred_date,
      time_slot: o.time_slot,
      distance_km: o.distance_km,
      delivery_partner: o.delivery_partner,
      estimated_delivery_charge: o.estimated_delivery_charge,
      status: o.status,
      created_at: o.created_at,
    }));
  }

  const { data, error } = await supabase.rpc('track_customer_order', { p_query: clean });
  if (error) throw new Error(error.message);
  return (data ?? []) as TrackedOrder[];
}

// ============================================================================
// ADMIN ACTIONS (PROTECTED BY SUPABASE AUTH WHEN CONFIGURED)
// ============================================================================

export async function updateReviewAdmin(
  id: string,
  patch: Partial<Pick<ReviewItem, 'is_approved' | 'is_featured'>>
): Promise<ReviewItem> {
  if (!supabase) {
    const list = readLocal<ReviewItem[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    const updated = list.map((r) => (r.id === id ? { ...r, ...patch } : r));
    writeLocal(STORAGE_KEYS.reviews, updated);
    const found = updated.find((r) => r.id === id);
    if (!found) throw new Error('Review not found');
    return found;
  }
  const { data, error } = await supabase
    .from('reviews')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ReviewItem;
}

export async function createManualReviewAdmin(input: {
  customer_name: string;
  outfit_type: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  is_featured: boolean;
}): Promise<ReviewItem> {
  if (!supabase) {
    const list = readLocal<ReviewItem[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    const created: ReviewItem = {
      id: generateUuid(),
      ...input,
      created_at: new Date().toISOString(),
    };
    writeLocal(STORAGE_KEYS.reviews, [created, ...list]);
    return created;
  }
  const { data, error } = await supabase
    .from('reviews')
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ReviewItem;
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  if (!supabase) {
    const list = readLocal<ReviewItem[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
    writeLocal(
      STORAGE_KEYS.reviews,
      list.filter((r) => r.id !== id)
    );
    return;
  }
  const { error } = await supabase.from('reviews').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAllOrdersAdmin(): Promise<OrderItem[]> {
  if (!supabase) {
    return readLocal<OrderItem[]>(STORAGE_KEYS.orders, SEED_ORDERS);
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*, services(title)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Array<OrderItem & { services?: { title: string } | null }>).map(
    (row) => ({
      ...row,
      service_title: row.services?.title ?? row.service_title,
    })
  );
}

export async function updateOrderAdmin(
  id: string,
  patch: Partial<Pick<OrderItem, 'status' | 'delivery_partner' | 'estimated_delivery_charge'>>
): Promise<OrderItem> {
  if (!supabase) {
    const list = readLocal<OrderItem[]>(STORAGE_KEYS.orders, SEED_ORDERS);
    const updated = list.map((o) => (o.id === id ? { ...o, ...patch } : o));
    writeLocal(STORAGE_KEYS.orders, updated);
    const found = updated.find((o) => o.id === id);
    if (!found) throw new Error('Order not found');
    return found;
  }
  const { data, error } = await supabase
    .from('orders')
    .update(patch)
    .eq('id', id)
    .select('*, services(title)')
    .single();
  if (error) throw new Error(error.message);
  const row = data as OrderItem & { services?: { title: string } | null };
  return { ...row, service_title: row.services?.title ?? undefined };
}

export async function uploadLookbookItemAdmin(input: {
  title: string;
  category: LookbookItem['category'];
  description: string;
  file?: File | null;
  imageUrl?: string;
}): Promise<LookbookItem> {
  let finalImageUrl = input.imageUrl?.trim() || '';

  if (input.file) {
    if (!supabase) {
      finalImageUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(input.file!);
      });
    } else {
      const ext = input.file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `designs/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('lookbook-images')
        .upload(path, input.file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw new Error(uploadError.message);
      const { data: pub } = supabase.storage.from('lookbook-images').getPublicUrl(path);
      finalImageUrl = pub.publicUrl;
    }
  }

  if (!finalImageUrl) {
    throw new Error('Please choose a photo or provide an image URL.');
  }

  if (!supabase) {
    const list = readLocal<LookbookItem[]>(STORAGE_KEYS.lookbook, SEED_LOOKBOOK);
    const created: LookbookItem = {
      id: generateUuid(),
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      image_url: finalImageUrl,
      created_at: new Date().toISOString(),
    };
    writeLocal(STORAGE_KEYS.lookbook, [created, ...list]);
    return created;
  }

  const { data, error } = await supabase
    .from('lookbook')
    .insert({
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      image_url: finalImageUrl,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as LookbookItem;
}

export async function deleteLookbookItemAdmin(item: LookbookItem): Promise<void> {
  if (!supabase) {
    const list = readLocal<LookbookItem[]>(STORAGE_KEYS.lookbook, SEED_LOOKBOOK);
    writeLocal(
      STORAGE_KEYS.lookbook,
      list.filter((l) => l.id !== item.id)
    );
    return;
  }

  const storagePath = extractStoragePathFromPublicUrl(item.image_url, 'lookbook-images');
  if (storagePath) {
    await supabase.storage.from('lookbook-images').remove([storagePath]);
  }
  const { error } = await supabase.from('lookbook').delete().eq('id', item.id);
  if (error) throw new Error(error.message);
}

export async function saveServiceAdmin(
  input: Omit<ServiceItem, 'id' | 'created_at'> & { id?: string }
): Promise<ServiceItem> {
  if (!supabase) {
    const list = readLocal<ServiceItem[]>(STORAGE_KEYS.services, SEED_SERVICES);
    if (input.id) {
      const updated = list.map((s) => (s.id === input.id ? { ...s, ...input } : s));
      writeLocal(STORAGE_KEYS.services, updated);
      const found = updated.find((s) => s.id === input.id);
      if (!found) throw new Error('Service not found');
      return found;
    }
    const created: ServiceItem = {
      ...input,
      id: generateUuid(),
      created_at: new Date().toISOString(),
    };
    writeLocal(STORAGE_KEYS.services, [...list, created]);
    return created;
  }

  if (input.id) {
    const { id, ...rest } = input;
    const { data, error } = await supabase
      .from('services')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ServiceItem;
  }

  const { data, error } = await supabase.from('services').insert(input).select().single();
  if (error) throw new Error(error.message);
  return data as ServiceItem;
}

export async function fetchMeasurementsAdmin(): Promise<CustomerMeasurement[]> {
  if (!supabase) {
    return readLocal<CustomerMeasurement[]>(STORAGE_KEYS.measurements, SEED_MEASUREMENTS);
  }
  const { data, error } = await supabase
    .from('customer_measurements')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as CustomerMeasurement[];
}

export async function upsertMeasurementAdmin(
  input: Omit<CustomerMeasurement, 'id' | 'updated_at'> & { id?: string }
): Promise<CustomerMeasurement> {
  if (!supabase) {
    const list = readLocal<CustomerMeasurement[]>(STORAGE_KEYS.measurements, SEED_MEASUREMENTS);
    const normalizedPhone = input.phone.trim();
    const existingIdx = list.findIndex(
      (m) => m.id === input.id || m.phone.replace(/\D/g, '') === normalizedPhone.replace(/\D/g, '')
    );
    const record: CustomerMeasurement = {
      id: existingIdx >= 0 ? list[existingIdx].id : generateUuid(),
      customer_name: input.customer_name.trim(),
      phone: normalizedPhone,
      bust: input.bust.trim(),
      waist: input.waist.trim(),
      hip: input.hip.trim(),
      shoulder: input.shoulder.trim(),
      sleeve_length: input.sleeve_length.trim(),
      blouse_length: input.blouse_length.trim(),
      notes: input.notes.trim(),
      updated_at: new Date().toISOString(),
    };
    if (existingIdx >= 0) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }
    writeLocal(STORAGE_KEYS.measurements, list);
    return record;
  }

  const payload = {
    customer_name: input.customer_name.trim(),
    phone: input.phone.trim(),
    bust: input.bust.trim(),
    waist: input.waist.trim(),
    hip: input.hip.trim(),
    shoulder: input.shoulder.trim(),
    sleeve_length: input.sleeve_length.trim(),
    blouse_length: input.blouse_length.trim(),
    notes: input.notes.trim(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('customer_measurements')
    .upsert(payload, { onConflict: 'phone' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as CustomerMeasurement;
}

export async function updateBoutiqueSettingsAdmin(
  settings: BoutiqueSettings
): Promise<BoutiqueSettings> {
  if (!supabase) {
    writeLocal(STORAGE_KEYS.settings, settings);
    return settings;
  }
  const { data, error } = await supabase
    .from('boutique_settings')
    .upsert({ ...settings, id: 1 }, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as BoutiqueSettings;
}

export { isSupabaseConfigured };
