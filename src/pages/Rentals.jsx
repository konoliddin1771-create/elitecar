import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PICKUP_LOCATIONS, RENTAL_ADDONS } from '../data/vehicles';
import { calculateRentalCost, formatCurrency } from '../utils/formatters';

export default function Rentals() {
  const { vehicles, createBooking } = useApp();
  const [params] = useSearchParams();

  const availableCars = vehicles.filter((v) => v.rentalAvailable);
  const [vehicleId, setVehicleId] = useState(params.get('vehicle') || availableCars[0]?.id || '');
  const [pickupLocation, setPickupLocation] = useState(PICKUP_LOCATIONS[0].name);
  const [pickupDate, setPickupDate] = useState('2026-12-22');
  const [returnDate, setReturnDate] = useState('2026-12-25');
  const [selectedAddons, setSelectedAddons] = useState(['insurance']);
  const [driverName, setDriverName] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const car = vehicles.find((v) => v.id === vehicleId) || availableCars[0];

  const days = useMemo(() => {
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) && diff > 0 ? diff : 1;
  }, [pickupDate, returnDate]);

  const addonsPerDay = RENTAL_ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce((s, a) => s + a.pricePerDay, 0);
  const calc = calculateRentalCost({
    dailyRate: car?.rentalDailyPrice || 0,
    days,
    addonsTotal: addonsPerDay * days,
  });

  function toggleAddon(id) {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleBooking(e) {
    e.preventDefault();
    setError('');
    if (new Date(returnDate) <= new Date(pickupDate)) {
      setError('Return date must be after pickup date.');
      return;
    }
    try {
      const booking = createBooking({
        vehicleId: car.id,
        vehicleTitle: car.title,
        pickupLocation,
        pickupDate,
        returnDate,
        days,
        addons: selectedAddons,
        driverName: driverName.trim() || 'VIP Client',
        totalCost: calc.total,
      });
      setConfirmed(booking);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Luxury Car Rentals</h1>
        <p className="text-sm text-neutral-400 mt-1">Daily, weekly (10% off), and monthly (22% off) concierge reservations with overlap protection.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleBooking} className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
          {error && <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div>}
          {confirmed && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <strong>Booking Confirmed ({confirmed.id})</strong> — {confirmed.vehicleTitle} at {confirmed.pickupLocation} ({confirmed.pickupDate} → {confirmed.returnDate}).
              </div>
            </div>
          )}

          <div>
            <label className="text-xs text-neutral-400">Select Vehicle</label>
            <select value={car?.id || ''} onChange={(e) => setVehicleId(e.target.value)} className="input-field mt-1">
              {availableCars.map((v) => (
                <option key={v.id} value={v.id}>{v.title} — {formatCurrency(v.rentalDailyPrice)}/day</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-neutral-400">Pickup Location</label>
              <select value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} className="input-field mt-1">
                {PICKUP_LOCATIONS.map((loc) => <option key={loc.id} value={loc.name}>{loc.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-neutral-400">Pickup Date</label>
              <input type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-xs text-neutral-400">Return Date</label>
              <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="input-field mt-1" required />
            </div>
          </div>

          <div>
            <label className="text-xs text-neutral-400 block mb-2">Additional Concierge Services</label>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {RENTAL_ADDONS.map((addon) => {
                const active = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`rounded-xl border p-3 text-left text-xs transition ${active ? 'border-[#D6B36A] bg-[#D6B36A]/15' : 'border-white/10 bg-white/[0.02]'}`}
                  >
                    <div className="font-semibold">{addon.label}</div>
                    <div className="text-[#D6B36A] mt-1">+${addon.pricePerDay}/day</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs text-neutral-400">Primary Driver Full Name</label>
            <input value={driverName} onChange={(e) => setDriverName(e.target.value)} placeholder="Enter full name" className="input-field mt-1" required />
          </div>

          <button type="submit" className="btn-gold w-full">Confirm Rental Reservation</button>
        </form>

        <div className="lg:col-span-5 space-y-5">
          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold">Cost Breakdown</h2>
            <div className="flex justify-between text-sm"><span className="text-neutral-400">Duration</span><span>{calc.days} days</span></div>
            <div className="flex justify-between text-sm"><span className="text-neutral-400">Base Rate</span><span>{formatCurrency(calc.base)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-neutral-400">Tier Discount ({calc.effectiveDiscountPercent}%)</span><span className="text-emerald-400">-{formatCurrency(calc.discountAmount)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-neutral-400">Add-ons</span><span>{formatCurrency(calc.addonsTotal)}</span></div>
            <div className="border-t border-white/10 pt-3 flex justify-between font-display text-2xl font-extrabold text-[#D6B36A]">
              <span>Total</span>
              <span>{formatCurrency(calc.total)}</span>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h3 className="font-display font-bold flex items-center gap-2"><MapPin className="h-4 w-4 text-[#D6B36A]" /> Pickup Hubs</h3>
            {PICKUP_LOCATIONS.map((loc) => (
              <div key={loc.id} className="rounded-xl border border-white/10 p-3 text-xs">
                <div className="font-semibold">{loc.name}</div>
                <div className="text-neutral-400">{loc.address} · {loc.coords}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
