import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Sparkles,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';
import { WHATSAPP_CHANNEL_URL } from './Round1StandingsCard';

const ROUND2_START_MS = new Date('2026-12-25T00:00:00+05:30').getTime();
const ROUND2_END_MS = new Date('2026-12-25T23:59:59+05:30').getTime();

const STEPS = [
  {
    num: 1,
    badgeBg: 'bg-[#4285F4] text-white',
    title: 'Create with Nano Banana',
    desc: 'Collaborate with your squad to generate your best festive TechXmas visual using Nano Banana.',
    icon: Sparkles,
  },
  {
    num: 2,
    badgeBg: 'bg-[#EA4335] text-white',
    title: 'Mandatory All-Member Upload',
    desc: 'Once your team finalizes its best image, ALL members of the squad must individually upload that exact entry on this portal before 11:59 PM IST on Dec 25.',
    icon: Users,
  },
  {
    num: 3,
    badgeBg: 'bg-[#34A853] text-white',
    title: 'Stay Connected on WhatsApp',
    desc: 'Join the official WhatsApp Channel for live prompt drops, verification status, and final winner announcements.',
    icon: MessageCircle,
  },
];

export function Round2PortalSection() {
  const now = Date.now();
  const isActuallyLive = now >= ROUND2_START_MS && now <= ROUND2_END_MS;
  const [previewLiveForm, setPreviewLiveForm] = useState(false);
  const formOpen = isActuallyLive || previewLiveForm;

  const [teamQuery, setTeamQuery] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [promptTitle, setPromptTitle] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please upload a PNG, JPG, or WEBP image.');
      return;
    }
    setError('');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamQuery.trim() || !fullName.trim() || !email.trim() || !promptTitle.trim() || !previewUrl) {
      setError('Please fill in all fields and attach your Nano Banana image.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section id="round2-portal" className="py-16 sm:py-24 bg-[#F8F9FA] scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header + Official Notice Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.35 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E8F0FE] text-[#1A73E8] text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ROUND 2 ONLINE FINALE</span>
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202124] tracking-tight">
            Nano Banana AI Challenge &amp; Submission Portal
          </h2>
          <div className="p-3.5 rounded-2xl bg-white border border-[#DADCE0] text-xs sm:text-sm font-medium text-[#202124] shadow-2xs">
            Rescheduled to <strong>Friday, Dec 25, 2026 (12:00 AM &ndash; 11:59 PM IST)</strong> &bull;{' '}
            <span className="text-[#1A73E8] font-semibold">100% Online Mode</span> so shortlisted
            students can participate seamlessly alongside academic schedules.
          </div>
        </motion.div>

        {/* 3 Animated How-It-Works Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((st, idx) => {
            const Icon = st.icon;
            return (
              <motion.div
                key={st.num}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                className="bg-white border border-[#DADCE0] rounded-2xl p-6 shadow-xs hover:-translate-y-1 transition-transform duration-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-extrabold flex items-center justify-center ${st.badgeBg}`}
                  >
                    {st.num}
                  </span>
                  <Icon className="w-5 h-5 text-[#5F6368]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#202124]">{st.title}</h3>
                <p className="text-sm text-[#5F6368] leading-relaxed">{st.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Prominent Join Official WhatsApp Channel Banner */}
        <div className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#202124]">
                Join Official WhatsApp Channel
              </h3>
              <p className="text-sm text-[#5F6368] mt-0.5">
                Get live Nano Banana prompt drops, submission verification updates, and winner announcements.
              </p>
            </div>
          </div>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-5 rounded-xl bg-[#34A853] hover:bg-[#2B8E44] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Join Channel</span>
          </a>
        </div>

        {/* Interactive Round 2 Best Image Submission Form Card */}
        <div
          id="round2-upload"
          className="max-w-3xl mx-auto bg-white border border-[#DADCE0] rounded-2xl shadow-lg overflow-hidden scroll-mt-24"
        >
          <GoogleColorBar />
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#202124]">
                  Round 2 Best Image Submission
                </h3>
                <p className="text-xs sm:text-sm text-[#5F6368] mt-0.5">
                  All squad members must upload their team&rsquo;s finalized Nano Banana image.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLiveForm((v) => !v)}
                className="px-3.5 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-slate-100 border border-[#DADCE0] text-xs font-semibold text-[#1A73E8] cursor-pointer"
              >
                {previewLiveForm ? 'Exit Preview' : 'Preview Live Submission Form'}
              </button>
            </div>

            <div
              className={`px-4 py-2.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 ${
                formOpen
                  ? 'bg-[#E6F4EA] border-emerald-200 text-[#137333]'
                  : 'bg-[#E8F0FE] border-[#4285F4]/25 text-[#1967D2]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  formOpen ? 'bg-[#34A853] animate-ping' : 'bg-[#1A73E8]'
                }`}
              />
              <span>
                {formOpen
                  ? 'LIVE NOW (12:00 AM – 11:59 PM IST)'
                  : 'OPENS FRI, 25 DEC AT 12:00 AM IST'}
              </span>
            </div>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-[#E6F4EA] border border-emerald-200 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#137333] mx-auto" />
                <p className="text-base font-bold text-[#202124]">Entry Uploaded Successfully!</p>
                <p className="text-xs text-[#5F6368]">
                  Recorded for <strong>{fullName}</strong> ({teamQuery}) &bull; {fileName}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setPreviewUrl(null);
                    setFileName('');
                  }}
                  className="mt-2 px-4 py-2 rounded-xl bg-white border border-[#DADCE0] text-xs font-semibold text-[#1A73E8] cursor-pointer"
                >
                  Submit Another Preview
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#EA4335]">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Team Name / Team ID *
                    </label>
                    <input
                      type="text"
                      disabled={!formOpen}
                      value={teamQuery}
                      onChange={(e) => setTeamQuery(e.target.value)}
                      placeholder="e.g., Team Alpha / CTQ-101"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124] disabled:bg-[#F8F9FA]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Participant Full Name *
                    </label>
                    <input
                      type="text"
                      disabled={!formOpen}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124] disabled:bg-[#F8F9FA]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Registered Email *
                    </label>
                    <input
                      type="email"
                      disabled={!formOpen}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="717825f101@kce.ac.in"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124] disabled:bg-[#F8F9FA]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202124] mb-1">
                      Image Title / Prompt Used in Nano Banana *
                    </label>
                    <input
                      type="text"
                      disabled={!formOpen}
                      value={promptTitle}
                      onChange={(e) => setPromptTitle(e.target.value)}
                      placeholder="Festive Santa Tech Workshop..."
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124] disabled:bg-[#F8F9FA]"
                    />
                  </div>
                </div>

                {/* Drag-and-Drop Image Upload Dropzone */}
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (formOpen) handleFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`block rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                    formOpen
                      ? 'border-[#1A73E8]/50 bg-[#F8F9FA] hover:bg-[#E8F0FE]/40 cursor-pointer'
                      : 'border-[#DADCE0] bg-[#F8F9FA] opacity-60 cursor-not-allowed'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={!formOpen}
                    onChange={(e) => handleFile(e.target.files?.[0])}
                    className="hidden"
                  />
                  {previewUrl ? (
                    <div className="relative inline-block">
                      <img
                        src={previewUrl}
                        alt="Uploaded preview"
                        className="max-h-48 rounded-xl border border-[#DADCE0] mx-auto"
                      />
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.preventDefault();
                          setPreviewUrl(null);
                          setFileName('');
                        }}
                        className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border border-[#DADCE0] flex items-center justify-center text-[#202124] shadow-xs cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <p className="text-xs font-semibold text-[#137333] mt-2">{fileName}</p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <ImagePlus className="w-7 h-7 text-[#1A73E8] mx-auto" />
                      <p className="text-sm font-semibold text-[#202124]">
                        Drag &amp; drop your Nano Banana image or click to browse
                      </p>
                      <p className="text-xs text-[#5F6368]">PNG, JPG, or WEBP</p>
                    </div>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={!formOpen}
                  className="w-full h-11 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Submit Round 2 Image</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
