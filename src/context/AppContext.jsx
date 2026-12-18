import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_VEHICLES } from '../data/vehicles';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

const AppContext = createContext();

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [vehicles, setVehicles] = useState(() => readStorage('elite-vehicles', INITIAL_VEHICLES));
  const [user, setUser] = useState(() => readStorage('elite-demo-user', null));
  const [isAdmin, setIsAdmin] = useState(false);
  const [favorites, setFavorites] = useState(() => readStorage('elite-favorites', ['veh-1']));
  const [likedIds, setLikedIds] = useState(() => readStorage('elite-likes', []));
  const [compareIds, setCompareIds] = useState(() => readStorage('elite-compare', ['veh-1', 'veh-2']));
  const [recentlyViewed, setRecentlyViewed] = useState(() => readStorage('elite-recent', ['veh-1']));
  const [bookings, setBookings] = useState(() => readStorage('elite-bookings', []));
  const [reviews, setReviews] = useState(() =>
    readStorage('elite-reviews', {
      'veh-1': [
        {
          id: 'rev-seed-1',
          userId: 'seed',
          authorName: 'Daniel Mercer',
          rating: 5,
          comment: 'Unmatched steering feedback and immaculate delivery condition.',
          createdAt: '2026-12-01T10:00:00Z',
        },
      ],
    })
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage('elite-notifications', [
      {
        id: 'notif-1',
        type: 'announcement',
        title: 'New Flagship Arrival',
        message: 'Rolls-Royce Spectre Black Badge is now available for VIP rental.',
        isRead: false,
        createdAt: '2026-12-16T08:00:00Z',
      },
      {
        id: 'notif-2',
        type: 'price_drop',
        title: 'Price Alert on Saved Car',
        message: 'Exclusive financing terms unlocked for Porsche 911 GT3 RS.',
        isRead: false,
        createdAt: '2026-12-17T12:00:00Z',
      },
    ])
  );
  const [toast, setToast] = useState(null);

  const notifyToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => { localStorage.setItem('elite-vehicles', JSON.stringify(vehicles)); }, [vehicles]);
  useEffect(() => { localStorage.setItem('elite-favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('elite-likes', JSON.stringify(likedIds)); }, [likedIds]);
  useEffect(() => { localStorage.setItem('elite-compare', JSON.stringify(compareIds)); }, [compareIds]);
  useEffect(() => { localStorage.setItem('elite-recent', JSON.stringify(recentlyViewed)); }, [recentlyViewed]);
  useEffect(() => { localStorage.setItem('elite-bookings', JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => { localStorage.setItem('elite-reviews', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { localStorage.setItem('elite-notifications', JSON.stringify(notifications)); }, [notifications]);

  // Supabase auth & data hydration when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) hydrateFromSupabase(session.user);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) hydrateFromSupabase(session.user);
      else {
        setUser(null);
        setIsAdmin(false);
      }
    });

    return () => sub?.subscription?.unsubscribe();
  }, []);

  async function hydrateFromSupabase(authUser) {
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
    const { data: adminRow } = await supabase.from('admin_roles').select('role').eq('user_id', authUser.id).maybeSingle();
    setIsAdmin(Boolean(adminRow));
    setUser({
      id: authUser.id,
      email: authUser.email,
      fullName: profile?.full_name || authUser.email?.split('@')[0],
      phone: profile?.phone || '',
      city: profile?.city || '',
      mode: 'supabase',
    });

    const [{ data: dbVehicles }, { data: dbFavs }, { data: dbLikes }, { data: dbBookings }, { data: dbNotifs }] =
      await Promise.all([
        supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
        supabase.from('favorites').select('vehicle_id').eq('user_id', authUser.id),
        supabase.from('likes').select('vehicle_id').eq('user_id', authUser.id),
        supabase.from('rental_bookings').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }),
        supabase.from('notifications').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }),
      ]);

    if (dbVehicles?.length) {
      setVehicles(
        dbVehicles.map((v) => ({
          ...v,
          rentalDailyPrice: v.rental_daily_price,
          rentalAvailable: v.rental_available,
          fuelType: v.fuel_type,
          topSpeed: v.top_speed,
          exteriorColor: v.exterior_color,
          interiorColor: v.interior_color,
          exclusiveOffer: v.exclusive_offer,
          likesCount: v.likes_count,
          sellerName: v.seller_name,
          sellerPhone: v.seller_phone,
        }))
      );
    }
    if (dbFavs) setFavorites(dbFavs.map((r) => r.vehicle_id));
    if (dbLikes) setLikedIds(dbLikes.map((r) => r.vehicle_id));
    if (dbBookings) setBookings(dbBookings);
    if (dbNotifs) setNotifications(dbNotifs);
  }

  function pushNotification(type, title, message) {
    const item = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [item, ...prev]);
    if (isSupabaseConfigured && supabase && user?.mode === 'supabase') {
      supabase.from('notifications').insert({ user_id: user.id, type, title, message }).then(() => {});
    }
  }

  async function signUp({ email, password, fullName }) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw error;
      notifyToast('Account created. Check email confirmation if enabled.');
      return;
    }
    const demoUser = {
      id: `demo-${Date.now()}`,
      email,
      fullName: fullName || email.split('@')[0],
      phone: '',
      city: 'Dubai',
      mode: 'demo',
    };
    setUser(demoUser);
    localStorage.setItem('elite-demo-user', JSON.stringify(demoUser));
    notifyToast('Demo account created (LocalStorage mode).');
  }

  async function signIn({ email, password }) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      notifyToast('Signed in successfully.');
      return;
    }
    const demoUser = {
      id: 'demo-user',
      email,
      fullName: email.split('@')[0],
      phone: '+971 50 000 0000',
      city: 'Dubai',
      mode: 'demo',
    };
    setUser(demoUser);
    setIsAdmin(email.toLowerCase().includes('admin'));
    localStorage.setItem('elite-demo-user', JSON.stringify(demoUser));
    notifyToast('Signed in (LocalStorage Demo Mode).');
  }

  async function signOut() {
    if (isSupabaseConfigured && supabase) await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('elite-demo-user');
    notifyToast('Signed out.');
  }

  function updateProfile(patch) {
    setUser((prev) => {
      const next = { ...(prev || {}), ...patch };
      localStorage.setItem('elite-demo-user', JSON.stringify(next));
      return next;
    });
    if (isSupabaseConfigured && supabase && user?.mode === 'supabase') {
      supabase.from('profiles').update({ full_name: patch.fullName, phone: patch.phone, city: patch.city }).eq('id', user.id).then(() => {});
    }
    notifyToast('Profile updated.');
  }

  function toggleFavorite(vehicleId) {
    const exists = favorites.includes(vehicleId);
    setFavorites((prev) => (exists ? prev.filter((id) => id !== vehicleId) : [...prev, vehicleId]));
    const car = vehicles.find((v) => v.id === vehicleId);
    if (!exists && car) {
      pushNotification('favorite', 'Saved to Favorites', `${car.title} was added to your favorites.`);
      notifyToast('Added to Favorites');
    } else {
      notifyToast('Removed from Favorites');
    }
    if (isSupabaseConfigured && supabase && user?.mode === 'supabase') {
      if (exists) supabase.from('favorites').delete().eq('user_id', user.id).eq('vehicle_id', vehicleId).then(() => {});
      else supabase.from('favorites').insert({ user_id: user.id, vehicle_id: vehicleId }).then(() => {});
    }
  }

  function toggleLike(vehicleId) {
    const liked = likedIds.includes(vehicleId);
    setLikedIds((prev) => (liked ? prev.filter((id) => id !== vehicleId) : [...prev, vehicleId]));
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId ? { ...v, likesCount: Math.max(0, (v.likesCount || 0) + (liked ? -1 : 1)) } : v
      )
    );
    notifyToast(liked ? 'Like removed' : 'Vehicle liked');
    if (isSupabaseConfigured && supabase && user?.mode === 'supabase') {
      if (liked) supabase.from('likes').delete().eq('user_id', user.id).eq('vehicle_id', vehicleId).then(() => {});
      else supabase.from('likes').insert({ user_id: user.id, vehicle_id: vehicleId }).then(() => {});
    }
  }

  function toggleCompare(vehicleId) {
    const exists = compareIds.includes(vehicleId);
    if (exists) {
      setCompareIds((prev) => prev.filter((id) => id !== vehicleId));
      notifyToast('Removed from comparison');
      return;
    }
    if (compareIds.length >= 3) {
      notifyToast('You can compare up to 3 vehicles at once.', 'error');
      return;
    }
    setCompareIds((prev) => [...prev, vehicleId]);
    notifyToast('Added to comparison');
  }

  function recordRecentlyViewed(vehicleId) {
    setRecentlyViewed((prev) => [vehicleId, ...prev.filter((id) => id !== vehicleId)].slice(0, 8));
  }

  function createBooking(booking) {
    const overlaps = bookings.some(
      (b) =>
        b.vehicleId === booking.vehicleId &&
        b.status === 'confirmed' &&
        !(booking.returnDate < b.pickupDate || booking.pickupDate > b.returnDate)
    );
    if (overlaps) {
      throw new Error('Selected dates overlap with an existing confirmed reservation.');
    }
    const item = {
      id: `bkg-${Date.now()}`,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      ...booking,
    };
    setBookings((prev) => [item, ...prev]);
    pushNotification(
      'booking',
      'Rental Booking Confirmed',
      `${booking.vehicleTitle} reserved from ${booking.pickupDate} to ${booking.returnDate}.`
    );
    notifyToast('Rental reservation confirmed!');
    return item;
  }

  function addReview({ vehicleId, rating, comment }) {
    const authorName = user?.fullName || 'Verified Guest';
    const authorKey = user?.id || 'guest';
    const existing = reviews[vehicleId] || [];
    if (user && existing.some((r) => r.userId === authorKey)) {
      throw new Error('You have already submitted a review for this vehicle.');
    }
    const newReview = {
      id: `rev-${Date.now()}`,
      userId: authorKey,
      authorName,
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => ({ ...prev, [vehicleId]: [newReview, ...(prev[vehicleId] || [])] }));
    notifyToast('Review published.');
  }

  function markNotificationRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  // Admin CRUD
  function addVehicle(vehicle) {
    const created = {
      id: `veh-${Date.now()}`,
      likesCount: 0,
      createdAt: new Date().toISOString(),
      ...vehicle,
    };
    setVehicles((prev) => [created, ...prev]);
    notifyToast('Vehicle added to inventory.');
  }

  function updateVehicle(id, patch) {
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
    notifyToast('Vehicle updated.');
  }

  function deleteVehicle(id) {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setFavorites((prev) => prev.filter((x) => x !== id));
    setCompareIds((prev) => prev.filter((x) => x !== id));
    notifyToast('Vehicle deleted.');
  }

  function updateBookingStatus(id, status) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    pushNotification('status', 'Booking Status Updated', `Reservation ${id} is now ${status}.`);
    notifyToast(`Booking status set to ${status}.`);
  }

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  return (
    <AppContext.Provider
      value={{
        isSupabaseConfigured,
        vehicles,
        user,
        isAdmin,
        favorites,
        likedIds,
        compareIds,
        recentlyViewed,
        bookings,
        reviews,
        notifications,
        unreadNotificationsCount,
        toast,
        notifyToast,
        signUp,
        signIn,
        signOut,
        updateProfile,
        toggleFavorite,
        toggleLike,
        toggleCompare,
        recordRecentlyViewed,
        createBooking,
        addReview,
        markNotificationRead,
        markAllNotificationsRead,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        updateBookingStatus,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-glass backdrop-blur-xl ${
            toast.type === 'error'
              ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
              : 'border-[#D6B36A]/50 bg-[#11131A]/95 text-[#F6E7C1]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
