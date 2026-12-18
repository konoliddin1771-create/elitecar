import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { POPULAR_BRANDS, TESTIMONIALS } from '../data/vehicles';
import VehicleCard from '../components/VehicleCard';
import { formatCurrency } from '../utils/formatters';

export default function Home() {
  const { vehicles, bookings } = useApp();

  const featured = vehicles.filter((v) => v.featured).slice(0, 3);
  const exclusive = vehicles.filter((v) => v.exclusiveOffer);
  const recent = [...vehicles].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
  const popular = [...vehicles].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0)).slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[82vh] flex items-center">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=85"
          alt="Luxury Automotive Hero"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/65 to-[#08090D]/35" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B36A]/40 bg-[#D6B36A]/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-[#E8CC8F] mb-6">
            <Sparkles className="h-3.5 w-3.5" /> GLOBAL LUXURY AUTOMOTIVE HOUSE
          </div>
          <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-tight max-w-4xl leading-[1.05]">
            DRIVE YOUR <span className="gold-text">NEXT DREAM.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg text-neutral-300">
            Acquire collector supercars, reserve chauffeur-ready rentals, compare technical specs, and calculate real ownership financing.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/marketplace" className="btn-gold">Search Cars <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/rentals" className="btn-ghost">Explore Rentals</Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="mx-auto max-w-7xl px-4 -mt-10 relative z-10 sm:px-6">
        <div className="glass-card rounded-2xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div><div className="font-display text-3xl font-extrabold text-[#D6B36A]">{vehicles.length}+</div><div className="text-xs text-neutral-400 mt-1">Verified Inventory</div></div>
          <div><div className="font-display text-3xl font-extrabold">{bookings.length + 148}</div><div className="text-xs text-neutral-400 mt-1">VIP Rentals Completed</div></div>
          <div><div className="font-display text-3xl font-extrabold">99.4%</div><div className="text-xs text-neutral-400 mt-1">Client Satisfaction</div></div>
          <div><div className="font-display text-3xl font-extrabold text-[#D6B36A]">24/7</div><div className="text-xs text-neutral-400 mt-1">Concierge Desk</div></div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold">Featured Vehicles</h2>
            <p className="text-sm text-neutral-400 mt-1">Hand-selected flagship models available now.</p>
          </div>
          <Link to="/marketplace" className="text-sm text-[#D6B36A] hover:underline">View all →</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
        </div>
      </section>

      {/* Brands */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h3 className="font-display text-xl font-bold mb-4">Popular Automotive Brands</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {POPULAR_BRANDS.map((brand) => (
            <Link key={brand} to={`/marketplace?brand=${encodeURIComponent(brand)}`} className="glass-card rounded-xl py-4 px-3 text-center text-sm font-semibold hover:border-[#D6B36A] hover:text-[#D6B36A] transition">
              {brand}
            </Link>
          ))}
        </div>
      </section>

      {/* Exclusive Offers */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold mb-6">Exclusive Offers</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {exclusive.map((v) => (
            <Link key={v.id} to={`/vehicles/${v.id}`} className="glass-card rounded-2xl p-5 border-[#D6B36A]/35 hover:border-[#D6B36A] transition">
              <div className="text-xs font-bold uppercase tracking-wider text-[#D6B36A]">Special Allocation</div>
              <div className="font-display text-lg font-bold mt-1">{v.title}</div>
              <div className="text-sm text-neutral-400 mt-2">{formatCurrency(v.price)} · {v.location}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Added & Most Popular */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-14">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mb-6">Recently Added Vehicles</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {recent.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mb-6">Most Popular Cars</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {popular.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold mb-6">Client Testimonials</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass-card rounded-2xl p-6">
              <div className="flex gap-1 text-[#D6B36A] mb-3">
                {Array.from({ length: t.rating }).map((_, idx) => <Star key={idx} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="text-sm text-neutral-300 leading-relaxed">“{t.quote}”</p>
              <div className="mt-4 font-semibold text-sm">{t.name}</div>
              <div className="text-xs text-neutral-400">{t.role}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
