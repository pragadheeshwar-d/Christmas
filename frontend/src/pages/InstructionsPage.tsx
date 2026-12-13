import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
import { ExamSection } from '../types';
import { ShieldAlert, Play, Clock, FileCheck2 } from 'lucide-react';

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
    return <div className="max-w-3xl mx-auto p-8 text-slate-400">Loading examination details...</div>;
  }

  const exam = data?.exam;
  if (!exam) {
    return <div className="max-w-3xl mx-auto p-8 text-rose-300">No examination configured.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0b1326] border border-slate-800">
        <h1 className="text-2xl font-bold text-white mb-2">{exam.title}</h1>
        <p className="text-slate-300 text-sm mb-6">{exam.description}</p>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <Clock className="w-4 h-4 text-amber-400 mb-1" />
            <span className="text-xs text-slate-400 block">Duration</span>
            <span className="font-bold text-white">{exam.durationMinutes} Minutes</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <FileCheck2 className="w-4 h-4 text-emerald-400 mb-1" />
            <span className="text-xs text-slate-400 block">Total Marks</span>
            <span className="font-bold text-white">{exam.totalMarks} Marks</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-xs text-slate-400 block">Negative Marking</span>
            <span className="font-bold text-white">{exam.negativeMarkingEnabled ? 'Enabled' : 'Disabled'}</span>
          </div>
        </div>

        <h2 className="text-sm font-semibold text-amber-400 mb-2">Sections</h2>
        <div className="grid sm:grid-cols-2 gap-2.5 mb-6">
          {exam.sections.map((s) => (
            <div key={s.id} className="flex justify-between px-3.5 py-2 rounded-lg bg-slate-900/70 border border-slate-800 text-sm">
              <span className="text-slate-200">{s.name}</span>
              <span className="text-emerald-400 font-medium">{s.totalMarks} marks</span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-700/40 mb-6">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm mb-1.5">
            <ShieldAlert className="w-4 h-4" />
            <span>Fair Play & Browser Activity Notice</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            To maintain fairness, this platform records browser activity events (tab switches, window blur,
            fullscreen exits, copy/paste, and context-menu events) for organizer review. Recorded events are
            reviewed as evidence and do not cause automatic disqualification. The server timer is authoritative
            and your answers are saved automatically.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={starting || exam.status !== 'LIVE'}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>{exam.status !== 'LIVE' ? `Exam is ${exam.status}` : starting ? 'Starting Session...' : 'Start Examination'}</span>
        </button>
      </div>
    </div>
  );
}
