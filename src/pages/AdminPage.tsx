import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Star,
  Package,
  MessageSquare,
  Image as ImageIcon,
  Scissors,
  Ruler,
  LogOut,
  Lock,
  Loader2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import {
  BoutiqueSettings,
  CustomerMeasurement,
  LookbookItem,
  OrderItem,
  ReviewItem,
  ServiceItem,
} from '../types/boutique';
import { SEED_SETTINGS } from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchAllOrdersAdmin,
  fetchBoutiqueSettings,
  fetchLookbook,
  fetchMeasurementsAdmin,
  fetchReviews,
  fetchServices,
} from '../services/boutiqueApi';
import { computeReviewStats } from '../components/RatingSummaryBar';
import { ReviewsManagerTab } from '../components/admin/ReviewsManagerTab';
import { OrdersManagerTab } from '../components/admin/OrdersManagerTab';
import { LookbookManagerTab } from '../components/admin/LookbookManagerTab';
import { ServicesManagerTab } from '../components/admin/ServicesManagerTab';
import { MeasurementsAndSettingsTab } from '../components/admin/MeasurementsAndSettingsTab';
import { useToast } from '../components/Toast';

type AdminTab = 'reviews' | 'orders' | 'lookbook' | 'services' | 'measurements';

export const AdminPage: React.FC = () => {
  const { showToast } = useToast();

  // Auth State
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [demoAuthorized, setDemoAuthorized] = useState(false);

  // Login Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard Data
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [loadingData, setLoadingData] = useState(false);
  const [settings, setSettings] = useState<BoutiqueSettings>(SEED_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [lookbook, setLookbook] = useState<LookbookItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [measurements, setMeasurements] = useState<CustomerMeasurement[]>([]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [settingsRes, servicesRes, lookbookRes, reviewsRes, ordersRes, measRes] =
        await Promise.all([
          fetchBoutiqueSettings(),
          fetchServices(true),
          fetchLookbook(),
          fetchReviews(true),
          fetchAllOrdersAdmin(),
          fetchMeasurementsAdmin(),
        ]);
      setSettings(settingsRes);
      setServices(servicesRes);
      setLookbook(lookbookRes);
      setReviews(reviewsRes);
      setOrders(ordersRes);
      setMeasurements(measRes);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load admin dashboard data.',
        'error'
      );
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  const isAuthorized = isSupabaseConfigured ? Boolean(session) : demoAuthorized;

  useEffect(() => {
    if (isAuthorized) {
      void loadAdminData();
    }
  }, [isAuthorized, loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!supabase) {
      setAuthError(
        'Supabase environment variables are not configured yet. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env or use the Local Preview button below.'
      );
      return;
    }
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      showToast('Welcome back to Manoj Tailor Admin!', 'success');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setDemoAuthorized(false);
    showToast('Signed out from Admin Portal.', 'info');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-maroon" />
      </div>
    );
  }

  // Login Gate
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-ivory bg-subtle-pattern flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full bg-cream rounded-3xl border border-gold/40 shadow-boutique overflow-hidden">
          <div className="bg-charcoal text-ivory px-6 py-6 text-center border-b border-gold/25">
            <div className="w-12 h-12 rounded-full bg-maroon text-gold-light flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-2xl font-bold">Manoj Tailor Admin</h1>
            <p className="text-xs text-ivory/70 mt-1">
              Protected Boutique Operations &amp; Ratings Portal
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@manojtailor.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/75 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3 rounded-full bg-maroon hover:bg-maroon-dark text-ivory font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In with Supabase Auth
              </button>
            </form>

            {!isSupabaseConfigured && (
              <div className="pt-4 border-t border-gold/30 space-y-3">
                <div className="p-3 rounded-xl bg-ivory border border-gold/35 text-xs text-charcoal/80 leading-relaxed">
                  <strong>Supabase Setup Pending:</strong> No live{' '}
                  <code>VITE_SUPABASE_URL</code> detected in <code>.env</code>. You can preview the
                  full admin dashboard locally using browser storage below.
                </div>
                <button
                  type="button"
                  onClick={() => setDemoAuthorized(true)}
                  className="w-full py-2.5 rounded-full bg-charcoal hover:bg-charcoal/90 text-gold-light text-xs font-semibold transition-colors"
                >
                  Open Local Preview Admin (Demo Data)
                </button>
              </div>
            )}

            <div className="text-center pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-maroon hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Customer Boutique
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // KPI computations
  const pendingReviewCount = reviews.filter((r) => !r.is_approved).length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'Completed').length;
  const approvedReviews = reviews.filter((r) => r.is_approved);
  const { average: avgRating } = computeReviewStats(approvedReviews);

  const TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    {
      id: 'orders',
      label: 'Orders & Delivery',
      icon: <Package className="w-4 h-4" />,
      badge: activeOrdersCount,
    },
    {
      id: 'reviews',
      label: 'Reviews & Ratings',
      icon: <MessageSquare className="w-4 h-4" />,
      badge: pendingReviewCount > 0 ? pendingReviewCount : undefined,
    },
    {
      id: 'lookbook',
      label: 'Lookbook & Gallery',
      icon: <ImageIcon className="w-4 h-4" />,
    },
    {
      id: 'services',
      label: 'Services & Pricing',
      icon: <Scissors className="w-4 h-4" />,
    },
    {
      id: 'measurements',
      label: 'Measurements & Settings',
      icon: <Ruler className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-charcoal text-ivory border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-light hover:text-gold px-3 py-1.5 rounded-full bg-ivory/10"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </Link>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-bold leading-none">
                Manoj Tailor Admin
              </h1>
              <span className="text-[10px] uppercase tracking-widest text-gold/80">
                {isSupabaseConfigured ? 'Live Supabase Connected' : 'Local Demo Mode'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-xs font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Top Overview KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-cream rounded-2xl p-5 border border-gold/30 shadow-sm">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-charcoal/65 font-semibold">
              <span>Total Orders</span>
              <Package className="w-4 h-4 text-maroon" />
            </div>
            <p className="font-serif text-3xl font-bold text-charcoal mt-2">{orders.length}</p>
          </div>

          <div className="bg-cream rounded-2xl p-5 border border-gold/30 shadow-sm">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-charcoal/65 font-semibold">
              <span>Pending Reviews</span>
              <MessageSquare className="w-4 h-4 text-maroon" />
            </div>
            <p
              className={`font-serif text-3xl font-bold mt-2 ${
                pendingReviewCount > 0 ? 'text-maroon' : 'text-charcoal'
              }`}
            >
              {pendingReviewCount}
            </p>
          </div>

          <div className="bg-cream rounded-2xl p-5 border border-gold/30 shadow-sm">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-charcoal/65 font-semibold">
              <span>Active Stitching</span>
              <Clock className="w-4 h-4 text-maroon" />
            </div>
            <p className="font-serif text-3xl font-bold text-charcoal mt-2">
              {activeOrdersCount}
            </p>
          </div>

          <div className="bg-cream rounded-2xl p-5 border border-gold/30 shadow-sm">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-charcoal/65 font-semibold">
              <span>Overall Rating</span>
              <Star className="w-4 h-4 fill-gold text-gold" />
            </div>
            <p className="font-serif text-3xl font-bold text-charcoal mt-2">
              {approvedReviews.length > 0 ? `${avgRating.toFixed(1)} ★` : '—'}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-gold/25">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                  active
                    ? 'border-maroon text-maroon bg-cream/80'
                    : 'border-transparent text-charcoal/70 hover:text-charcoal hover:bg-cream/40'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? 'bg-maroon text-ivory' : 'bg-gold/30 text-charcoal'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {loadingData ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-maroon" />
          </div>
        ) : (
          <div>
            {activeTab === 'orders' && (
              <OrdersManagerTab
                orders={orders}
                settings={settings}
                onRefresh={loadAdminData}
              />
            )}
            {activeTab === 'reviews' && (
              <ReviewsManagerTab reviews={reviews} onRefresh={loadAdminData} />
            )}
            {activeTab === 'lookbook' && (
              <LookbookManagerTab items={lookbook} onRefresh={loadAdminData} />
            )}
            {activeTab === 'services' && (
              <ServicesManagerTab services={services} onRefresh={loadAdminData} />
            )}
            {activeTab === 'measurements' && (
              <MeasurementsAndSettingsTab
                measurements={measurements}
                settings={settings}
                onRefresh={loadAdminData}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
};
