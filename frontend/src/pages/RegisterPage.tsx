import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import {
  CheckCircle2,
  Users,
  Sparkles,
  ArrowRight,
  Loader2,
  Home,
  User,
  FileText,
  GraduationCap,
  Mail,
  Crown,
  Gift,
  Send,
  Info,
} from 'lucide-react';

interface MemberFields {
  fullName: string;
  rollNumber: string;
  department: string;
  email: string;
}

const emptyMember = (): MemberFields => ({
  fullName: '',
  rollNumber: '',
  department: '',
  email: '',
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SNOWFLAKES = [
  { left: '8%', delay: '0s', duration: '12s', size: 'w-1.5 h-1.5' },
  { left: '22%', delay: '2s', duration: '14s', size: 'w-1 h-1' },
  { left: '38%', delay: '4s', duration: '11s', size: 'w-2 h-2' },
  { left: '55%', delay: '1s', duration: '15s', size: 'w-1.5 h-1.5' },
  { left: '72%', delay: '3s', duration: '13s', size: 'w-1 h-1' },
  { left: '89%', delay: '1.5s', duration: '12.5s', size: 'w-1.5 h-1.5' },
];

export function RegisterPage() {
  const [teamName, setTeamName] = useState('');
  const [teamLead, setTeamLead] = useState<MemberFields>(emptyMember);
  const [member1, setMember1] = useState<MemberFields>(emptyMember);
  const [member2, setMember2] = useState<MemberFields>(emptyMember);
  const [declaration, setDeclaration] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registeredTeam, setRegisteredTeam] = useState<{ teamCode: string; name: string } | null>(null);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!teamName.trim() || teamName.trim().length < 2) {
      errors.teamName = 'Team name is required (at least 2 characters).';
    }

    const validateMember = (prefix: string, m: MemberFields) => {
      if (!m.fullName.trim() || m.fullName.trim().length < 2) {
        errors[`${prefix}.fullName`] = 'Full name is required.';
      }
      if (!m.rollNumber.trim()) {
        errors[`${prefix}.rollNumber`] = 'Roll number is required.';
      }
      if (!m.department.trim()) {
        errors[`${prefix}.department`] = 'Department is required.';
      }
      if (!m.email.trim() || !EMAIL_REGEX.test(m.email.trim())) {
        errors[`${prefix}.email`] = 'Valid email address is required.';
      }
    };

    validateMember('teamLead', teamLead);
    validateMember('member1', member1);
    validateMember('member2', member2);

    const emails = [
      teamLead.email.trim().toLowerCase(),
      member1.email.trim().toLowerCase(),
      member2.email.trim().toLowerCase(),
    ].filter(Boolean);

    if (emails.length === 3 && new Set(emails).size !== 3) {
      errors.form = 'All three team members must have distinct email addresses.';
    }

    if (!declaration) {
      errors.declaration = 'You must accept the declaration before submitting.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        teamName: teamName.trim(),
        teamLead: {
          fullName: teamLead.fullName.trim(),
          rollNumber: teamLead.rollNumber.trim(),
          department: teamLead.department.trim(),
          email: teamLead.email.trim(),
        },
        member1: {
          fullName: member1.fullName.trim(),
          rollNumber: member1.rollNumber.trim(),
          department: member1.department.trim(),
          email: member1.email.trim(),
        },
        member2: {
          fullName: member2.fullName.trim(),
          rollNumber: member2.rollNumber.trim(),
          department: member2.department.trim(),
          email: member2.email.trim(),
        },
        declaration: true as const,
      };

      const res = await apiFetch<{ team: { teamCode: string; name: string } }>('/api/teams/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setRegisteredTeam(res.team);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (registeredTeam) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#060b18] px-4 py-16">
        <div className="festive-card max-w-lg w-full rounded-3xl p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9 text-emerald-400" />
          </div>
          <h1 className="font-display text-3xl font-bold text-amber-100 mb-2">
            Registration Confirmed!
          </h1>
          <p className="text-sm text-slate-300 mb-6">
            Your three-member team is registered for{' '}
            <strong className="text-amber-200">Christmas Quiz 2026</strong>.
          </p>

          <div className="rounded-2xl bg-white/5 border border-amber-500/30 p-5 mb-6 space-y-3 text-left">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Team Name</span>
              <span className="font-semibold text-white">{registeredTeam.name}</span>
            </div>
            <div className="h-px bg-amber-500/15" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Registration ID</span>
              <span className="font-mono font-bold text-amber-300 text-base">
                {registeredTeam.teamCode}
              </span>
            </div>
          </div>

          <Link
            to="/"
            className="gold-btn w-full py-3 px-6 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Home className="w-4 h-4" />
            <span>Return to Event Homepage</span>
          </Link>
        </div>
      </div>
    );
  }

  const renderMemberCard = (
    title: string,
    prefix: string,
    member: MemberFields,
    setMember: React.Dispatch<React.SetStateAction<MemberFields>>,
    variant: 'lead' | 'member1' | 'member2'
  ) => {
    const accent =
      variant === 'lead'
        ? {
            iconWrap: 'bg-amber-500/15 border-amber-400/45 text-amber-300',
            text: 'text-amber-200',
            line: 'from-amber-400/70 via-amber-400/20 to-transparent',
          }
        : variant === 'member1'
          ? {
              iconWrap: 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300',
              text: 'text-emerald-200',
              line: 'from-emerald-400/70 via-emerald-400/20 to-transparent',
            }
          : {
              iconWrap: 'bg-rose-500/15 border-rose-400/45 text-rose-300',
              text: 'text-rose-200',
              line: 'from-rose-400/70 via-rose-400/20 to-transparent',
            };

    return (
      <div className="space-y-4 pt-4 border-t-2 border-amber-500/20" style={{
        borderTopColor:
          variant === 'lead'
            ? 'rgba(251, 191, 36, 0.75)'
            : variant === 'member1'
              ? 'rgba(52, 211, 153, 0.75)'
              : 'rgba(251, 113, 133, 0.75)',
      }}>
        <div className="flex items-center justify-between">
          <h4 className={`text-base font-bold tracking-wide ${accent.text}`}>{title}</h4>
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
            {variant === 'lead' ? 'Captain' : 'Teammate'}
          </span>
        </div>

      <div className="space-y-3">
        <div>
          <input
            type="text"
            value={member.fullName}
            onChange={(e) => setMember({ ...member, fullName: e.target.value })}
            placeholder="Full Name"
            aria-label={`${title} Full Name`}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1326] border border-amber-500/25 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
          />
          {fieldErrors[`${prefix}.fullName`] && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors[`${prefix}.fullName`]}</p>
          )}
        </div>

        <div>
          <input
            type="text"
            value={member.rollNumber}
            onChange={(e) => setMember({ ...member, rollNumber: e.target.value })}
            placeholder="Roll Number"
            aria-label={`${title} Roll Number`}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1326] border border-amber-500/25 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
          />
          {fieldErrors[`${prefix}.rollNumber`] && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors[`${prefix}.rollNumber`]}</p>
          )}
        </div>

        <div>
          <input
            type="text"
            value={member.department}
            onChange={(e) => setMember({ ...member, department: e.target.value })}
            placeholder="Department"
            aria-label={`${title} Department`}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1326] border border-amber-500/25 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
          />
          {fieldErrors[`${prefix}.department`] && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors[`${prefix}.department`]}</p>
          )}
        </div>

        <div>
          <input
            type="email"
            value={member.email}
            onChange={(e) => setMember({ ...member, email: e.target.value })}
            placeholder="Email Address"
            aria-label={`${title} Email Address`}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1326] border border-amber-500/25 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
          />
          {fieldErrors[`${prefix}.email`] && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors[`${prefix}.email`]}</p>
          )}
        </div>
      </div>
    </div>
    );
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-transparent">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 15%, rgba(245, 158, 11, 0.16), transparent 40%), radial-gradient(circle at 75% 25%, rgba(251, 191, 36, 0.12), transparent 38%), radial-gradient(circle at 50% 85%, rgba(30, 58, 138, 0.3), transparent 55%)',
        }}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className={`snowflake absolute -top-4 rounded-full bg-white/70 blur-[0.3px] ${flake.size}`}
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
        {/* Hero Header */}
        <header className="text-center max-w-3xl mx-auto space-y-2">
          <p className="font-script text-2xl sm:text-3xl text-amber-100">Join the</p>
          <h1 className="font-display text-4xl sm:text-5xl font-black bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(245,158,11,0.35)]">
            Christmas Challenge!
          </h1>
          <p className="text-sm sm:text-base text-amber-100/90 font-medium">
            Three minds. One team. One exciting Christmas challenge.
          </p>
          <div className="pt-1 flex items-center justify-center gap-3 text-amber-400/60">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-400/60" />
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-400/60" />
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto pt-1">
            Register your three-member team for the Christmas Quiz 2026. Complete all required
            details carefully to secure your participation.
          </p>
        </header>

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-8"
        >
          {/* Card Title */}
          <div className="flex items-center justify-center border-b border-amber-500/20 pb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-100">
              Register Your Team
            </h2>
          </div>

          {(serverError || fieldErrors.form) && (
            <div className="p-4 rounded-2xl bg-rose-950/75 border border-rose-600/60 text-rose-200 text-sm">
              {serverError || fieldErrors.form}
            </div>
          )}

          {/* Step 1: Team Details */}
          <section className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-400 text-[#1e1304] font-bold text-xs flex items-center justify-center shrink-0">
                1
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white">Team Details</h3>
            </div>

            <div className="max-w-md">
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Enter Unique Team Name"
                aria-label="Team Name"
                className="w-full px-4 py-3 rounded-xl bg-[#070d1d] border border-amber-500/30 text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
              />
              {fieldErrors.teamName && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.teamName}</p>
              )}
            </div>
          </section>

          {/* Step 2: Meet Your Team (3 Columns) */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-amber-400 text-[#1e1304] font-bold text-xs flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white">Meet Your Team</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {renderMemberCard('Team Lead', 'teamLead', teamLead, setTeamLead, 'lead')}
              {renderMemberCard('Member 1', 'member1', member1, setMember1, 'member1')}
              {renderMemberCard('Member 2', 'member2', member2, setMember2, 'member2')}
            </div>
          </section>

          {/* Declaration */}
          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declaration}
                onChange={(e) => setDeclaration(e.target.checked)}
                className="mt-1 w-4 h-4 rounded accent-amber-400 cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                I confirm that all three team members belong to the same college and that the
                information provided is accurate. We agree to follow the event rules and
                regulations.
              </span>
            </label>
            {fieldErrors.declaration && (
              <p className="mt-2 text-xs text-rose-400">{fieldErrors.declaration}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex flex-col items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="gold-btn px-10 py-3.5 rounded-full font-bold text-base inline-flex items-center justify-center gap-2.5 transition disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <span>Submitting Registration...</span>
              ) : (
                <span>Register Your Team →</span>
              )}
            </button>
            <p className="text-xs text-slate-400">
              Please verify all details before submitting.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
