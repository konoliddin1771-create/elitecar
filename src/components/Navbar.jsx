import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Car, Heart, GitCompare, Bell, Sun, Moon, Menu, X, User, Shield } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { favorites, compareIds, unreadNotificationsCount, user, isAdmin, isSupabaseConfigured } = useApp();
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/marketplace', label: 'Marketplace' },
    { to: '/rentals', label: 'Rentals' },
    { to: '/calculators', label: 'Calculators' },
    { to: '/compare', label: `Compare (${compareIds.length})` },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08090D]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E8CC8F] to-[#B59249] text-[#08090D] shadow-gold">
            <Car className="h-5 w-5" />
          </div>
          <div className="leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight">
              ELITE <span className="text-[#D6B36A]">DRIVE</span>
            </span>
            {!isSupabaseConfigured && (
              <span className="block text-[10px] text-[#E8CC8F]/80">DEMO MODE</span>
            )}
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-[#D6B36A]/15 text-[#D6B36A]' : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link to="/favorites" className="relative rounded-lg border border-white/10 p-2 hover:border-[#D6B36A]/60" title="Favorites">
            <Heart className="h-4 w-4 text-[#D6B36A]" />
            {favorites.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6B36A] px-1 text-[10px] font-bold text-[#08090D]">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link to="/notifications" className="relative rounded-lg border border-white/10 p-2 hover:border-[#D6B36A]/60" title="Notifications">
            <Bell className="h-4 w-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadNotificationsCount}
              </span>
            )}
          </Link>

          <Link to="/admin" className="rounded-lg border border-white/10 p-2 hover:border-[#D6B36A]/60" title="Admin Dashboard">
            <Shield className={`h-4 w-4 ${isAdmin ? 'text-[#D6B36A]' : 'text-neutral-400'}`} />
          </Link>

          <button onClick={toggleTheme} className="rounded-lg border border-white/10 p-2 hover:border-[#D6B36A]/60" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#D6B36A]" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link to={user ? '/profile' : '/auth'} className="btn-gold !py-2 !px-4">
            <User className="h-4 w-4" />
            {user ? user.fullName?.split(' ')[0] || 'Profile' : 'Sign In'}
          </Link>
        </div>

        <button onClick={() => setOpen(!open)} className="lg:hidden rounded-lg border border-white/10 p-2" aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 bg-[#08090D]/95 px-4 py-4 space-y-2">
          {[...navItems, { to: '/favorites', label: `Favorites (${favorites.length})` }, { to: '/notifications', label: `Notifications (${unreadNotificationsCount})` }, { to: '/admin', label: 'Admin Dashboard' }].map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/10">
              {item.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            <button onClick={toggleTheme} className="btn-ghost flex-1">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</button>
            <Link to={user ? '/profile' : '/auth'} onClick={() => setOpen(false)} className="btn-gold flex-1">{user ? 'Profile' : 'Sign In'}</Link>
          </div>
        </div>
      )}
    </header>
  );
}
