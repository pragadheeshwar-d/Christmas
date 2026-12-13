import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiFetch } from '../../services/api';
import { Trophy, Play } from 'lucide-react';

export function TieBreakManagementPage() {
  const [tbExamId, setTbExamId] = useState<string | null>(null);
  const [eligibleTeams, setEligibleTeams] = useState<Array<{ id: string; name: string; teamCode: string }>>([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ tieBreakExam: { id: string }; eligibleTeams: Array<{ id: string; name: string; teamCode: string }> }>(
        '/api/admin/tiebreak/create',
        { method: 'POST' }
      ),
    onSuccess: (res) => {
      setTbExamId(res.tieBreakExam.id);
      setEligibleTeams(res.eligibleTeams);
      setError('');
      setStatusMsg('Tie-break exam created for teams tied at 10th position.');
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Unable to create tie-break exam'),
  });

  const startMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/tiebreak/${id}/start`, { method: 'POST' }),
    onSuccess: () => setStatusMsg('5-minute tie-break exam is now LIVE!'),
  });

  return (
    <div className="max-w-2xl p-6 rounded-2xl bg-[#0b1326] border border-slate-800 space-y-4">
      <div className="flex items-center gap-2 text-white font-semibold">
        <Trophy className="w-5 h-5 text-amber-400" />
        <h2>5-Minute Tie-Break Examination</h2>
      </div>
      <p className="text-xs text-slate-400">
        Creates a 5-minute, 2-question reasoning exam exclusively for teams tied at the 10th qualifying position.
        Original exam scores are never modified.
      </p>
      {error && <div className="p-3 rounded-xl bg-rose-950/70 text-rose-200 text-xs">{error}</div>}
      {statusMsg && <div className="p-3 rounded-xl bg-emerald-950/70 text-emerald-200 text-xs">{statusMsg}</div>}

      <div className="flex gap-3">
        <button
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#070d1b] text-sm font-bold cursor-pointer"
        >
          Create Tie-Break Exam
        </button>
        {tbExamId && (
          <button
            onClick={() => startMutation.mutate(tbExamId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Start 5-Min Timer</span>
          </button>
        )}
      </div>

      {eligibleTeams.length > 0 && (
        <div className="pt-2">
          <h3 className="text-xs font-semibold text-slate-300 mb-2">Eligible Tied Teams</h3>
          <ul className="space-y-1 text-sm text-white">
            {eligibleTeams.map((t) => (
              <li key={t.id} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                {t.name} <span className="text-xs text-amber-400">({t.teamCode})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
