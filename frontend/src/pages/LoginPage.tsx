import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
import { AuthUser } from '../types';
import { LogIn } from 'lucide-react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      queryClient.setQueryData(['auth', 'me'], res.user);
      if (res.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/instructions');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 sm:px-10 lg:px-16 py-12">
      <div className="max-w-6xl w-full grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Side: Event Name & Info */}
        <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/35 text-amber-200 text-xs font-medium">
            <span>Christmas Quiz 2026</span>
          </div>
          <h1 className="font-display text-5xl sm:text-6xl font-black tracking-tight leading-[0.95]">
            <span className="block bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(245,158,11,0.35)]">
              Christmas
            </span>
            <span className="block text-slate-100 mt-1">Quiz</span>
          </h1>
          <p className="text-lg sm:text-xl italic text-amber-100/95 font-medium">
            Test Your Knowledge. Celebrate the Spirit!
          </p>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Log in to access your team&apos;s event details, instructions, and live quiz portal.
          </p>
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-5">
          <div className="festive-card w-full p-8 sm:p-9 rounded-3xl shadow-2xl">
            <div className="text-center mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-b from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                Welcome Back!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                Log in to your account to access your event-related information and activities.
              </p>
            </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0b1326] border border-amber-500/25 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0b1326] border border-amber-500/25 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
              placeholder="Enter your password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="gold-btn w-full py-3 rounded-full font-bold text-sm transition disabled:opacity-50 cursor-pointer mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-amber-500/20" />
          <span className="text-xs uppercase tracking-wider text-slate-400">or</span>
          <div className="h-px flex-1 bg-amber-500/20" />
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href = '/api/auth/google';
          }}
          className="w-full py-2.5 px-4 rounded-full bg-white/5 hover:bg-white/10 border border-amber-500/25 text-slate-100 font-medium text-sm inline-flex items-center justify-center gap-2.5 transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5.04c1.94 0 3.68.67 5.05 1.97l3.77-3.77C18.52 1.1 15.54 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4.42 3.43C6.74 6.91 9.15 5.04 12 5.04z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.44a5.5 5.5 0 0 1-2.39 3.61l3.7 2.87c2.16-1.99 3.74-4.92 3.74-8.69z"
            />
            <path
              fill="#FBBC05"
              d="M5.7 14.96A7.19 7.19 0 0 1 5.32 12c0-1.03.18-2.02.38-2.96L1.28 5.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.42-3.43z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.7-2.87c-1.07.72-2.44 1.15-4.25 1.15-3.27 0-6.04-2.21-7.03-5.18L.55 17.62C2.52 21.54 6.91 24 12 24z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
          </div>
        </div>
      </div>
    </div>
  );
}
