export type ServiceCategory =
  | 'Blouses'
  | 'Salwar Suits & Anarkalis'
  | 'Lehengas'
  | 'Alterations & Pico/Fall';

export type LookbookCategory =
  | 'Back Neck Designs'
  | 'Sleeve Patterns'
  | 'Bridal Blouses'
  | 'Festive Suits';

export type FulfillmentMode =
  | 'Boutique Visit'
  | 'Home Pickup & Delivery 10AM-11PM';

export type DeliveryPartner = 'Local Staff' | 'Wefast' | 'Porter' | 'None';

export type OrderStatus =
  | 'Order Placed'
  | 'Measurement/Fabric Picked Up'
  | 'Cutting & Stitching'
  | 'Ready for Trial'
  | 'Out for Delivery via Wefast/Porter'
  | 'Completed';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  starting_price: number;
  turnaround_days: number;
  description: string;
  image_url: string;
  is_active: boolean;
  created_at: string;
}

export interface LookbookItem {
  id: string;
  title: string;
  category: LookbookCategory;
  description: string;
  image_url: string;
  created_at: string;
}

export interface ReviewItem {
  id: string;
  customer_name: string;
  outfit_type: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_code: string;
  customer_name: string;
  phone: string;
  service_id: string | null;
  service_title?: string;
  custom_service_note: string;
  fulfillment_mode: FulfillmentMode;
  preferred_date: string;
  time_slot: string;
  address: string;
  distance_km: number | null;
  delivery_partner: DeliveryPartner;
  estimated_delivery_charge: number;
  reference_image_url: string;
  status: OrderStatus;
  created_at: string;
}

export interface TrackedOrder {
  id: string;
  order_code: string;
  customer_name: string;
  phone_masked: string;
  service_id: string | null;
  service_title: string | null;
  custom_service_note: string;
  fulfillment_mode: FulfillmentMode;
  preferred_date: string;
  time_slot: string;
  distance_km: number | null;
  delivery_partner: DeliveryPartner;
  estimated_delivery_charge: number;
  status: OrderStatus;
  created_at: string;
}

export interface CustomerMeasurement {
  id: string;
  customer_name: string;
  phone: string;
  bust: string;
  waist: string;
  hip: string;
  shoulder: string;
  sleeve_length: string;
  blouse_length: string;
  notes: string;
  updated_at: string;
}

export interface BoutiqueSettings {
  id: number;
  delivery_start_time: string;
  delivery_end_time: string;
  free_delivery_radius_km: number;
  delivery_partners_text: string;
  whatsapp_number: string;
  shop_address: string;
}

export interface CreateOrderInput {
  customer_name: string;
  phone: string;
  service_id: string | null;
  custom_service_note: string;
  fulfillment_mode: FulfillmentMode;
  preferred_date: string;
  time_slot: string;
  address: string;
  distance_km: number | null;
  delivery_partner: DeliveryPartner;
  estimated_delivery_charge: number;
  reference_image_url: string;
}
