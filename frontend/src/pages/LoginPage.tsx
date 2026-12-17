import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { apiFetch } from '../services/api';
import { AuthUser } from '../types';
import { ArrowRight, Gift, Snowflake } from 'lucide-react';
import { FloatingChristmasElements, GoogleColorBar } from '../components/FestiveDecorations';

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

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.65 },
          colors: ['#EA4335', '#4285F4', '#FBBC05', '#34A853', '#38BDF8'],
        });
      }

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
    <div className="relative min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 sm:px-8 lg:px-16 py-12 overflow-hidden">
      <FloatingChristmasElements variant="light" />

      <div className="relative z-10 max-w-6xl w-full grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Side: Event Name & Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7 space-y-4 text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-sky-200 text-slate-800 text-xs font-bold shadow-xs">
            <span className="inline-flex gap-1">
              <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
              <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
              <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
              <span className="w-2 h-2 rounded-full bg-[#34A853]" />
            </span>
            <span>GDGoC KCE × Christmas Tech Quest 2026</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-black tracking-tight leading-[1.02]">
            <span className="block text-[#D92626]">Christmas</span>
            <span className="block text-slate-900 mt-1">Tech Quest</span>
          </h1>

          <p className="text-xl sm:text-2xl font-script text-[#EA4335] font-semibold">
            Test Your Knowledge. Celebrate the Spirit!
          </p>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Log in to access your team&apos;s event details, instructions, and live quiz portal.
          </p>
        </motion.div>

        {/* Right Side: Frosty Glass Login Card */}
        <motion.div
          initial={{ opacity: 0, x: 55 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.08 }}
          className="lg:col-span-5"
        >
          <div className="frost-card w-full rounded-3xl overflow-hidden shadow-2xl">
            <GoogleColorBar />
            <div className="p-7 sm:p-9">
              <div className="text-center mb-6">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto mb-3 text-[#D92626] shadow-xs"
                >
                  <Gift className="w-6 h-6" />
                </motion.div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Welcome Back!
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                  Log in to your account to access your event-related information and activities.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-sm font-medium"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-sky-200 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#38BDF8] focus:ring-4 focus:ring-sky-100 transition"
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-sky-200 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#38BDF8] focus:ring-4 focus:ring-sky-100 transition"
                    placeholder="Enter your password"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={loading ? undefined : { y: -1.5, scale: 1.01 }}
                  whileTap={loading ? undefined : { scale: 0.97 }}
                  className="crimson-btn w-full py-3 rounded-full font-bold text-sm transition disabled:opacity-60 cursor-pointer mt-2 inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Snowflake className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-sky-200" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">or</span>
                <div className="h-px flex-1 bg-sky-200" />
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  window.location.href = '/api/auth/google';
                }}
                className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-sky-50 border border-sky-200 text-slate-800 font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-xs transition cursor-pointer"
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
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
