import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, LayoutGrid, List } from 'lucide-react';
import { useApp } from '../context/AppContext';
import VehicleCard from '../components/VehicleCard';

export default function Marketplace() {
  const { vehicles } = useApp();
  const [params] = useSearchParams();

  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState(params.get('brand') || 'All');
  const [model, setModel] = useState('All');
  const [maxPrice, setMaxPrice] = useState(800000);
  const [minYear, setMinYear] = useState(2020);
  const [maxMileage, setMaxMileage] = useState(20000);
  const [fuelType, setFuelType] = useState('All');
  const [transmission, setTransmission] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');

  const brands = useMemo(() => ['All', ...new Set(vehicles.map((v) => v.brand))], [vehicles]);
  const models = useMemo(
    () => ['All', ...new Set(vehicles.filter((v) => brand === 'All' || v.brand === brand).map((v) => v.model))],
    [vehicles, brand]
  );

  const filtered = useMemo(() => {
    const list = vehicles.filter((v) => {
      const matchesQ = `${v.title} ${v.brand} ${v.model}`.toLowerCase().includes(query.toLowerCase());
      const matchesBrand = brand === 'All' || v.brand === brand;
      const matchesModel = model === 'All' || v.model === model;
      const matchesPrice = Number(v.price) <= Number(maxPrice);
      const matchesYear = Number(v.year) >= Number(minYear);
      const matchesMileage = Number(v.mileage) <= Number(maxMileage);
      const matchesFuel = fuelType === 'All' || v.fuelType === fuelType;
      const matchesTrans = transmission === 'All' || v.transmission === transmission;
      return matchesQ && matchesBrand && matchesModel && matchesPrice && matchesYear && matchesMileage && matchesFuel && matchesTrans;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'popular') return [...list].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [vehicles, query, brand, model, maxPrice, minYear, maxMileage, fuelType, transmission, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Luxury Car Marketplace</h1>
          <p className="text-sm text-neutral-400 mt-1">{filtered.length} vehicles match your filters.</p>
        </div>

        <div className="flex items-center gap-2">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field !w-auto">
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <button onClick={() => setViewMode('grid')} className={`rounded-xl border p-2.5 ${viewMode === 'grid' ? 'border-[#D6B36A] text-[#D6B36A]' : 'border-white/10'}`} title="Grid">
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button onClick={() => setViewMode('list')} className={`rounded-xl border p-2.5 ${viewMode === 'list' ? 'border-[#D6B36A] text-[#D6B36A]' : 'border-white/10'}`} title="List">
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-5 mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by car name, brand, model..." className="input-field !pl-10" />
        </div>
        <select value={brand} onChange={(e) => { setBrand(e.target.value); setModel('All'); }} className="input-field">
          {brands.map((b) => <option key={b} value={b}>{b === 'All' ? 'Brand: All' : b}</option>)}
        </select>
        <select value={model} onChange={(e) => setModel(e.target.value)} className="input-field">
          {models.map((m) => <option key={m} value={m}>{m === 'All' ? 'Model: All' : m}</option>)}
        </select>
        <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="input-field">
          {['All', 'Petrol', 'Hybrid', 'Electric'].map((f) => <option key={f} value={f}>{f === 'All' ? 'Fuel: All' : f}</option>)}
        </select>
        <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className="input-field">
          {['All', 'PDK Automatic', '8-Speed F1 DCT', 'Single-Speed Direct', '9G-TRONIC Automatic', '8-Speed Dual Clutch', '8-Speed Automatic'].map((t) => (
            <option key={t} value={t}>{t === 'All' ? 'Transmission: All' : t}</option>
          ))}
        </select>
        <div>
          <label className="text-xs text-neutral-400">Max Price: ${Number(maxPrice).toLocaleString()}</label>
          <input type="range" min="100000" max="800000" step="10000" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-full accent-[#D6B36A]" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-neutral-400">Min Year</label>
            <input type="number" min="2015" max="2026" value={minYear} onChange={(e) => setMinYear(e.target.value)} className="input-field !py-1.5" />
          </div>
          <div>
            <label className="text-xs text-neutral-400">Max Miles</label>
            <input type="number" min="0" max="100000" step="500" value={maxMileage} onChange={(e) => setMaxMileage(e.target.value)} className="input-field !py-1.5" />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-neutral-400">No vehicles match your current filter criteria.</div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'space-y-4'}>
          {filtered.map((v) => <VehicleCard key={v.id} vehicle={v} viewMode={viewMode} />)}
        </div>
      )}
    </div>
  );
}
