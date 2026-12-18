import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';

export default function Profile() {
  const { user, updateProfile, signOut, favorites, likedIds, compareIds, recentlyViewed, bookings, vehicles } = useApp();
  const [fullName, setFullName] = useState(user?.fullName || 'Guest Member');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Dubai');

  function handleSave(e) {
    e.preventDefault();
    updateProfile({ fullName, phone, city });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{user?.fullName || 'Guest Profile'}</h1>
          <p className="text-sm text-neutral-400">{user?.email || 'LocalStorage Demo Session'}</p>
        </div>
        {user && <button onClick={signOut} className="btn-ghost"><LogOut className="h-4 w-4" /> Logout</button>}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Favorites</div><div className="font-display text-2xl font-bold">{favorites.length}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Liked Cars</div><div className="font-display text-2xl font-bold">{likedIds.length}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Comparing</div><div className="font-display text-2xl font-bold">{compareIds.length}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Rentals</div><div className="font-display text-2xl font-bold">{bookings.length}</div></div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold">Account Settings</h2>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="input-field" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="input-field" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="input-field" />
          <button type="submit" className="btn-gold">Save Profile</button>
        </form>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold">Rental Booking History</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-neutral-400">No reservations yet. <Link to="/rentals" className="text-[#D6B36A]">Book a car →</Link></p>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="rounded-xl border border-white/10 p-3 text-xs flex justify-between">
                <div>
                  <div className="font-semibold">{b.vehicleTitle}</div>
                  <div className="text-neutral-400">{b.pickupDate} → {b.returnDate} · {b.status}</div>
                </div>
                <div className="font-bold text-[#D6B36A]">{formatCurrency(b.totalCost)}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold mb-3">Recently Viewed</h2>
        <div className="flex flex-wrap gap-3">
          {recentlyViewed.map((id) => {
            const car = vehicles.find((v) => v.id === id);
            if (!car) return null;
            return <Link key={id} to={`/vehicles/${id}`} className="rounded-xl border border-white/10 px-3.5 py-2 text-xs hover:border-[#D6B36A]">{car.title}</Link>;
          })}
        </div>
      </div>
    </div>
  );
}
