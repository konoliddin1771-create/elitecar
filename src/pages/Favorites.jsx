import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import VehicleCard from '../components/VehicleCard';

export default function Favorites() {
  const { vehicles, favorites } = useApp();
  const saved = vehicles.filter((v) => favorites.includes(v.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold mb-2">Saved Favorites ({saved.length})</h1>
      <p className="text-sm text-neutral-400 mb-8">Your shortlisted vehicles persisted locally and synced with Supabase when signed in.</p>
      {saved.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Heart className="h-10 w-10 text-[#D6B36A]/60 mx-auto mb-3" />
          <p className="font-medium">No favorite vehicles yet</p>
          <Link to="/marketplace" className="btn-gold mt-4">Explore Marketplace</Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {saved.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
        </div>
      )}
    </div>
  );
}
