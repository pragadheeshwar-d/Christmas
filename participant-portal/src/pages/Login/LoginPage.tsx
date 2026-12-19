import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowRight, Eye, EyeOff, Info, Loader2, Sparkles, Star } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { GoogleChristmasTreeSvg, GoogleColorBar } from '../../components/common/GdgLogo';
import { useDemoSession } from '../../services/demoSession';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid registered email address'),
  password: z.string().min(4, 'Password / Team ID must be at least 4 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { loginDemo } = useDemoSession();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    setSubmitting(true);
    const res = await loginDemo(values.email, values.password);
    setSubmitting(false);

    if (!res.ok) {
      setServerError(res.error ?? 'Authentication failed');
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <AuthLayout>
      <div className="gdg-festive-card rounded-3xl shadow-md overflow-hidden">
        <GoogleColorBar />
        <div className="bg-[#D93829] px-6 py-7 text-white relative overflow-hidden flex items-center justify-between gap-4">
          <div className="relative z-10 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FBBC05] shrink-0" />
              <span>TechXmas 2026 &bull; Round 1 Portal</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Student Quiz Login</h1>
            <p className="text-red-50 text-xs sm:text-sm mt-1">
              Each team member logs in individually. Your 3 scores average into your Team Rank.
            </p>
          </div>
          <div className="hidden sm:flex items-center justify-center shrink-0 relative z-10">
            <GoogleChristmasTreeSvg className="w-24 h-24 drop-shadow-md" />
          </div>
          <Star
            aria-hidden="true"
            className="w-6 h-6 text-[#FBBC05] fill-[#FBBC05] opacity-80 absolute right-4 top-4 sm:hidden animate-pulse"
          />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-7 space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 flex items-start gap-2 text-xs font-semibold text-[#EA4335]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Registered Email Address <span className="text-[#EA4335]">*</span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="participant@college.edu"
              {...register('email')}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-medium text-[#202124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4285F4]/35 focus:border-[#4285F4] transition"
            />
            {errors.email && <p className="text-xs text-[#EA4335] mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password (Team ID) <span className="text-[#EA4335]">*</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice((v) => !v)}
                className="text-xs font-semibold text-[#4285F4] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your Team ID"
                {...register('password')}
                className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-200 bg-white font-mono text-sm font-bold text-[#202124] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4285F4]/35 focus:border-[#4285F4] transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-[#EA4335] mt-1">{errors.password.message}</p>}
          </div>

          {forgotNotice && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex items-start gap-2">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                Email-based password recovery will be enabled when backend authentication is connected.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-spring w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#4285F4] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                <span>Enter Quiz Lobby</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
