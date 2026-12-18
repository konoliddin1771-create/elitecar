import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Auth() {
  const { signIn, signUp, isSupabaseConfigured } = useApp();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) await signUp({ email, password, fullName });
      else await signIn({ email, password });
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="glass-card w-full rounded-2xl p-8">
        <h1 className="font-display text-2xl font-bold mb-1">{isRegister ? 'Create Account' : 'Sign In'}</h1>
        <p className="text-xs text-neutral-400 mb-5">
          {isSupabaseConfigured ? 'Connected to Supabase Auth.' : 'Demo Mode (LocalStorage). Use any email; include "admin" for demo admin access.'}
        </p>
        {error && <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="input-field" />
          )}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="input-field" />
          <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input-field" />
          <button type="submit" disabled={loading} className="btn-gold w-full">{loading ? 'Processing...' : isRegister ? 'Register' : 'Login'}</button>
        </form>
        <button onClick={() => setIsRegister(!isRegister)} className="mt-4 w-full text-xs text-neutral-400 hover:text-[#D6B36A]">
          {isRegister ? 'Already have an account? Sign In' : 'Need an account? Register'}
        </button>
      </div>
    </div>
  );
}
