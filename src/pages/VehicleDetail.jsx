import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ThumbsUp, GitCompare, Share2, Phone, Star, CalendarCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatNumber } from '../utils/formatters';
import VehicleCard from '../components/VehicleCard';

export default function VehicleDetail() {
  const { id } = useParams();
  const {
    vehicles,
    favorites,
    likedIds,
    compareIds,
    toggleFavorite,
    toggleLike,
    toggleCompare,
    recordRecentlyViewed,
    reviews,
    addReview,
    notifyToast,
  } = useApp();

  const vehicle = vehicles.find((v) => v.id === id) || vehicles[0];
  const [activeImg, setActiveImg] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [testDriveSent, setTestDriveSent] = useState(false);

  useEffect(() => {
    if (vehicle?.id) recordRecentlyViewed(vehicle.id);
    setActiveImg(0);
  }, [vehicle?.id]);

  if (!vehicle) return null;

  const carReviews = reviews[vehicle.id] || [];
  const avgRating = carReviews.length
    ? (carReviews.reduce((acc, r) => acc + r.rating, 0) / carReviews.length).toFixed(1)
    : '5.0';

  const related = vehicles.filter((v) => v.id !== vehicle.id && (v.brand === vehicle.brand || v.category === vehicle.category)).slice(0, 3);

  function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError('');
    try {
      addReview({ vehicleId: vehicle.id, rating, comment });
      setComment('');
    } catch (err) {
      setReviewError(err.message);
    }
  }

  function handleShare() {
    navigator.clipboard?.writeText(window.location.href);
    notifyToast('Unique vehicle URL copied.');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-12">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-white/10 aspect-[16/10] bg-black">
            <img src={vehicle.images?.[activeImg] || vehicle.images?.[0]} alt={vehicle.title} className="h-full w-full object-cover" />
          </div>
          <div className="flex gap-3">
            {(vehicle.images || []).map((img, idx) => (
              <button
                key={img}
                onClick={() => setActiveImg(idx)}
                className={`h-20 w-32 overflow-hidden rounded-xl border ${activeImg === idx ? 'border-[#D6B36A]' : 'border-white/10 opacity-70'}`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#D6B36A]">{vehicle.brand} · {vehicle.year}</p>
            <h1 className="font-display text-3xl font-extrabold mt-1">{vehicle.title}</h1>
            <div className="mt-2 flex items-center gap-2 text-sm text-neutral-300">
              <Star className="h-4 w-4 text-[#D6B36A] fill-current" /> {avgRating} ({carReviews.length} reviews)
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-neutral-400">Purchase Price</div>
              <div className="font-display text-3xl font-extrabold text-[#D6B36A]">{formatCurrency(vehicle.price)}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-neutral-400">Rental Rate</div>
              <div className="font-semibold">{formatCurrency(vehicle.rentalDailyPrice)}/day</div>
            </div>
          </div>

          <p className="text-sm text-neutral-300 leading-relaxed">{vehicle.description}</p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-white/10 p-3"><span className="text-neutral-400">Horsepower</span><div className="font-semibold mt-0.5">{vehicle.horsepower} HP</div></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="text-neutral-400">0-100 km/h</span><div className="font-semibold mt-0.5">{vehicle.acceleration}</div></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="text-neutral-400">Top Speed</span><div className="font-semibold mt-0.5">{vehicle.topSpeed}</div></div>
            <div className="rounded-xl border border-white/10 p-3"><span className="text-neutral-400">Mileage</span><div className="font-semibold mt-0.5">{formatNumber(vehicle.mileage)} mi</div></div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => toggleFavorite(vehicle.id)} className={`btn-ghost ${favorites.includes(vehicle.id) ? 'border-rose-500 text-rose-400' : ''}`}>
              <Heart className="h-4 w-4" /> Favorite
            </button>
            <button onClick={() => toggleLike(vehicle.id)} className={`btn-ghost ${likedIds.includes(vehicle.id) ? 'border-[#D6B36A] text-[#D6B36A]' : ''}`}>
              <ThumbsUp className="h-4 w-4" /> {vehicle.likesCount}
            </button>
            <button onClick={() => toggleCompare(vehicle.id)} className={`btn-ghost ${compareIds.includes(vehicle.id) ? 'border-[#D6B36A] text-[#D6B36A]' : ''}`}>
              <GitCompare className="h-4 w-4" /> Compare
            </button>
            <button onClick={handleShare} className="btn-ghost"><Share2 className="h-4 w-4" /> Share</button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link to={`/rentals?vehicle=${vehicle.id}`} className="btn-gold">Reserve Rental</Link>
            <button onClick={() => { setTestDriveSent(true); notifyToast('Test drive request received.'); }} className="btn-ghost">
              <CalendarCheck className="h-4 w-4" /> {testDriveSent ? 'Requested' : 'Test Drive'}
            </button>
          </div>

          <div className="border-t border-white/10 pt-4 text-xs text-neutral-400 flex items-center justify-between">
            <span>Seller: <strong className="text-white">{vehicle.sellerName}</strong></span>
            <span className="inline-flex items-center gap-1 text-[#D6B36A]"><Phone className="h-3.5 w-3.5" /> {vehicle.sellerPhone}</span>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="glass-card rounded-2xl p-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold mb-3">Write a Review</h2>
          {reviewError && <div className="mb-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">{reviewError}</div>}
          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="input-field">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
            </select>
            <textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your driving or buying experience..." className="input-field" />
            <button type="submit" className="btn-gold w-full">Submit Review</button>
          </form>
        </div>
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-xl font-bold mb-3">Verified Reviews ({carReviews.length})</h2>
          {carReviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{r.authorName}</span>
                <span className="text-[#D6B36A]">{'★'.repeat(r.rating)}</span>
              </div>
              <p className="text-sm text-neutral-300 mt-1.5">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold mb-5">Related Vehicles</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        </section>
      )}
    </div>
  );
}
