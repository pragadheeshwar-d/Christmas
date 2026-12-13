import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
import { Download, Trophy, Play, Square, Check, X } from 'lucide-react';
import { QuestionManagementPage } from './admin/QuestionManagementPage';
import { ExamSchedulePage } from './admin/ExamSchedulePage';
import { TieBreakManagementPage } from './admin/TieBreakManagementPage';

type Tab = 'overview' | 'teams' | 'questions' | 'schedule' | 'tiebreak' | 'live' | 'results' | 'activity';

export function AdminDashboardPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const queryClient = useQueryClient();

  const dashboard = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () =>
      apiFetch<{
        overview: {
          totalTeams: number;
          approvedTeams: number;
          activeSessions: number;
          submittedTeams: number;
          notStartedTeams: number;
          disconnectedSessions: number;
        };
        exam: { id: string; title: string; status: string } | null;
      }>('/api/admin/dashboard'),
    refetchInterval: 10_000,
  });

  const teams = useQuery({
    queryKey: ['admin', 'teams'],
    queryFn: () =>
      apiFetch<{
        teams: Array<{
          id: string;
          teamCode: string;
          name: string;
          institution: string;
          status: string;
          isShortlisted: boolean;
          members: Array<{ fullName: string; email: string; isCaptain: boolean }>;
        }>;
      }>('/api/admin/teams'),
    enabled: tab === 'teams',
  });

  const live = useQuery({
    queryKey: ['admin', 'live'],
    queryFn: () =>
      apiFetch<{
        live: Array<{
          sessionId: string;
          teamName: string;
          teamCode: string;
          status: string;
          remainingSeconds: number;
          answeredCount: number;
          activityCount: number;
          lastHeartbeatAt: string;
          isDisconnected: boolean;
        }>;
      }>('/api/admin/live'),
    enabled: tab === 'live',
    refetchInterval: 5_000,
  });

  const results = useQuery({
    queryKey: ['admin', 'results'],
    queryFn: () =>
      apiFetch<{
        results: Array<{
          id: string;
          rank: number | null;
          totalScore: number;
          debuggingScore: number;
          isTieAtTenth: boolean;
          submittedAt: string;
          team: { name: string; teamCode: string; isShortlisted: boolean };
          sectionScores: Array<{ score: number; section: { slug: string } }>;
        }>;
      }>('/api/admin/results'),
    enabled: tab === 'results',
  });

  const activity = useQuery({
    queryKey: ['admin', 'activity'],
    queryFn: () =>
      apiFetch<{
        logs: Array<{
          id: string;
          eventType: string;
          createdAt: string;
          team: { name: string; teamCode: string };
        }>;
      }>('/api/admin/activity'),
    enabled: tab === 'activity',
  });

  const updateTeamStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      apiFetch(`/api/admin/teams/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'teams'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const startExam = useMutation({
    mutationFn: () => apiFetch('/api/admin/exam/start', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }),
  });

  const closeExam = useMutation({
    mutationFn: () => apiFetch('/api/admin/exam/close', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }),
  });

  const shortlistTop10 = useMutation({
    mutationFn: () => apiFetch('/api/admin/shortlist', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'results'] }),
  });

  const ov = dashboard.data?.overview;
  const exam = dashboard.data?.exam;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Organizer Console</h1>
          <p className="text-xs text-slate-400">
            {exam ? `${exam.title} — Status: ${exam.status}` : 'Loading exam...'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => startExam.mutate()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Start Exam</span>
          </button>
          <button
            onClick={() => closeExam.mutate()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Close Exam</span>
          </button>
          <button
            onClick={() => shortlistTop10.mutate()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#070d1b] text-xs font-bold cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Shortlist Top 10</span>
          </button>
          <a
            href="/api/admin/export"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {(['overview', 'teams', 'questions', 'schedule', 'tiebreak', 'live', 'results', 'activity'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition cursor-pointer ${
              tab === t
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && ov && (
        <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Registered', value: ov.totalTeams },
            { label: 'Approved Teams', value: ov.approvedTeams },
            { label: 'Active Sessions', value: ov.activeSessions },
            { label: 'Submitted', value: ov.submittedTeams },
            { label: 'Not Started', value: ov.notStartedTeams },
            { label: 'Disconnected', value: ov.disconnectedSessions },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-2xl bg-[#0b1326] border border-slate-800">
              <span className="text-xs text-slate-400 block">{stat.label}</span>
              <span className="text-2xl font-bold text-white">{stat.value}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'teams' && (
        <div className="overflow-x-auto rounded-2xl bg-[#0b1326] border border-slate-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-900/80 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Team</th>
                <th className="p-3.5">Institution</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {teams.data?.teams.map((t) => (
                <tr key={t.id}>
                  <td className="p-3.5 font-mono text-amber-400">{t.teamCode}</td>
                  <td className="p-3.5 font-medium text-white">{t.name}</td>
                  <td className="p-3.5 text-slate-300">{t.institution}</td>
                  <td className="p-3.5">{t.status}</td>
                  <td className="p-3.5 flex gap-2">
                    <button
                      onClick={() => updateTeamStatus.mutate({ id: t.id, status: 'APPROVED' })}
                      className="p-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updateTeamStatus.mutate({ id: t.id, status: 'REJECTED' })}
                      className="p-1.5 rounded-lg bg-rose-800 hover:bg-rose-700 text-white cursor-pointer"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'questions' && <QuestionManagementPage />}
      {tab === 'schedule' && <ExamSchedulePage />}
      {tab === 'tiebreak' && <TieBreakManagementPage />}

      {tab === 'live' && (
        <div className="overflow-x-auto rounded-2xl bg-[#0b1326] border border-slate-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-900/80 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3.5">Team</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Remaining</th>
                <th className="p-3.5">Answered</th>
                <th className="p-3.5">Activity Events</th>
                <th className="p-3.5">Connection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {live.data?.live.map((s) => (
                <tr key={s.sessionId}>
                  <td className="p-3.5 text-white font-medium">
                    {s.teamName} <span className="text-xs text-slate-400">({s.teamCode})</span>
                  </td>
                  <td className="p-3.5">{s.status}</td>
                  <td className="p-3.5 font-mono">{Math.floor(s.remainingSeconds / 60)}m {s.remainingSeconds % 60}s</td>
                  <td className="p-3.5">{s.answeredCount} / 30</td>
                  <td className="p-3.5 text-amber-400">{s.activityCount}</td>
                  <td className="p-3.5">
                    {s.isDisconnected ? (
                      <span className="text-rose-400">Disconnected</span>
                    ) : (
                      <span className="text-emerald-400">Connected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'results' && (
        <div className="overflow-x-auto rounded-2xl bg-[#0b1326] border border-slate-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-900/80 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3.5">Rank</th>
                <th className="p-3.5">Team</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Debugging</th>
                <th className="p-3.5">Shortlisted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {results.data?.results.map((r) => (
                <tr key={r.id}>
                  <td className="p-3.5 font-bold text-amber-400">
                    #{r.rank ?? '-'} {r.isTieAtTenth && <span className="text-xs text-rose-400">(Tie at 10th)</span>}
                  </td>
                  <td className="p-3.5 text-white">{r.team.name}</td>
                  <td className="p-3.5 font-bold text-emerald-400">{r.totalScore}</td>
                  <td className="p-3.5">{r.debuggingScore}</td>
                  <td className="p-3.5">{r.team.isShortlisted ? 'YES' : 'NO'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'activity' && (
        <div className="overflow-x-auto rounded-2xl bg-[#0b1326] border border-slate-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-900/80 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3.5">Time</th>
                <th className="p-3.5">Team</th>
                <th className="p-3.5">Event</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {activity.data?.logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3.5 text-xs text-slate-400">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="p-3.5 text-white">{l.team.name}</td>
                  <td className="p-3.5 font-mono text-amber-300">{l.eventType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
