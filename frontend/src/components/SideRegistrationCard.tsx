import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Gift,
  Mail,
  Receipt,
  RotateCcw,
  Snowflake,
  User,
} from 'lucide-react';
import { apiFetch } from '../services/api';
import { GoogleColorBar, HollyCornerAccent } from './FestiveDecorations';
import { HorizontalProgressSweep } from './MotionPrimitives';

export interface MemberFields {
  fullName: string;
  rollNumber: string;
  department: string;
  email: string;
}

export interface RegisteredParticipantQr {
  id: string;
  fullName: string;
  email: string;
  isCaptain: boolean;
  qrToken: string | null;
  qrDataUrl: string | null;
}

export interface EmailDeliverySummary {
  templateKey: string;
  status: 'sent' | 'partial' | 'skipped' | 'failed';
  sentCount: number;
  totalCount: number;
  recipients: Array<{
    email: string;
    fullName: string;
    qrToken: string;
    status: 'SENT' | 'SKIPPED' | 'FAILED';
    error?: string;
  }>;
}

export interface RegisteredTeamData {
  teamCode: string;
  name: string;
  teamLead: MemberFields;
  member1: MemberFields;
  member2: MemberFields;
  registeredAt: string;
  members?: RegisteredParticipantQr[];
  emailDelivery?: EmailDeliverySummary;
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

  const colors = ['#DC2626', '#4285F4', '#FBBC05', '#34A853', '#FFFFFF', '#38BDF8'];

  confetti({
    particleCount: 85,
    spread: 78,
    origin: { y: 0.6 },
    colors,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 55,
      origin: { x: 0.1, y: 0.65 },
      colors,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 55,
      origin: { x: 0.9, y: 0.65 },
      colors,
    });
  }, 180);
}

const stepSlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 70 : -70,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -70 : 70,
  }),
};

export function SideRegistrationCard({
  onSuccess,
  completedTeam,
  onViewReceipt,
  onResetRegistration,
  isClosed = false,
}: {
  onSuccess: (data: RegisteredTeamData) => void;
  completedTeam?: RegisteredTeamData | null;
  onViewReceipt?: () => void;
  onResetRegistration?: () => void;
  isClosed?: boolean;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState(1);

  const [teamName, setTeamName] = useState('');
  const [teamLead, setTeamLead] = useState<MemberFields>(emptyMember);
  const [member1, setMember1] = useState<MemberFields>(emptyMember);
  const [member2, setMember2] = useState<MemberFields>(emptyMember);
  const [declaration, setDeclaration] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (key: string) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const isFieldValid = (key: string, value: string, isEmail = false): boolean => {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (key === 'teamName' || key.endsWith('.fullName')) return trimmed.length >= 2;
    if (isEmail) return EMAIL_REGEX.test(trimmed);
    return trimmed.length >= 1;
  };

  const validateMember = (prefix: string, m: MemberFields, errors: Record<string, string>) => {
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

  const validateStep = (targetStep: 1 | 2 | 3): boolean => {
    const errors: Record<string, string> = {};

    if (targetStep === 1) {
      if (!teamName.trim() || teamName.trim().length < 2) {
        errors.teamName = 'Team name is required (at least 2 characters).';
      }
      validateMember('teamLead', teamLead, errors);
    } else if (targetStep === 2) {
      validateMember('member1', member1, errors);
    } else if (targetStep === 3) {
      validateMember('member2', member2, errors);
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
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    setServerError('');
    if (step === 1 && validateStep(1)) {
      setDirection(1);
      setStep(2);
    } else if (step === 2 && validateStep(2)) {
      setDirection(1);
      setStep(3);
    }
  };

  const handleBack = () => {
    setServerError('');
    setFieldErrors({});
    setDirection(-1);
    setStep((s) => (s === 3 ? 2 : 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || isClosed) return;
    if (step < 3) {
      handleNext();
      return;
    }

    setServerError('');
    if (!validateStep(3)) return;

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

      const res = await apiFetch<{
        team: {
          teamCode: string;
          name: string;
          members?: RegisteredParticipantQr[];
        };
        emailDelivery?: EmailDeliverySummary;
      }>('/api/teams/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      fireFestiveConfetti();
      onSuccess({
        teamCode: res.team.teamCode,
        name: res.team.name,
        teamLead: payload.teamLead,
        member1: payload.member1,
        member2: payload.member2,
        registeredAt: new Date().toISOString(),
        members: res.team.members,
        emailDelivery: res.emailDelivery,
      });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderMemberFields = (
    prefix: string,
    member: MemberFields,
    setMember: React.Dispatch<React.SetStateAction<MemberFields>>
  ) => {
    const departments = ['CSE', 'IT', 'CY', 'AD', 'ECE', 'EEE', 'VLSI', 'CIVIL', 'MECH'];
    const fields: Array<{
      key: keyof MemberFields;
      label: string;
      placeholder: string;
      type: string;
      autoComplete?: string;
    }> = [
      { key: 'fullName', label: 'Full Name', placeholder: 'Full Name', type: 'text', autoComplete: 'name' },
      { key: 'rollNumber', label: 'Roll Number', placeholder: 'Roll Number', type: 'text' },
      { key: 'department', label: 'Department', placeholder: 'Department', type: 'select' },
      { key: 'email', label: 'Email Address', placeholder: 'Email Address', type: 'email', autoComplete: 'email' },
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {fields.map((f) => {
          const fieldKey = `${prefix}.${f.key}`;
          const inputId = `side-${prefix}-${f.key}`;
          const errorId = `${inputId}-error`;
          const err = fieldErrors[fieldKey];
          const valid = isFieldValid(fieldKey, member[f.key], f.type === 'email');

          return (
            <div key={f.key} className={f.key === 'fullName' || f.key === 'email' ? 'sm:col-span-2' : ''}>
              <label htmlFor={inputId} className="block text-xs font-bold text-[#1E1E1E] mb-1">
                {f.label} <span className="text-[#EA4335]" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                {f.type === 'select' ? (
                  <select
                    id={inputId}
                    name={fieldKey}
                    required
                    value={member[f.key]}
                    onChange={(e) => {
                      setMember({ ...member, [f.key]: e.target.value });
                      clearFieldError(fieldKey);
                    }}
                    aria-invalid={Boolean(err)}
                    aria-describedby={err ? errorId : undefined}
                    className={`w-full px-3.5 py-2.5 pr-9 rounded-xl bg-[#F0F0F0]/60 border-[1.5px] text-sm transition focus:outline-none focus:ring-2 focus:bg-white cursor-pointer ${
                      member[f.key] ? 'text-[#1E1E1E]' : 'text-[#434343]/70'
                    } ${
                      err
                        ? 'border-[#EA4335] focus:border-[#EA4335] focus:ring-[#F8D8D8]'
                        : valid
                          ? 'border-[#34A853] focus:border-[#4285F4] focus:ring-[#C3ECF6]'
                          : 'border-[#1E1E1E]/35 focus:border-[#4285F4] focus:ring-[#C3ECF6]'
                    }`}
                  >
                    <option value="">{f.placeholder}</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept} className="text-slate-900">
                        {dept}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={inputId}
                    name={fieldKey}
                    type={f.type}
                    required
                    autoComplete={f.autoComplete}
                    autoCapitalize={f.type === 'email' ? 'none' : undefined}
                    spellCheck={f.type === 'email' ? false : undefined}
                    value={member[f.key]}
                    onChange={(e) => {
                      setMember({ ...member, [f.key]: e.target.value });
                      clearFieldError(fieldKey);
                    }}
                    placeholder={f.placeholder}
                    aria-invalid={Boolean(err)}
                    aria-describedby={err ? errorId : undefined}
                    className={`w-full px-3.5 py-2.5 pr-9 rounded-xl bg-[#F0F0F0]/60 border-[1.5px] text-[#1E1E1E] text-sm placeholder:text-[#434343]/60 transition focus:outline-none focus:ring-2 focus:bg-white ${
                      err
                        ? 'border-[#EA4335] focus:border-[#EA4335] focus:ring-[#F8D8D8]'
                        : valid
                          ? 'border-[#34A853] focus:border-[#4285F4] focus:ring-[#C3ECF6]'
                          : 'border-[#1E1E1E]/35 focus:border-[#4285F4] focus:ring-[#C3ECF6]'
                    }`}
                  />
                )}
                {valid && !err && f.type !== 'select' && (
                  <CheckCircle2
                    aria-hidden="true"
                    className="w-4 h-4 text-[#34A853] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                )}
              </div>
              {err && (
                <p id={errorId} className="mt-1 text-xs font-semibold text-[#EA4335]">
                  {err}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const handleResetAll = () => {
    setTeamName('');
    setTeamLead(emptyMember());
    setMember1(emptyMember());
    setMember2(emptyMember());
    setDeclaration(false);
    setFieldErrors({});
    setServerError('');
    setDirection(-1);
    setStep(1);
    onResetRegistration?.();
  };

  const progressWidth = step === 1 ? '33.33%' : step === 2 ? '66.66%' : '100%';

  return (
    <motion.div
      id="register"
      initial={{ opacity: 0, x: 65 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 18 }}
      className="gdg-card rounded-3xl overflow-hidden relative scroll-mt-24"
    >
      <GoogleColorBar />
      <HorizontalProgressSweep active={submitting} />
      <HollyCornerAccent className="absolute top-3 right-3 z-10" />

      <AnimatePresence mode="wait">
        {isClosed ? (
          <motion.div
            key="closed-view"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18 }}
            className="p-6 sm:p-8 lg:p-10 text-center space-y-5"
          >
            <div className="w-16 h-16 rounded-2xl bg-red-50 border-[1.5px] border-[#EA4335] text-[#C81E1E] flex items-center justify-center mx-auto shadow-sm">
              <Clock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#C81E1E] font-mono-code text-[11px] font-extrabold uppercase tracking-wider">
                Registration Closed
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1E1E]">
                Registrations Are Now Closed
              </h2>
              <p className="text-sm text-[#434343] max-w-md mx-auto leading-relaxed">
                Thank you for the amazing response! Round 1 (Online Quiz) opens{' '}
                <strong className="text-[#1E1E1E]">
                  Sunday, Dec 20 (12:00 AM &ndash; 11:59 PM)
                </strong>
                .
              </p>
            </div>

            {completedTeam && (
              <div className="pt-1">
                <motion.button
                  type="button"
                  onClick={() => onViewReceipt?.()}
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  className="ice-btn py-3 px-6 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Receipt className="w-4 h-4 text-[#4285F4]" />
                  <span>View Receipt ({completedTeam.teamCode})</span>
                </motion.button>
              </div>
            )}

            <div className="pt-3 border-t border-sky-100 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <Mail className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
              <span>Need help? Support:</span>
              <a
                href="mailto:gdgoc@kce.ac.in"
                className="font-bold text-[#1967D2] hover:underline"
              >
                gdgoc@kce.ac.in
              </a>
            </div>
          </motion.div>
        ) : completedTeam ? (
          <motion.div
            key="completed-view"
            initial={{ opacity: 0, x: 55 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -55 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18 }}
            className="p-6 sm:p-8 lg:p-10 text-center space-y-6"
          >
            {/* Animated Google Green Circular Checkmark */}
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.08 }}
              className="w-20 h-20 rounded-full bg-[#34A853] text-white flex items-center justify-center mx-auto shadow-[0_14px_30px_-6px_rgba(52,168,83,0.55)] ring-8 ring-[#34A853]/15"
            >
              <Check className="w-10 h-10 stroke-[3]" />
            </motion.div>

            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Team Registered Successfully!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                Your squad is confirmed for TechXmas 2026 by GDGoC KCE — Help Santa and Save Christmas!
              </p>
            </div>

            {/* Compact Summary Pill */}
            <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 px-5 py-3 rounded-2xl bg-[#F0F0F0] border-[1.5px] border-[#1E1E1E]">
              <span className="font-extrabold text-sm text-[#1E1E1E]">
                {completedTeam.name}
              </span>
              <span className="hidden sm:inline text-[#1E1E1E]/40">&bull;</span>
              <span className="font-mono-code font-bold text-sm text-[#1E1E1E] bg-[#C3ECF6] px-2.5 py-0.5 rounded-lg border border-[#1E1E1E]">
                {completedTeam.teamCode}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <motion.button
                type="button"
                onClick={handleResetAll}
                whileTap={{ scale: 0.97 }}
                className="gdg-btn-primary flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Register Another Team</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => onViewReceipt?.()}
                whileTap={{ scale: 0.97 }}
                className="gdg-btn-secondary flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-[#4285F4]" />
                <span>View Receipt</span>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="registration-form"
            initial={{ opacity: 0, x: -45 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 45 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18 }}
            onSubmit={handleSubmit}
            noValidate
            className="p-5 sm:p-7 lg:p-8 space-y-4 sm:space-y-5"
          >
        {/* Card Header */}
        <div className="pr-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8D8D8] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[11px] font-bold uppercase tracking-wider mb-2">
            <Gift className="w-3.5 h-3.5 text-[#EA4335]" />
            <span>Free Team Registration</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[#1E1E1E]">
            Register Your Squad
          </h2>
          <p className="text-xs text-[#434343] mt-0.5 font-medium">
            Step {step} of 3 &bull;{' '}
            {step === 1
              ? 'Team Name & Captain'
              : step === 2
                ? 'Teammate 1 Details'
                : 'Teammate 2 & Confirm'}
          </p>
        </div>

        {/* Google 4-Color Horizontal Step Progress Bar */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-[#F0F0F0] border border-[#1E1E1E]/25 overflow-hidden">
            <motion.div
              animate={{ width: progressWidth }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="h-full google-bar rounded-full"
            />
          </div>
          <div className="flex justify-between font-mono-code text-[10px] sm:text-[11px] font-bold text-[#434343]">
            <span className={step >= 1 ? 'text-[#4285F4]' : ''}>1. Team &amp; Lead</span>
            <span className={step >= 2 ? 'text-[#F9AB00]' : ''}>2. Member 1</span>
            <span className={step >= 3 ? 'text-[#34A853]' : ''}>3. Member 2</span>
          </div>
        </div>

        {(serverError || fieldErrors.form) && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-[#F8D8D8] border-[1.5px] border-[#EA4335] text-[#1E1E1E] text-xs sm:text-sm font-medium flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-[#EA4335]" />
            <span>{serverError || fieldErrors.form}</span>
          </div>
        )}

        {/* Horizontal Sliding Multi-Step Content */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 1 && (
              <motion.div
                key="step-1"
                custom={direction}
                variants={stepSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="side-teamName" className="block text-xs font-bold text-[#1E1E1E] mb-1">
                    Team Name <span className="text-[#EA4335]" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="side-teamName"
                      name="teamName"
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => {
                        setTeamName(e.target.value);
                        clearFieldError('teamName');
                      }}
                      placeholder="Team Name"
                      aria-invalid={Boolean(fieldErrors.teamName)}
                      className={`w-full px-3.5 py-2.5 pr-9 rounded-xl bg-[#F0F0F0]/60 border-[1.5px] text-[#1E1E1E] text-sm placeholder:text-[#434343]/60 transition focus:outline-none focus:ring-2 focus:bg-white ${
                        fieldErrors.teamName
                          ? 'border-[#EA4335] focus:border-[#EA4335] focus:ring-[#F8D8D8]'
                          : isFieldValid('teamName', teamName)
                            ? 'border-[#34A853] focus:border-[#4285F4] focus:ring-[#C3ECF6]'
                            : 'border-[#1E1E1E]/35 focus:border-[#4285F4] focus:ring-[#C3ECF6]'
                      }`}
                    />
                    {isFieldValid('teamName', teamName) && !fieldErrors.teamName && (
                      <CheckCircle2 className="w-4 h-4 text-[#34A853] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                  {fieldErrors.teamName && (
                    <p className="mt-1 text-xs font-semibold text-[#EA4335]">{fieldErrors.teamName}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#1E1E1E]/15">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[#4285F4] border border-[#1E1E1E] text-white flex items-center justify-center">
                        <Crown className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-extrabold text-[#1E1E1E]">Team Lead</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C3ECF6] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[10px] font-bold uppercase">
                      Captain
                    </span>
                  </div>
                  {renderMemberFields('teamLead', teamLead, setTeamLead)}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                custom={direction}
                variants={stepSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#1E1E1E]/15">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#F9AB00] border border-[#1E1E1E] text-[#1E1E1E] flex items-center justify-center">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-extrabold text-[#1E1E1E]">Member 1</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFE7A5] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[10px] font-bold uppercase">
                    Teammate
                  </span>
                </div>
                {renderMemberFields('member1', member1, setMember1)}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                custom={direction}
                variants={stepSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#1E1E1E]/15">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#34A853] border border-[#1E1E1E] text-white flex items-center justify-center">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-extrabold text-[#1E1E1E]">Member 2</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#CCF6C5] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[10px] font-bold uppercase">
                    Teammate
                  </span>
                </div>

                {renderMemberFields('member2', member2, setMember2)}

                <div className="p-3.5 rounded-xl bg-[#C3ECF6]/55 border-[1.5px] border-[#1E1E1E]">
                  <label htmlFor="side-declaration" className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      id="side-declaration"
                      name="declaration"
                      type="checkbox"
                      checked={declaration}
                      onChange={(e) => {
                        setDeclaration(e.target.checked);
                        clearFieldError('declaration');
                      }}
                      className="mt-0.5 w-4 h-4 rounded accent-[#4285F4] cursor-pointer shrink-0"
                    />
                    <span className="text-xs text-[#1E1E1E] leading-relaxed font-medium">
                      I confirm that all three team members belong to the same college and that the
                      information provided is accurate. We agree to follow the event rules and
                      regulations.
                    </span>
                  </label>
                  {fieldErrors.declaration && (
                    <p className="mt-1.5 text-xs font-semibold text-[#EA4335]">
                      {fieldErrors.declaration}
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation / Submit Buttons */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {step > 1 ? (
            <motion.button
              type="button"
              onClick={handleBack}
              whileTap={{ scale: 0.97 }}
              className="gdg-btn-secondary px-5 py-3 rounded-full font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </motion.button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <motion.button
              type="button"
              onClick={handleNext}
              whileTap={{ scale: 0.97 }}
              className="gdg-btn-primary px-7 py-3 rounded-full font-bold text-sm inline-flex items-center gap-2 cursor-pointer ml-auto"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          ) : (
            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={submitting ? undefined : { scale: 0.97 }}
              className="gdg-btn-primary px-7 py-3 rounded-full font-bold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-70 ml-auto"
            >
              {submitting ? (
                <>
                  <Snowflake className="w-4 h-4 animate-spin" />
                  <span>Generating Pass...</span>
                </>
              ) : (
                <>
                  <span>Register Your Team</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          )}
        </div>

        <div className="pt-3 border-t border-[#1E1E1E]/15 flex items-center justify-center gap-1.5 text-xs text-[#434343]">
          <Mail className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
          <span>Support:</span>
          <a
            href="mailto:gdgoc@kce.ac.in"
            className="font-bold text-[#4285F4] hover:underline"
          >
            gdgoc@kce.ac.in
          </a>
        </div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
