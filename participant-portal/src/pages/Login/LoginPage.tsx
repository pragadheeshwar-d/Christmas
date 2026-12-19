import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Clock,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Users,
} from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { GdgLogo, GoogleChristmasTreeSvg, GoogleColorBar } from '../../components/common/GdgLogo';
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column — Christmas Red Hero with Static GDG Pill & Registration Portal Colors */}
        <div className="lg:col-span-7 space-y-5 text-white">
          {/* Static, Straight, Horizontal GDG Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] text-xs md:text-sm font-bold text-[#202124] rotate-0">
            <GdgLogo className="w-5 h-5 shrink-0" />
            <span>
              Google Developer Group{' '}
              <span className="text-[#1A73E8]">on Campus &bull; KCE</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/30 text-xs font-extrabold uppercase tracking-wider text-white">
                ROUND 1: DEC 20 &bull; ONLINE
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-none drop-shadow-[0_2px_0_rgba(0,0,0,0.2)]">
                <span className="text-white">
                  TechXmas <span className="text-[#FFE7A5]">2026</span>
                </span>
              </h1>
              <p className="text-xl sm:text-2xl italic font-semibold text-[#FFE7A5] drop-shadow-[0_1px_0_rgba(0,0,0,0.18)]">
                Help Santa and Save Christmas
              </p>
            </div>

            <div className="hidden sm:flex items-center justify-center shrink-0">
              <GoogleChristmasTreeSvg className="w-28 h-28 md:w-32 md:h-32 drop-shadow-md" />
            </div>
          </div>

          {/* 3 Clear Scannable Event Detail Rows */}
          <div className="space-y-2.5 pt-1">
            <div className="p-3.5 rounded-2xl bg-white border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1A73E8] border border-[#202124]/20 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                  Round 1 Window
                </div>
                <div className="text-sm md:text-[15px] font-bold text-[#202124]">
                  Sunday, Dec 20 &bull; 12:00 AM &ndash; 11:59 PM
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-[#EA4335] border border-[#202124]/20 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                  Quiz Format
                </div>
                <div className="text-sm md:text-[15px] font-bold text-[#202124]">
                  30 Shuffled Questions &bull; 30 Seconds Per Question
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#34A853] border border-[#202124]/20 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                  Team Scoring
                </div>
                <div className="text-sm md:text-[15px] font-bold text-[#202124]">
                  Individual Login &bull; Score Averaged Across All 3 Members
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column — Tactile Outlined Student Quiz Login Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border-[1.5px] border-[#202124] shadow-[0_4px_0_#202124] rounded-2xl overflow-hidden">
            <GoogleColorBar fixed={false} />
            <div className="px-6 pt-5 pb-1">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-[#202124]">
                Student Quiz Login
              </h2>
              <p className="text-xs md:text-sm text-[#5F6368] mt-1">
                Sign in with your registered college email and Team ID.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4" noValidate>
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border-[1.5px] border-[#EA4335] px-4 py-2.5 flex items-start gap-2 text-xs md:text-sm font-semibold text-[#EA4335]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{serverError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs md:text-sm font-semibold text-[#202124] mb-1.5"
                >
                  Registered Email Address <span className="text-[#EA4335]">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="717825f101@kce.ac.in"
                  {...register('email')}
                  className="w-full h-11 px-4 rounded-xl border-[1.5px] border-[#202124]/30 bg-white text-sm md:text-[15px] font-medium text-[#202124] placeholder:text-slate-400 focus:outline-none focus:border-[#1A73E8] transition"
                />
                {errors.email && (
                  <p className="text-xs text-[#EA4335] mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs md:text-sm font-semibold text-[#202124]"
                  >
                    Password (Team ID) <span className="text-[#EA4335]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotNotice((v) => !v)}
                    className="text-xs md:text-sm font-semibold text-[#1A73E8] hover:underline cursor-pointer"
                  >
                    Forgot Team ID?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your Team ID"
                    {...register('password')}
                    className="w-full h-11 px-4 pr-11 rounded-xl border-[1.5px] border-[#202124]/30 bg-white font-mono text-sm md:text-[15px] font-bold text-[#202124] placeholder:text-slate-400 focus:outline-none focus:border-[#1A73E8] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-[#EA4335] mt-1">{errors.password.message}</p>
                )}
              </div>

              {forgotNotice && (
                <div className="rounded-xl bg-[#FAF8F5] border border-[#202124]/20 p-3 text-xs md:text-sm text-[#5F6368] flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#5F6368] shrink-0 mt-0.5" />
                  <span>
                    Use the Team ID from your registration receipt, or contact{' '}
                    <strong className="text-[#202124]">gdgoc@kce.ac.in</strong>.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-60 text-white font-semibold text-sm md:text-[15px] border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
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
        </div>
      </div>
    </AuthLayout>
  );
}
