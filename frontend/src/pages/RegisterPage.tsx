import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { apiFetch } from '../services/api';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Crown,
  Gift,
  Snowflake,
  Sparkles,
  User,
} from 'lucide-react';
import {
  FloatingChristmasElements,
  GoogleColorBar,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';
import { HorizontalProgressSweep } from '../components/MotionPrimitives';
import { RegistrationReceipt } from '../components/RegistrationReceipt';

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

const EMAIL_REGEX = /^[^\s@]+@kce\.ac\.in$/i;

function fireFestiveConfetti() {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const colors = ['#EA4335', '#4285F4', '#FBBC05', '#34A853', '#FFFFFF', '#38BDF8'];

  confetti({
    particleCount: 80,
    spread: 75,
    origin: { y: 0.6 },
    colors,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 55,
      origin: { x: 0.08, y: 0.65 },
      colors,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 55,
      origin: { x: 0.92, y: 0.65 },
      colors,
    });
  }, 180);
}

export function RegisterPage() {
  const [teamName, setTeamName] = useState('');
  const [teamLead, setTeamLead] = useState<MemberFields>(emptyMember);
  const [member1, setMember1] = useState<MemberFields>(emptyMember);
  const [member2, setMember2] = useState<MemberFields>(emptyMember);
  const [declaration, setDeclaration] = useState(false);

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [initialSweep, setInitialSweep] = useState(true);
  const [registeredTeam, setRegisteredTeam] = useState<{
    teamCode: string;
    name: string;
    teamLead: MemberFields;
    member1: MemberFields;
    member2: MemberFields;
    registeredAt: string;
  } | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setInitialSweep(false), 850);
    return () => window.clearTimeout(t);
  }, []);

  const markTouched = (key: string) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const isFieldValid = (key: string, value: string, isEmail = false): boolean => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (key === 'teamName' || key.endsWith('.fullName')) return trimmed.length >= 2;
    if (isEmail) return EMAIL_REGEX.test(trimmed);
    return trimmed.length >= 1;
  };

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
        errors[`${prefix}.email`] = 'Valid @kce.ac.in email address is required.';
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

      fireFestiveConfetti();
      setRegisteredTeam({
        teamCode: res.team.teamCode,
        name: res.team.name,
        teamLead: payload.teamLead,
        member1: payload.member1,
        member2: payload.member2,
        registeredAt: new Date().toISOString(),
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (registeredTeam) {
    return (
      <RegistrationReceipt
        teamCode={registeredTeam.teamCode}
        teamName={registeredTeam.name}
        teamLead={registeredTeam.teamLead}
        member1={registeredTeam.member1}
        member2={registeredTeam.member2}
        registeredAt={registeredTeam.registeredAt}
      />
    );
  }

  const renderMemberCard = (
    title: string,
    prefix: string,
    member: MemberFields,
    setMember: React.Dispatch<React.SetStateAction<MemberFields>>,
    variant: 'lead' | 'member1' | 'member2',
    index: number
  ) => {
    const config =
      variant === 'lead'
        ? {
            topColor: '#4285F4',
            badgeBg: 'bg-[#4285F4]/12 text-[#1967D2] border-[#4285F4]/30',
            role: 'CAPTAIN',
            Icon: Crown,
          }
        : variant === 'member1'
          ? {
              topColor: '#FBBC05',
              badgeBg: 'bg-[#FBBC05]/18 text-[#B06000] border-[#FBBC05]/40',
              role: 'TEAMMATE',
              Icon: User,
            }
          : {
              topColor: '#34A853',
              badgeBg: 'bg-[#34A853]/15 text-[#1E8E3E] border-[#34A853]/30',
              role: 'TEAMMATE',
              Icon: User,
            };

    const RoleIcon = config.Icon;

    const fields: Array<{
      key: keyof MemberFields;
      label: string;
      placeholder: string;
      type: string;
      autoComplete?: string;
    }> = [
      {
        key: 'fullName',
        label: 'Full Name',
        placeholder: 'Full Name',
        type: 'text',
        autoComplete: 'name',
      },
      {
        key: 'rollNumber',
        label: 'Roll Number',
        placeholder: 'Roll Number',
        type: 'text',
      },
      {
        key: 'department',
        label: 'Department',
        placeholder: 'Department',
        type: 'text',
      },
      {
        key: 'email',
        label: 'Email Address',
        placeholder: 'Email Address',
        type: 'email',
        autoComplete: 'email',
      },
    ];

    return (
      <motion.div
        initial={{ opacity: 0, x: 55 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.16 + index * 0.09 }}
        className="frost-card rounded-2xl overflow-hidden flex flex-col"
        style={{ borderTopWidth: '4px', borderTopColor: config.topColor }}
      >
        <div className="p-5 sm:p-6 space-y-4 flex-1">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-sky-100">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs"
                style={{ backgroundColor: config.topColor }}
              >
                <RoleIcon className="w-4 h-4" />
              </div>
              <h4 className="text-base font-extrabold text-slate-900">{title}</h4>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${config.badgeBg}`}
            >
              {config.role}
            </span>
          </div>

          <div className="space-y-3.5">
            {fields.map((f) => {
              const fieldKey = `${prefix}.${f.key}`;
              const inputId = `${prefix}-${f.key}`;
              const errorId = `${inputId}-error`;
              const err = fieldErrors[fieldKey];
              const valid = isFieldValid(fieldKey, member[f.key], f.type === 'email');
              const showValid = valid && !err;

              return (
                <div key={f.key}>
                  <label
                    htmlFor={inputId}
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {f.label} <span className="text-[#EA4335]" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={inputId}
                      name={fieldKey}
                      type={f.type}
                      required
                      autoComplete={f.autoComplete}
                      autoCapitalize={f.type === 'email' ? 'none' : undefined}
                      spellCheck={f.type === 'email' ? false : undefined}
                      value={member[f.key]}
                      onBlur={() => markTouched(fieldKey)}
                      onChange={(e) => {
                        setMember({ ...member, [f.key]: e.target.value });
                        if (fieldErrors[fieldKey]) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next[fieldKey];
                            return next;
                          });
                        }
                      }}
                      placeholder={f.placeholder}
                      aria-invalid={Boolean(err)}
                      aria-describedby={err ? errorId : undefined}
                      className={`w-full px-3.5 py-2.5 pr-9 rounded-xl bg-white border text-slate-900 text-sm placeholder:text-slate-400 transition focus:outline-none focus:ring-4 ${
                        err
                          ? 'border-[#EA4335] focus:border-[#EA4335] focus:ring-red-100'
                          : showValid
                            ? 'border-[#34A853] focus:border-[#38BDF8] focus:ring-sky-100'
                            : 'border-sky-200 focus:border-[#38BDF8] focus:ring-sky-100'
                      }`}
                    />
                    {showValid && (
                      <CheckCircle2
                        aria-hidden="true"
                        className="w-4 h-4 text-[#34A853] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    )}
                    {err && (touched[fieldKey] || true) && (
                      <AlertCircle
                        aria-hidden="true"
                        className="w-4 h-4 text-[#EA4335] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    )}
                  </div>
                  {err && (
                    <p id={errorId} className="mt-1 text-xs font-medium text-[#D92626] flex items-center gap-1">
                      <span>{err}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="relative overflow-hidden pb-16">
      {/* Bright Crimson Hero Header */}
      <section className="relative bg-gradient-to-br from-[#D92626] via-[#EA4335] to-[#B91C1C] text-white pt-10 pb-20 sm:pt-14 sm:pb-24 overflow-hidden">
        <FloatingChristmasElements variant="hero" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-2.5">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18 }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-extrabold shadow-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
            <span>TechXmas 2026 · by GDGoC KCE</span>
          </motion.div>

          <div className="flex items-center justify-center gap-3">
            <AnimatedChristmasTree size="compact" />
            <div className="text-left">
              <motion.p
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 95, damping: 18, delay: 0.06 }}
                className="font-script text-2xl sm:text-3xl text-[#FEF08A] leading-none"
              >
                Join the
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, x: 35 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 95, damping: 18, delay: 0.1 }}
                className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white"
              >
                TechXmas 2026!
              </motion.h1>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18, delay: 0.14 }}
            className="text-sm sm:text-base text-rose-50 max-w-xl mx-auto"
          >
            Help Santa and Save Christmas. Complete all required details carefully to receive your official
            TechXmas 2026 · by GDGoC KCE Registration Receipt.
          </motion.p>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <SnowWaveDivider fill="#F8FAFC" />
        </div>
      </section>

      {/* Main Registration Form Container (Slides in Horizontally) */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 -mt-6 sm:-mt-8">
        <motion.form
          initial={{ opacity: 0, x: 75 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          onSubmit={handleSubmit}
          noValidate
          className="frost-card rounded-3xl overflow-hidden"
        >
          <GoogleColorBar />
          <HorizontalProgressSweep active={initialSweep || submitting} />

          <div className="p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-100 pb-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Register Your Team
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  All fields are mandatory for team verification.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold self-start sm:self-center">
                <Gift className="w-3.5 h-3.5 text-[#EA4335]" />
                <span>Free Campus Entry</span>
              </div>
            </div>

            {(serverError || fieldErrors.form) && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-red-50 border border-red-200 text-[#B91C1C] text-sm font-medium flex items-center gap-2.5"
              >
                <AlertCircle className="w-5 h-5 shrink-0 text-[#EA4335]" />
                <span>{serverError || fieldErrors.form}</span>
              </div>
            )}

            {/* Step 1: Team Details (Horizontal Slide-In) */}
            <motion.section
              initial={{ opacity: 0, x: 45 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 95, damping: 18, delay: 0.08 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#4285F4] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                  1
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Team Details
                </h3>
              </div>

              <div className="max-w-md">
                <label
                  htmlFor="teamName"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Team Name <span className="text-[#EA4335]" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    id="teamName"
                    name="teamName"
                    type="text"
                    required
                    value={teamName}
                    onBlur={() => markTouched('teamName')}
                    onChange={(e) => {
                      setTeamName(e.target.value);
                      if (fieldErrors.teamName) {
                        setFieldErrors((prev) => {
                          const next = { ...prev };
                          delete next.teamName;
                          return next;
                        });
                      }
                    }}
                    placeholder="Enter Unique Team Name"
                    aria-invalid={Boolean(fieldErrors.teamName)}
                    aria-describedby={fieldErrors.teamName ? 'teamName-error' : undefined}
                    className={`w-full px-4 py-3 pr-10 rounded-xl bg-white border text-slate-900 text-sm placeholder:text-slate-400 transition focus:outline-none focus:ring-4 ${
                      fieldErrors.teamName
                        ? 'border-[#EA4335] focus:border-[#EA4335] focus:ring-red-100'
                        : isFieldValid('teamName', teamName)
                          ? 'border-[#34A853] focus:border-[#38BDF8] focus:ring-sky-100'
                          : 'border-sky-200 focus:border-[#38BDF8] focus:ring-sky-100'
                    }`}
                  />
                  {isFieldValid('teamName', teamName) && !fieldErrors.teamName && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="w-4 h-4 text-[#34A853] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                  )}
                </div>
                {fieldErrors.teamName && (
                  <p id="teamName-error" className="mt-1.5 text-xs font-medium text-[#D92626]">
                    {fieldErrors.teamName}
                  </p>
                )}
              </div>
            </motion.section>

            {/* Step 2: Meet Your Team (3 Columns) */}
            <section className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#EA4335] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                  2
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Meet Your Team
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {renderMemberCard('Team Lead', 'teamLead', teamLead, setTeamLead, 'lead', 0)}
                {renderMemberCard('Member 1', 'member1', member1, setMember1, 'member1', 1)}
                {renderMemberCard('Member 2', 'member2', member2, setMember2, 'member2', 2)}
              </div>
            </section>

            {/* Declaration */}
            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/80 border border-sky-200/80">
              <label
                htmlFor="declaration-checkbox"
                className="flex items-start gap-3 cursor-pointer"
              >
                <input
                  id="declaration-checkbox"
                  name="declaration"
                  type="checkbox"
                  checked={declaration}
                  onChange={(e) => {
                    setDeclaration(e.target.checked);
                    if (fieldErrors.declaration) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.declaration;
                        return next;
                      });
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.declaration)}
                  aria-describedby={fieldErrors.declaration ? 'declaration-error' : undefined}
                  className="mt-0.5 w-4 h-4 rounded accent-[#D92626] cursor-pointer shrink-0"
                />
                <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  I confirm that all three team members belong to the same college and that the
                  information provided is accurate. We agree to follow the event rules and
                  regulations.
                </span>
              </label>
              {fieldErrors.declaration && (
                <p id="declaration-error" className="mt-2 text-xs font-medium text-[#D92626]">
                  {fieldErrors.declaration}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={submitting ? undefined : { y: -2, scale: 1.02 }}
                whileTap={submitting ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className="crimson-btn px-10 py-4 rounded-full font-extrabold text-base inline-flex items-center justify-center gap-2.5 disabled:opacity-70 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Snowflake className="w-5 h-5 animate-spin" />
                    <span>Generating Official Pass...</span>
                  </>
                ) : (
                  <>
                    <span>Register Your Team</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
              <p className="text-xs text-slate-500">
                Please verify all details before submitting.
              </p>
            </div>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
