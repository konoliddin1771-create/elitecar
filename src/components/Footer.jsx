import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Phone, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#08090D]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 grid gap-8 md:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-[#D6B36A]" />
            <span className="font-display text-lg font-extrabold">ELITE <span className="text-[#D6B36A]">DRIVE</span></span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            International luxury automotive marketplace for sales, bespoke rentals, financing calculators, and concierge services.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Platform</h4>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li><Link to="/marketplace" className="hover:text-[#D6B36A]">Car Marketplace</Link></li>
            <li><Link to="/rentals" className="hover:text-[#D6B36A]">Luxury Rentals</Link></li>
            <li><Link to="/calculators" className="hover:text-[#D6B36A]">Financial Calculators</Link></li>
            <li><Link to="/compare" className="hover:text-[#D6B36A]">Vehicle Comparison</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-3">Account</h4>
          <ul className="space-y-2 text-xs text-neutral-400">
            <li><Link to="/favorites" className="hover:text-[#D6B36A]">Favorites</Link></li>
            <li><Link to="/notifications" className="hover:text-[#D6B36A]">Notifications</Link></li>
            <li><Link to="/profile" className="hover:text-[#D6B36A]">Profile &amp; Bookings</Link></li>
            <li><Link to="/admin" className="hover:text-[#D6B36A]">Admin Dashboard</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs text-neutral-400">
          <h4 className="text-sm font-semibold text-white">Concierge Desk</h4>
          <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-[#D6B36A]" /> +971 4 555 0100</p>
          <a href="https://t.me" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[#D6B36A] hover:underline">
            <MessageCircle className="h-3.5 w-3.5" /> Telegram &amp; WhatsApp Support
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} ELITE DRIVE. All rights reserved.
      </div>
    </footer>
  );
}
