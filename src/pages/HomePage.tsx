import React, { useCallback, useEffect, useState } from 'react';
import {
  BoutiqueSettings,
  LookbookItem,
  OrderItem,
  ReviewItem,
  ServiceItem,
} from '../types/boutique';
import { SEED_SETTINGS } from '../data/seedData';
import {
  fetchBoutiqueSettings,
  fetchLookbook,
  fetchReviews,
  fetchServices,
} from '../services/boutiqueApi';
import { Header } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { ServicesSection } from '../components/ServicesSection';
import { LookbookSection } from '../components/LookbookSection';
import { DeliveryLogisticsSection } from '../components/DeliveryLogisticsSection';
import { OrderTrackerSection } from '../components/OrderTrackerSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { HeritageAndContactSection } from '../components/HeritageAndContactSection';
import { Footer } from '../components/Footer';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { BookingModal, BookingPrefill } from '../components/BookingModal';

export const HomePage: React.FC = () => {
  const [settings, setSettings] = useState<BoutiqueSettings>(SEED_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [lookbook, setLookbook] = useState<LookbookItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [trackedCode, setTrackedCode] = useState<string>('');

  const loadPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsData, servicesData, lookbookData, reviewsData] = await Promise.all([
        fetchBoutiqueSettings(),
        fetchServices(false),
        fetchLookbook(),
        fetchReviews(false),
      ]);
      setSettings(settingsData);
      setServices(servicesData);
      setLookbook(lookbookData);
      setReviews(reviewsData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  const openBooking = (prefill: BookingPrefill | null = null) => {
    setBookingPrefill(prefill);
    setBookingOpen(true);
  };

  const handleGoToTracker = (orderCode: string) => {
    setTrackedCode(orderCode);
    const el = document.getElementById('track-order');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOrderCreated = (_order: OrderItem) => {
    // Booking confirmation modal displays the order code and tracker shortcut
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <Header onOpenBooking={() => openBooking(null)} />

      <main className="flex-1">
        <HeroSection
          reviews={reviews}
          settings={settings}
          onOpenBooking={() => openBooking(null)}
        />

        <ServicesSection
          services={services}
          loading={loading}
          onBookService={(service) =>
            openBooking({
              serviceId: service.id,
              customNote: `Interested in ${service.title}`,
            })
          }
        />

        <LookbookSection
          items={lookbook}
          loading={loading}
          onOrderSimilar={(item) =>
            openBooking({
              serviceId: services[0]?.id ?? null,
              customNote: `Similar to lookbook design: "${item.title}" (${item.category})`,
            })
          }
        />

        <DeliveryLogisticsSection
          settings={settings}
          onStartBookingWithDelivery={(prefill) =>
            openBooking({
              fulfillmentMode: prefill.fulfillmentMode,
              distanceKm: prefill.distanceKm,
              timeSlot: prefill.timeSlot,
            })
          }
        />

        <OrderTrackerSection settings={settings} initialOrderCode={trackedCode} />

        <ReviewsSection reviews={reviews} loading={loading} />

        <HeritageAndContactSection settings={settings} />
      </main>

      <Footer settings={settings} />

      <MobileStickyBar settings={settings} onOpenBooking={() => openBooking(null)} />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        services={services}
        settings={settings}
        prefill={bookingPrefill}
        onOrderCreated={handleOrderCreated}
        onGoToTracker={handleGoToTracker}
      />
    </div>
  );
};
