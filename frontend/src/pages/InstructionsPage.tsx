import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { apiFetch } from '../services/api';
import { ExamSection } from '../types';
import { ShieldAlert, Play, Clock, FileCheck2 } from 'lucide-react';
import { GoogleColorBar } from '../components/FestiveDecorations';

export function InstructionsPage() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['exam', 'instructions'],
    queryFn: () =>
      apiFetch<{
        exam: {
          id: string;
          title: string;
          description: string;
          durationMinutes: number;
          totalMarks: number;
          negativeMarkingEnabled: boolean;
          status: string;
          sections: ExamSection[];
        };
      }>('/api/exam/instructions'),
  });

  const handleStart = async () => {
    setError('');
    setStarting(true);
    try {
      await apiFetch('/api/exam/start', { method: 'POST' });
      navigate('/exam');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start exam');
    } finally {
      setStarting(false);
    }
  };

  if (isLoading) {
    return <div className="max-w-3xl mx-auto p-8 text-slate-500 font-medium">Loading examination details...</div>;
  }

  const exam = data?.exam;
  if (!exam) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <div className="frost-card rounded-2xl p-6 text-[#D92626] font-semibold">
          No examination configured yet. Please log in with your team account when the quest is live.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="frost-card rounded-3xl overflow-hidden"
      >
        <GoogleColorBar />
        <div className="p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            {exam.title}
          </h1>
          <p className="text-slate-600 text-sm mb-6">{exam.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200">
              <Clock className="w-4 h-4 text-[#4285F4] mb-1" />
              <span className="text-xs font-semibold text-slate-500 block">Duration</span>
              <span className="font-extrabold text-slate-900">{exam.durationMinutes} Minutes</span>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <FileCheck2 className="w-4 h-4 text-[#34A853] mb-1" />
              <span className="text-xs font-semibold text-slate-500 block">Total Marks</span>
              <span className="font-extrabold text-slate-900">{exam.totalMarks} Marks</span>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-xs font-semibold text-slate-500 block">Negative Marking</span>
              <span className="font-extrabold text-slate-900">
                {exam.negativeMarkingEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>

          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 mb-2.5">
            Sections
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5 mb-6">
            {exam.sections.map((s) => (
              <div
                key={s.id}
                className="flex justify-between px-4 py-2.5 rounded-xl bg-white border border-sky-200 text-sm"
              >
                <span className="font-semibold text-slate-800">{s.name}</span>
                <span className="text-[#1E8E3E] font-bold">{s.totalMarks} marks</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 mb-6">
            <div className="flex items-center gap-2 text-[#B06000] font-bold text-sm mb-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Fair Play &amp; Browser Activity Notice</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              To maintain fairness, this platform records browser activity events (tab switches, window blur,
              fullscreen exits, copy/paste, and context-menu events) for organizer review. Recorded events are
              reviewed as evidence and do not cause automatic disqualification. The server timer is authoritative
              and your answers are saved automatically.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-sm font-medium">
              {error}
            </div>
          )}

          <button
            onClick={handleStart}
            disabled={starting || exam.status !== 'LIVE'}
            className="crimson-btn w-full py-3.5 rounded-full font-bold flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>
              {exam.status !== 'LIVE'
                ? `Exam is ${exam.status}`
                : starting
                  ? 'Starting Session...'
                  : 'Start Examination'}
            </span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
