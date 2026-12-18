import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';

export default function AdminDashboard() {
  const { vehicles, bookings, favorites, isAdmin, isSupabaseConfigured, addVehicle, deleteVehicle, updateBookingStatus } = useApp();

  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('Porsche');
  const [model, setModel] = useState('Taycan Turbo GT');
  const [year, setYear] = useState(2026);
  const [price, setPrice] = useState(245000);
  const [rentalDailyPrice, setRentalDailyPrice] = useState(980);
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1400&q=85');

  if (!isAdmin && isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center glass-card rounded-2xl my-12">
        <h1 className="font-display text-2xl font-bold">Access Restricted</h1>
        <p className="text-sm text-neutral-400 mt-2">Admin role is required in Supabase <code>admin_roles</code>.</p>
        <Link to="/" className="btn-gold mt-5">Return Home</Link>
      </div>
    );
  }

  const totalLikes = vehicles.reduce((s, v) => s + (v.likesCount || 0), 0);
  const totalRevenue = bookings.reduce((s, b) => s + (b.totalCost || 0), 0);

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    addVehicle({
      title: title.trim(),
      brand,
      model,
      year: Number(year),
      price: Number(price),
      rentalDailyPrice: Number(rentalDailyPrice),
      rentalAvailable: true,
      mileage: 100,
      fuelType: 'Electric',
      transmission: 'Automatic',
      horsepower: 750,
      acceleration: '2.8s',
      topSpeed: '305 km/h',
      location: 'Dubai Marina VIP Hub',
      category: 'Featured',
      featured: true,
      exclusiveOffer: false,
      images: [imageUrl],
      description: 'Added via ELITE DRIVE Admin Dashboard.',
      sellerName: 'ELITE DRIVE Desk',
      sellerPhone: '+971 4 555 0100',
    });
    setTitle('');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-xs text-neutral-400">
            {isSupabaseConfigured ? 'Role-verified Supabase Admin' : 'Demo Admin Preview (sign in with "admin" in email for role toggle)'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Total Vehicles</div><div className="font-display text-2xl font-bold">{vehicles.length}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Total Likes</div><div className="font-display text-2xl font-bold">{totalLikes}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Favorites</div><div className="font-display text-2xl font-bold">{favorites.length}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Bookings</div><div className="font-display text-2xl font-bold">{bookings.length}</div></div>
        <div className="glass-card rounded-2xl p-4"><div className="text-xs text-neutral-400">Rental Revenue</div><div className="font-display text-2xl font-bold text-[#D6B36A]">{formatCurrency(totalRevenue)}</div></div>
      </div>

      <form onSubmit={handleAdd} className="glass-card rounded-2xl p-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Vehicle Title" className="input-field lg:col-span-2" />
        <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand" className="input-field" />
        <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Model" className="input-field" />
        <input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Year" className="input-field" />
        <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Sale Price" className="input-field" />
        <input type="number" value={rentalDailyPrice} onChange={(e) => setRentalDailyPrice(e.target.value)} placeholder="Daily Rental" className="input-field" />
        <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL" className="input-field" />
        <button type="submit" className="btn-gold lg:col-span-4"><Plus className="h-4 w-4" /> Add Vehicle</button>
      </form>

      <div className="glass-card rounded-2xl p-6 overflow-x-auto">
        <h2 className="font-display text-lg font-bold mb-4">Inventory Management</h2>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-white/10 text-left text-neutral-400"><th className="py-2">Vehicle</th><th className="py-2">Price</th><th className="py-2">Rental/Day</th><th className="py-2">Actions</th></tr></thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="border-b border-white/5">
                <td className="py-2.5 font-medium">{v.title}</td>
                <td className="py-2.5">{formatCurrency(v.price)}</td>
                <td className="py-2.5">{formatCurrency(v.rentalDailyPrice)}</td>
                <td className="py-2.5"><button onClick={() => deleteVehicle(v.id)} className="text-rose-400 hover:underline inline-flex items-center gap-1"><Trash2 className="h-4 w-4" /> Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {bookings.length > 0 && (
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold">Bookings Management</h2>
          {bookings.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3 text-xs">
              <div><strong>{b.vehicleTitle}</strong> · {b.pickupDate} → {b.returnDate} · {formatCurrency(b.totalCost)}</div>
              <select value={b.status} onChange={(e) => updateBookingStatus(b.id, e.target.value)} className="input-field !w-auto !py-1">
                <option value="pending">pending</option>
                <option value="confirmed">confirmed</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
