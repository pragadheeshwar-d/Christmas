import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../services/api';
import { CalendarClock } from 'lucide-react';

export function ExamSchedulePage() {
  const queryClient = useQueryClient();
  const [startLocal, setStartLocal] = useState('');
  const [endLocal, setEndLocal] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { data } = useQuery({
    queryKey: ['admin', 'schedule'],
    queryFn: () =>
      apiFetch<{
        schedule: {
          status: string;
          durationMinutes: number;
          scheduledStartAt: string | null;
          scheduledEndAt: string | null;
        };
      }>('/api/admin/exam/schedule'),
  });

  useEffect(() => {
    if (data?.schedule) {
      setDurationMinutes(data.schedule.durationMinutes);
      if (data.schedule.scheduledStartAt) {
        setStartLocal(new Date(data.schedule.scheduledStartAt).toISOString().slice(0, 16));
      }
      if (data.schedule.scheduledEndAt) {
        setEndLocal(new Date(data.schedule.scheduledEndAt).toISOString().slice(0, 16));
      }
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (payload: object) =>
      apiFetch('/api/admin/exam/schedule', { method: 'PATCH', body: JSON.stringify(payload) }),
    onSuccess: () => {
      setMessage('Schedule updated successfully.');
      setError('');
      queryClient.invalidateQueries({ queryKey: ['admin', 'schedule'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Failed to update schedule'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data?.schedule.status === 'LIVE' && !window.confirm('Exam is LIVE. Update schedule without resetting active sessions?')) {
      return;
    }
    mutation.mutate({
      scheduledStartAt: new Date(startLocal).toISOString(),
      scheduledEndAt: new Date(endLocal).toISOString(),
      durationMinutes: Number(durationMinutes),
    });
  };

  return (
    <div className="max-w-xl p-6 rounded-2xl bg-[#0b1326] border border-slate-800 space-y-4">
      <div className="flex items-center gap-2 text-white font-semibold">
        <CalendarClock className="w-5 h-5 text-amber-400" />
        <h2>Exam Schedule Configuration</h2>
      </div>
      {message && <div className="p-3 rounded-xl bg-emerald-950/70 text-emerald-200 text-xs">{message}</div>}
      {error && <div className="p-3 rounded-xl bg-rose-950/70 text-rose-200 text-xs">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-slate-300 mb-1">Start Date & Time (UTC)</label>
          <input
            type="datetime-local"
            required
            value={startLocal}
            onChange={(e) => setStartLocal(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">End Date & Time (UTC)</label>
          <input
            type="datetime-local"
            required
            value={endLocal}
            onChange={(e) => setEndLocal(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">Duration (Minutes)</label>
          <input
            type="number"
            min={5}
            max={180}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
        >
          {mutation.isPending ? 'Saving...' : 'Save Schedule'}
        </button>
      </form>
    </div>
  );
}
