import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ThumbsUp, GitCompare, Share2, Gauge, Calendar, Fuel } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatNumber } from '../utils/formatters';

export default function VehicleCard({ vehicle, viewMode = 'grid' }) {
  const { favorites, likedIds, compareIds, toggleFavorite, toggleLike, toggleCompare, notifyToast } = useApp();
  const [popHeart, setPopHeart] = useState(false);

  const isFav = favorites.includes(vehicle.id);
  const isLiked = likedIds.includes(vehicle.id);
  const isCompared = compareIds.includes(vehicle.id);

  async function handleShare() {
    const url = `${window.location.origin}/vehicles/${vehicle.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: vehicle.title, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(url);
    notifyToast('Vehicle link copied to clipboard.');
  }

  return (
    <article className={`glass-card rounded-2xl overflow-hidden group ${viewMode === 'list' ? 'flex flex-col md:flex-row' : 'flex flex-col'}`}>
      <Link
        to={`/vehicles/${vehicle.id}`}
        className={`relative overflow-hidden bg-black ${viewMode === 'list' ? 'md:w-80 shrink-0 aspect-[16/10] md:aspect-auto' : 'aspect-[16/10]'}`}
      >
        <img
          src={vehicle.images?.[0]}
          alt={vehicle.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {vehicle.exclusiveOffer && (
            <span className="rounded-full bg-[#D6B36A] px-2.5 py-0.5 text-[11px] font-bold text-[#08090D]">EXCLUSIVE</span>
          )}
          <span className="rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md">
            {vehicle.rentalAvailable ? 'Rent Ready' : 'Sale Only'}
          </span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#D6B36A] font-semibold">{vehicle.brand}</p>
              <Link to={`/vehicles/${vehicle.id}`} className="font-display text-lg font-bold hover:text-[#D6B36A] transition">
                {vehicle.title}
              </Link>
            </div>
            <button
              onClick={() => {
                setPopHeart(true);
                setTimeout(() => setPopHeart(false), 350);
                toggleFavorite(vehicle.id);
              }}
              aria-label="Toggle Favorite"
              className={`rounded-xl border p-2 transition ${
                isFav ? 'border-rose-500/50 bg-rose-500/15 text-rose-400' : 'border-white/10 text-neutral-400 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''} ${popHeart ? 'animate-heart-pop' : ''}`} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-[#D6B36A]" /> {vehicle.year}</span>
            <span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5 text-[#D6B36A]" /> {formatNumber(vehicle.mileage)} mi</span>
            <span className="inline-flex items-center gap-1"><Fuel className="h-3.5 w-3.5 text-[#D6B36A]" /> {vehicle.fuelType}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-xl font-extrabold">{formatCurrency(vehicle.price)}</div>
            <div className="text-xs text-neutral-400">{formatCurrency(vehicle.rentalDailyPrice)}/day rental</div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => toggleLike(vehicle.id)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
                isLiked ? 'border-[#D6B36A] bg-[#D6B36A]/15 text-[#D6B36A]' : 'border-white/10 text-neutral-300 hover:border-white/25'
              }`}
              title="Like"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              {vehicle.likesCount || 0}
            </button>
            <button
              onClick={() => toggleCompare(vehicle.id)}
              className={`rounded-lg border p-1.5 ${
                isCompared ? 'border-[#D6B36A] bg-[#D6B36A]/15 text-[#D6B36A]' : 'border-white/10 text-neutral-300 hover:border-white/25'
              }`}
              title="Compare"
            >
              <GitCompare className="h-4 w-4" />
            </button>
            <button onClick={handleShare} className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-[#D6B36A]" title="Share">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
