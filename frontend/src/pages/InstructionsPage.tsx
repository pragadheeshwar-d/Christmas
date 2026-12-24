import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { apiFetch } from '../services/api';
import { ExamSection } from '../types';
import { ShieldAlert, Play, Clock, FileCheck2 } from 'lucide-react';
import { GdgBracketMark, GoogleColorBar } from '../components/FestiveDecorations';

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
    <div className="bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] min-h-[75vh] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_rgba(30,30,30,0.2)] text-xs font-semibold">
            <GdgBracketMark className="w-6 h-3" outlined />
            <span className="text-[#202124]">
              TechXmas 2026 <span className="text-[#1A73E8]">&middot; by GDGoC KCE</span>
            </span>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="gdg-card rounded-3xl overflow-hidden"
        >
        <GoogleColorBar />
        <div className="p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1E1E] mb-2">
            {exam.title}
          </h1>
          <p className="text-[#434343] text-sm mb-6">{exam.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-[#C3ECF6] border-[1.5px] border-[#1E1E1E]">
              <Clock className="w-4 h-4 text-[#1E1E1E] mb-1" />
              <span className="text-xs font-semibold text-[#1E1E1E]/75 block">Duration</span>
              <span className="font-extrabold text-[#1E1E1E]">{exam.durationMinutes} Minutes</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#CCF6C5] border-[1.5px] border-[#1E1E1E]">
              <FileCheck2 className="w-4 h-4 text-[#1E1E1E] mb-1" />
              <span className="text-xs font-semibold text-[#1E1E1E]/75 block">Total Marks</span>
              <span className="font-extrabold text-[#1E1E1E]">{exam.totalMarks} Marks</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFE7A5] border-[1.5px] border-[#1E1E1E]">
              <span className="text-xs font-semibold text-[#1E1E1E]/75 block">Negative Marking</span>
              <span className="font-extrabold text-[#1E1E1E]">
                {exam.negativeMarkingEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>

          <h2 className="font-mono-code text-xs font-bold uppercase tracking-wider text-[#1E1E1E] mb-2.5">
            Sections
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5 mb-6">
            {exam.sections.map((s) => (
              <div
                key={s.id}
                className="flex justify-between px-4 py-2.5 rounded-xl bg-[#F0F0F0] border border-[#1E1E1E]/30 text-sm"
              >
                <span className="font-semibold text-[#1E1E1E]">{s.name}</span>
                <span className="font-mono-code text-[#34A853] font-bold">{s.totalMarks} marks</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#FFE7A5]/70 border-[1.5px] border-[#1E1E1E] mb-6">
            <div className="flex items-center gap-2 text-[#1E1E1E] font-bold text-sm mb-1.5">
              <ShieldAlert className="w-4 h-4 text-[#EA4335]" />
              <span>Fair Play &amp; Browser Activity Notice</span>
            </div>
            <p className="text-xs text-[#1E1E1E]/85 leading-relaxed">
              To maintain fairness, this platform records browser activity events (tab switches, window blur,
              fullscreen exits, copy/paste, and context-menu events) for organizer review. Recorded events are
              reviewed as evidence and do not cause automatic disqualification. The server timer is authoritative
              and your answers are saved automatically.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-[#F8D8D8] border border-[#EA4335] text-[#1E1E1E] text-sm font-medium">
              {error}
            </div>
          )}

          <button
            onClick={handleStart}
            disabled={starting || exam.status !== 'LIVE'}
            className="gdg-btn-primary w-full py-3.5 rounded-full font-bold flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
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
    </div>
  );
}
