import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiFetchText, setAuthToken } from '../services/api';
import {
  LayoutDashboard,
  Calendar,
  Home,
  Info,
  ShieldCheck,
  BookOpen,
  Mail,
  Users,
  Settings,
  Megaphone,
  UserCog,
  Activity,
  Check,
  X,
  Download,
  Save,
  Send,
  Trash2,
  Plus,
  ExternalLink,
  Search,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from 'lucide-react';

type SectionId =
  | 'overview'
  | 'event_details'
  | 'hero'
  | 'about'
  | 'schedule'
  | 'rules'
  | 'instructions'
  | 'contact'
  | 'teams'
  | 'registration_settings'
  | 'announcements'
  | 'organizers'
  | 'quiz_builder'
  | 'quiz_results'
  | 'logs';

const SIDEBAR_GROUPS: Array<{
  label: string;
  items: Array<{ id: SectionId; title: string; icon: any }>;
}> = [
  {
    label: 'MAIN',
    items: [
      { id: 'overview', title: 'Overview', icon: LayoutDashboard },
      { id: 'teams', title: 'Participants & Teams', icon: Users },
      { id: 'quiz_builder', title: 'Quiz Management', icon: BookOpen },
      { id: 'quiz_results', title: 'Quiz Results', icon: Sparkles },
    ],
  },
  {
    label: 'SYSTEM',
    items: [{ id: 'organizers', title: 'Organizers', icon: UserCog }],
  },
];

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition';

const primaryBtnClass =
  'px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer';

const secondaryBtnClass =
  'px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer';

export function AdminDashboardPage() {
  const [active, setActive] = useState<SectionId>('overview');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [teamSearch, setTeamSearch] = useState('');
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [qSectionId, setQSectionId] = useState<string>('');
  const [qPrompt, setQPrompt] = useState<string>('');
  const [qMarks, setQMarks] = useState<number>(1);
  const [qOptions, setQOptions] = useState<string[]>(['', '', '', '']);
  const [qCorrectIdx, setQCorrectIdx] = useState<number>(0);
  const [newExamTitle, setNewExamTitle] = useState<string>('');
  const [newExamDesc, setNewExamDesc] = useState<string>('');
  const [newExamDuration, setNewExamDuration] = useState<number>(40);
  const [newExamMarks, setNewExamMarks] = useState<number>(40);
  const [newExamNegMarking, setNewExamNegMarking] = useState<boolean>(false);
  const [quizSearch, setQuizSearch] = useState<string>('');
  const [previewExamId, setPreviewExamId] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      setIsAuthenticated(true);
      queryClient.invalidateQueries();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid email or password');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
    queryClient.clear();
  };

  const analytics = useQuery({
    queryKey: ['cms', 'admin', 'analytics'],
    queryFn: () =>
      apiFetch<{
        totalTeams: number;
        totalParticipants: number;
        approvedTeams: number;
        pendingTeams: number;
        rejectedTeams: number;
      }>('/api/cms/admin/analytics'),
    enabled: isAuthenticated,
  });

  const cmsSections = useQuery({
    queryKey: ['cms', 'admin', 'sections'],
    queryFn: () => apiFetch<{ sections: Record<string, any> }>('/api/cms/admin/sections'),
    enabled: isAuthenticated,
  });

  const teamsQuery = useQuery({
    queryKey: ['admin', 'teams'],
    queryFn: () => apiFetch<{ teams: any[] }>('/api/admin/teams'),
    enabled: isAuthenticated,
  });

  const scheduleQuery = useQuery({
    queryKey: ['cms', 'admin', 'schedule'],
    queryFn: () => apiFetch<{ items: any[] }>('/api/cms/admin/schedule'),
    enabled: active === 'schedule',
  });

  const rulesQuery = useQuery({
    queryKey: ['cms', 'admin', 'rules'],
    queryFn: () => apiFetch<{ items: any[] }>('/api/cms/admin/rules'),
    enabled: active === 'rules',
  });

  const instructionsQuery = useQuery({
    queryKey: ['cms', 'admin', 'instructions'],
    queryFn: () => apiFetch<{ items: any[] }>('/api/cms/admin/instructions'),
    enabled: active === 'instructions',
  });

  const announcementsQuery = useQuery({
    queryKey: ['cms', 'admin', 'announcements'],
    queryFn: () => apiFetch<{ items: any[] }>('/api/cms/admin/announcements'),
    enabled: active === 'announcements',
  });

  const organizersQuery = useQuery({
    queryKey: ['cms', 'admin', 'organizers'],
    queryFn: () => apiFetch<{ organizers: any[] }>('/api/cms/admin/organizers'),
    enabled: active === 'organizers',
  });

  const adminQuestionsQuery = useQuery({
    queryKey: ['admin', 'questions'],
    queryFn: () =>
      apiFetch<{
        questions: Array<{
          id: string;
          prompt: string;
          marks: number;
          isActive: boolean;
          section: { id: string; name: string; slug: string };
          options: Array<{ id: string; label: string; isCorrect: boolean }>;
        }>;
        sections: Array<{ id: string; name: string; slug: string }>;
      }>('/api/admin/questions'),
    enabled: active === 'quiz_builder',
  });

  const createQuestionMutation = useMutation({
    mutationFn: () =>
      apiFetch('/api/admin/questions', {
        method: 'POST',
        body: JSON.stringify({
          sectionId: qSectionId || adminQuestionsQuery.data?.sections?.[0]?.id || '',
          prompt: qPrompt.trim(),
          marks: Number(qMarks) || 1,
          isActive: true,
          options: qOptions
            .map((label, idx) => ({ label: label.trim(), isCorrect: idx === qCorrectIdx }))
            .filter((o) => o.label.length > 0),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setQPrompt('');
      setQOptions(['', '', '', '']);
      setQCorrectIdx(0);
      setStatusMsg('Question created successfully.');
    },
    onError: (err) => setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Failed to create question'}`),
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/questions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setStatusMsg('Question removed.');
    },
    onError: (err) => setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Failed to delete question'}`),
  });

  const createExamMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ exam: { id: string; title: string } }>('/api/admin/exams', {
        method: 'POST',
        body: JSON.stringify({
          title: newExamTitle.trim(),
          description: newExamDesc.trim() || 'Christmas Tech Quest Quiz',
          durationMinutes: Number(newExamDuration) || 40,
          totalMarks: Number(newExamMarks) || 40,
          negativeMarkingEnabled: newExamNegMarking,
        }),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams'] });
      setSelectedExamId(res.exam.id);
      setNewExamTitle('');
      setNewExamDesc('');
      setStatusMsg(`Draft quiz "${res.exam.title}" created.`);
    },
    onError: (err) => setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Failed to create quiz'}`),
  });

  const examActionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'publish' | 'unpublish' | 'archive' }) =>
      apiFetch(`/api/admin/exams/${id}/${action}`, { method: 'POST' }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams'] });
      setStatusMsg(`Quiz ${vars.action}ed successfully.`);
    },
    onError: (err) => setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Action failed'}`),
  });

  const examPreviewQuery = useQuery({
    queryKey: ['admin', 'exams', previewExamId, 'preview'],
    queryFn: () =>
      apiFetch<{
        isAdminPreview: boolean;
        exam: { title: string; description: string; durationMinutes: number; totalMarks: number };
        questions: Array<{ id: string; prompt: string; marks: number; options: Array<{ id: string; label: string; isCorrect: boolean }> }>;
      }>(`/api/admin/exams/${previewExamId}/preview`),
    enabled: Boolean(previewExamId),
  });

  const adminExamsQuery = useQuery({
    queryKey: ['admin', 'exams'],
    queryFn: () =>
      apiFetch<{
        exams: Array<{
          id: string;
          title: string;
          status: string;
          publicationStatus?: string;
          durationMinutes?: number;
          totalMarks?: number;
          questionCount?: number;
          attemptCount?: number;
        }>;
      }>('/api/admin/exams'),
    enabled: active === 'quiz_results' || active === 'quiz_builder',
  });

  const activeExamId = selectedExamId || adminExamsQuery.data?.exams?.[0]?.id || '';

  const quizResultsQuery = useQuery({
    queryKey: ['admin', 'exams', activeExamId, 'results'],
    queryFn: () =>
      apiFetch<{
        exam: { id: string; title: string; resultsPublished: boolean };
        summary?: {
          submittedAttempts: number;
          evaluatedAttempts: number;
          completedTeamResults: number;
          pendingTeamResults: number;
        };
      }>(`/api/admin/exams/${activeExamId}/results`),
    enabled: active === 'quiz_results' && Boolean(activeExamId),
  });

  const quizTeamResultsQuery = useQuery({
    queryKey: ['admin', 'exams', activeExamId, 'results', 'teams'],
    queryFn: () =>
      apiFetch<{
        teams?: Array<{
          id: string;
          rank: number | null;
          submittedMembersCount: number;
          member1Score: number | null;
          member2Score: number | null;
          member3Score: number | null;
          averageScore: number | null;
          status: string;
          team?: { teamCode: string; name: string };
        }>;
      }>(`/api/admin/exams/${activeExamId}/results/teams`),
    enabled: active === 'quiz_results' && Boolean(activeExamId),
  });

  type TopTeamRecord = {
    id: string;
    rank: number;
    teamCode: string;
    teamName: string;
    institution: string;
    teamScore: number | null;
    participants: Array<{
      memberId: string;
      fullName: string;
      email: string;
      phone: string;
      isCaptain: boolean;
      totalScore: number | null;
      accuracy: number | null;
    }>;
  };

  const topTeamsQuery = useQuery({
    queryKey: ['admin', 'exams', activeExamId, 'results', 'top-teams'],
    queryFn: () =>
      apiFetch<{ limit: number; teams: TopTeamRecord[] }>(
        `/api/admin/exams/${activeExamId}/results/top-teams?limit=20`
      ),
    enabled: active === 'quiz_results' && Boolean(activeExamId),
  });

  const [exportingTopTeams, setExportingTopTeams] = useState(false);

  const exportTop20ParticipantsCsv = async () => {
    if (!activeExamId) return;
    setExportingTopTeams(true);
    try {
      const csv = await apiFetchText(`/api/admin/exams/${activeExamId}/results/top-teams/export?limit=20`);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `top-20-teams-participants-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg('Exported Top 20 teams participants to CSV.');
    } catch (err) {
      setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Top 20 export failed'}`);
    } finally {
      setExportingTopTeams(false);
    }
  };

  type AdminParticipantRecord = {
    attemptId: string;
    memberId: string;
    fullName: string;
    email: string;
    isCaptain: boolean;
    teamName: string;
    teamCode: string;
    status: string;
    submissionReason: string;
    startedAt: string;
    submittedAt: string | null;
    totalTimeTakenSeconds: number;
    teamTotalTimeSeconds?: number;
    teamAverageTimeSeconds?: number;
    strikesCount: number;
    fairPlayStatus?: string;
    questionTimes?: Array<{
      questionNumber: number;
      questionId: string;
      timeTakenSeconds: number;
    }>;
    violations: Array<{
      id: string;
      type: string;
      questionNumber: number | null;
      timestamp: string;
      details: string;
    }>;
    totalScore: number | null;
    maxMarks: number | null;
    accuracy: number | null;
  };

  const [selectedIntegrityParticipant, setSelectedIntegrityParticipant] =
    useState<AdminParticipantRecord | null>(null);

  const quizParticipantResultsQuery = useQuery({
    queryKey: ['admin', 'exams', activeExamId, 'results', 'participants'],
    queryFn: () =>
      apiFetch<{ participants?: AdminParticipantRecord[] }>(
        `/api/admin/exams/${activeExamId}/results/participants`
      ),
    enabled: active === 'quiz_results' && Boolean(activeExamId),
  });

  const formatDurationShort = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}m ${String(rem).padStart(2, '0')}s`;
  };

  const evaluateMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ evaluatedCount: number; autoExpiredCount: number }>(`/api/admin/exams/${activeExamId}/evaluate`, {
        method: 'POST',
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams', activeExamId, 'results'] });
      setStatusMsg(`Evaluated ${res.evaluatedCount} attempts (auto-expired: ${res.autoExpiredCount}).`);
    },
    onError: (err) => setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Evaluation failed'}`),
  });

  const publishResultsMutation = useMutation({
    mutationFn: (publish: boolean) =>
      apiFetch(`/api/admin/exams/${activeExamId}/${publish ? 'publish-results' : 'unpublish-results'}`, {
        method: 'POST',
      }),
    onSuccess: (_, publish) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams', activeExamId, 'results'] });
      setStatusMsg(publish ? 'Results published to participants.' : 'Results unpublished.');
    },
    onError: (err) => setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Action failed'}`),
  });

  const teamStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      apiFetch(`/api/admin/teams/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'teams'] });
      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'analytics'] });
    },
  });

  const [draftEdits, setDraftEdits] = useState<Record<string, any>>({});

  const getSectionData = (slug: string) =>
    draftEdits[slug] ?? cmsSections.data?.sections?.[slug]?.draftData ?? {};

  const updateField = (slug: string, key: string, value: any) => {
    const current = getSectionData(slug);
    setDraftEdits((prev) => ({
      ...prev,
      [slug]: { ...current, [key]: value },
    }));
  };

  const saveDraft = async (slug: string) => {
    setStatusMsg('');
    try {
      await apiFetch(`/api/cms/admin/sections/${slug}/draft`, {
        method: 'PUT',
        body: JSON.stringify({ data: getSectionData(slug) }),
      });
      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'sections'] });
      setStatusMsg(`Saved draft for "${slug}".`);
    } catch (err) {
      setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Failed to save draft (are you logged in as Admin?)'}`);
    }
  };

  const publishSection = async (slug: string) => {
    setStatusMsg('');
    try {
      await apiFetch(`/api/cms/admin/sections/${slug}/publish`, {
        method: 'POST',
        body: JSON.stringify({ data: getSectionData(slug) }),
      });
      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'sections'] });
      queryClient.invalidateQueries({ queryKey: ['cms', 'public'] });
      setStatusMsg(`Published "${slug}" to live website!`);
    } catch (err) {
      setStatusMsg(`Error: ${err instanceof Error ? err.message : 'Failed to publish (are you logged in as Admin?)'}`);
    }
  };

  const [newRule, setNewRule] = useState('');
  const [newInstruction, setNewInstruction] = useState('');
  const [newSchedule, setNewSchedule] = useState({ title: '', dateLabel: '', timeLabel: '' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', description: '', priority: 'NORMAL' });
  const [newOrganizer, setNewOrganizer] = useState({
    fullName: '',
    email: '',
    password: '',
    adminRole: 'CONTENT_MANAGER',
  });

  const renderJsonEditor = (
    slug: string,
    title: string,
    fields: Array<{ key: string; label: string; multiline?: boolean; type?: 'text' | 'time' | 'date' }>
  ) => {
    const data = getSectionData(slug);
    return (
      <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Edit draft fields below and publish to update the live site.</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={() => saveDraft(slug)} className={secondaryBtnClass}>
              <Save className="w-3.5 h-3.5 text-slate-500" />
              <span>Save Draft</span>
            </button>
            <button onClick={() => publishSection(slug)} className={primaryBtnClass}>
              <Send className="w-3.5 h-3.5 text-emerald-400" />
              <span>Publish Live</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.key} className={f.multiline ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">{f.label}</label>
              {f.multiline ? (
                <textarea
                  rows={3}
                  value={data[f.key] ?? ''}
                  onChange={(e) => updateField(slug, f.key, e.target.value)}
                  className={inputClass}
                />
              ) : (
                <input
                  type={f.type ?? 'text'}
                  value={data[f.key] ?? ''}
                  onChange={(e) => updateField(slug, f.key, e.target.value)}
                  className={inputClass}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const exportParticipantsCsv = () => {
    const teams = teamsQuery.data?.teams ?? [];
    if (teams.length === 0) {
      setStatusMsg('Error: No participants data loaded to export.');
      return;
    }
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Team No',
      'Team Name',
      'Status',
      'Department',
      'Institution',
      'Leader Name',
      'Leader Email',
      'Leader Phone',
      'Members',
    ];
    const rows = teams.map((t) => {
      const membersStr = Array.isArray(t.members)
        ? t.members
            .map((m: any) =>
              [m.fullName ?? m.name ?? '', m.department ?? '', m.email ?? ''].filter(Boolean).join(' | ')
            )
            .join('; ')
        : '';
      return [
        t.teamCode ?? t.teamNumber ?? t.id,
        t.teamName,
        t.status,
        t.department ?? '',
        t.institution ?? '',
        t.leaderName ?? '',
        t.leaderEmail ?? '',
        t.leaderPhone ?? '',
        membersStr,
      ]
        .map(escapeCsv)
        .join(',');
    });
    const csv = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `participants-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`Exported ${teams.length} teams to CSV.`);
  };

  const filteredTeams = (teamsQuery.data?.teams ?? []).filter((t) => {
    const q = teamSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.teamName?.toLowerCase().includes(q) ||
      t.leaderEmail?.toLowerCase().includes(q) ||
      t.institution?.toLowerCase().includes(q) ||
      t.status?.toLowerCase().includes(q)
    );
  });

  const isErrorMsg = statusMsg.startsWith('Error:');

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-slate-900">
        <div className="google-bar h-1 w-full shrink-0" />
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white border border-slate-200/80 shadow-sm rounded-2xl p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-900" />
                <span>Administrator Portal</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900">Admin Sign In</h1>
              <p className="text-xs text-slate-500">TechXmas 2026 · by GDGoC KCE</p>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Administrator Email</label>
                <input
                  type="email"
                  required
                  placeholder="admin@christmastechquest.org"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
              >
                {loginLoading ? 'Signing in...' : 'Sign In to Admin Portal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-slate-900">
      <div className="google-bar h-1 w-full shrink-0" />

      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-3 sm:px-6 py-2.5 min-h-[3.75rem] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="font-display font-bold text-slate-900 tracking-tight text-sm sm:text-base leading-tight">
              TechXmas 2026 <span className="hidden sm:inline text-slate-400 font-normal">· GDGoC KCE</span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Admin Control Center</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Live Console
          </span>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className={secondaryBtnClass}
          >
            <span className="hidden sm:inline">View Live Site</span>
            <span className="sm:hidden">Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
          <button type="button" onClick={handleLogout} className={secondaryBtnClass}>
            <LogOut className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0 bg-white border border-slate-200/80 shadow-sm rounded-2xl p-3 sm:p-3.5 space-y-4 h-fit lg:sticky lg:top-20">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2 sm:px-3 text-[10px] font-bold tracking-widest uppercase text-slate-400 mb-1.5">
                {group.label}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActive(item.id);
                        setStatusMsg('');
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                      <span className="truncate">{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 space-y-6">
          {statusMsg && (
            <div
              className={`p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2.5 ${
                isErrorMsg
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {isErrorMsg ? (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              )}
              <span>{statusMsg}</span>
            </div>
          )}

          {active === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Event Overview</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Real-time registration metrics and quick shortcuts for TechXmas 2026.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {(() => {
                  const teamsList = teamsQuery.data?.teams ?? [];
                  const totalTeams = analytics.data?.totalTeams ?? teamsList.length;
                  const totalParticipants =
                    analytics.data?.totalParticipants ??
                    teamsList.reduce((acc, t) => acc + (Array.isArray(t.members) ? t.members.length : 1), 0);
                  const approvedTeams =
                    analytics.data?.approvedTeams ?? teamsList.filter((t) => t.status === 'APPROVED').length;
                  const pendingTeams =
                    analytics.data?.pendingTeams ?? teamsList.filter((t) => t.status === 'PENDING').length;
                  const rejectedTeams =
                    analytics.data?.rejectedTeams ?? teamsList.filter((t) => t.status === 'REJECTED').length;
                  return [
                    { label: 'Total Teams', value: totalTeams, accent: 'text-blue-600 bg-blue-50 border-blue-100' },
                    { label: 'Participants', value: totalParticipants, accent: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
                    { label: 'Approved', value: approvedTeams, accent: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                    { label: 'Pending', value: pendingTeams, accent: 'text-amber-600 bg-amber-50 border-amber-100' },
                    { label: 'Rejected', value: rejectedTeams, accent: 'text-rose-600 bg-rose-50 border-rose-100' },
                  ];
                })().map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">{stat.label}</span>
                      <span className={`w-2.5 h-2.5 rounded-full border ${stat.accent}`} />
                    </div>
                    <div className="text-3xl font-display font-bold text-slate-900 mt-3">{stat.value}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6">
                <h2 className="font-display text-base font-bold text-slate-900 mb-3">Quick Actions</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { id: 'teams' as SectionId, title: 'Participants & Teams', desc: 'Approve, reject, or export participants', icon: Users },
                    { id: 'organizers' as SectionId, title: 'Organizers', desc: 'Manage admin accounts', icon: UserCog },
                  ].map((q) => {
                    const Icon = q.icon;
                    return (
                      <button
                        key={q.id}
                        onClick={() => setActive(q.id)}
                        className="text-left p-4 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70 transition cursor-pointer group"
                      >
                        <Icon className="w-5 h-5 text-slate-700 group-hover:text-blue-600 transition mb-2" />
                        <div className="text-sm font-semibold text-slate-900">{q.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{q.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {active === 'event_details' &&
            renderJsonEditor('event_details', 'Event Details', [
              { key: 'eventName', label: 'Event Name' },
              { key: 'tagline', label: 'Tagline' },
              { key: 'eventDate', label: 'Event Date' },
              { key: 'day', label: 'Day' },
              { key: 'startTime', label: 'Start Time', type: 'time' },
              { key: 'endTime', label: 'End Time', type: 'time' },
              { key: 'timeZone', label: 'Time Zone' },
              { key: 'mode', label: 'Event Mode' },
              { key: 'platform', label: 'Platform / Venue' },
              { key: 'status', label: 'Event Status' },
              { key: 'description', label: 'Event Description', multiline: true },
            ])}

          {active === 'hero' &&
            renderJsonEditor('hero', 'Homepage Content', [
              { key: 'badge', label: 'Top Badge' },
              { key: 'titleTop', label: 'Title Line 1' },
              { key: 'titleBottom', label: 'Title Line 2' },
              { key: 'subtitle', label: 'Subtitle' },
              { key: 'dateLabel', label: 'Date Label' },
              { key: 'dayLabel', label: 'Day Label' },
              { key: 'timeLabel', label: 'Time Label' },
              { key: 'modeLabel', label: 'Mode Label' },
              { key: 'description', label: 'Hero Description', multiline: true },
            ])}

          {active === 'about' &&
            renderJsonEditor('about', 'About Event', [
              { key: 'heading', label: 'Heading' },
              { key: 'intro', label: 'Introduction', multiline: true },
              { key: 'description', label: 'Description', multiline: true },
            ])}

          {active === 'contact' &&
            renderJsonEditor('contact', 'Contact Information', [
              { key: 'heading', label: 'Heading' },
              { key: 'organizerName', label: 'Organizer Name' },
              { key: 'email', label: 'Official Email' },
              { key: 'phone', label: 'Contact Number' },
              { key: 'location', label: 'Location / Campus' },
            ])}

          {active === 'registration_settings' &&
            renderJsonEditor('registration_settings', 'Registration Settings', [
              { key: 'registrationOpen', label: 'Registration Open (true/false)' },
              { key: 'maxTeams', label: 'Max Teams Limit' },
              { key: 'teamSizeMin', label: 'Min Team Size' },
              { key: 'teamSizeMax', label: 'Max Team Size' },
              { key: 'notice', label: 'Registration Notice', multiline: true },
            ])}

          {active === 'schedule' && (
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Schedule Management</h2>
                <p className="text-xs text-slate-500 mt-0.5">Add and manage timeline milestones for the event.</p>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  placeholder="Activity Title"
                  value={newSchedule.title}
                  onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                  className={inputClass}
                />
                <input
                  placeholder="Date (e.g. Dec 25, 2026)"
                  value={newSchedule.dateLabel}
                  onChange={(e) => setNewSchedule({ ...newSchedule, dateLabel: e.target.value })}
                  className={inputClass}
                />
                <div className="flex gap-2">
                  <input
                    placeholder="Time (e.g. 4:00 PM)"
                    value={newSchedule.timeLabel}
                    onChange={(e) => setNewSchedule({ ...newSchedule, timeLabel: e.target.value })}
                    className={inputClass}
                  />
                  <button
                    onClick={async () => {
                      if (!newSchedule.title.trim()) return;
                      await apiFetch('/api/cms/admin/schedule', {
                        method: 'POST',
                        body: JSON.stringify(newSchedule),
                      });
                      setNewSchedule({ title: '', dateLabel: '', timeLabel: '' });
                      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'schedule'] });
                    }}
                    className={primaryBtnClass}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {scheduleQuery.data?.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/70"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">{item.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.dateLabel} • {item.timeLabel}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        await apiFetch(`/api/cms/admin/schedule/${item.id}`, { method: 'DELETE' });
                        queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'schedule'] });
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'rules' && (
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Rules &amp; Regulations</h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage official competition rules.</p>
              </div>
              <div className="flex gap-2">
                <input
                  placeholder="Add new rule..."
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  className={inputClass}
                />
                <button
                  onClick={async () => {
                    if (!newRule.trim()) return;
                    await apiFetch('/api/cms/admin/rules', {
                      method: 'POST',
                      body: JSON.stringify({ content: newRule.trim() }),
                    });
                    setNewRule('');
                    queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'rules'] });
                  }}
                  className={`${primaryBtnClass} shrink-0`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Rule</span>
                </button>
              </div>
              <div className="space-y-2">
                {rulesQuery.data?.items.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm text-slate-800"
                  >
                    <span>{r.content}</span>
                    <button
                      onClick={async () => {
                        await apiFetch(`/api/cms/admin/rules/${r.id}`, { method: 'DELETE' });
                        queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'rules'] });
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'instructions' && (
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Instructions</h2>
                <p className="text-xs text-slate-500 mt-0.5">Participant guidelines shown before the qualifier.</p>
              </div>
              <div className="flex gap-2">
                <input
                  placeholder="Add new instruction..."
                  value={newInstruction}
                  onChange={(e) => setNewInstruction(e.target.value)}
                  className={inputClass}
                />
                <button
                  onClick={async () => {
                    if (!newInstruction.trim()) return;
                    await apiFetch('/api/cms/admin/instructions', {
                      method: 'POST',
                      body: JSON.stringify({ content: newInstruction.trim() }),
                    });
                    setNewInstruction('');
                    queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'instructions'] });
                  }}
                  className={`${primaryBtnClass} shrink-0`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Instruction</span>
                </button>
              </div>
              <div className="space-y-2">
                {instructionsQuery.data?.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm text-slate-800"
                  >
                    <span>{item.content}</span>
                    <button
                      onClick={async () => {
                        await apiFetch(`/api/cms/admin/instructions/${item.id}`, { method: 'DELETE' });
                        queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'instructions'] });
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'teams' && (
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">Registered Teams</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {filteredTeams.length} team{filteredTeams.length === 1 ? '' : 's'} shown
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      placeholder="Search teams..."
                      value={teamSearch}
                      onChange={(e) => setTeamSearch(e.target.value)}
                      className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                  <button type="button" onClick={exportParticipantsCsv} className={primaryBtnClass}>
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Export Participants CSV</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {filteredTeams.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 hover:bg-slate-50 transition space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700">
                            {t.teamCode ?? t.teamNumber ?? t.id?.slice(0, 8)}
                          </span>
                          <span className="font-semibold text-slate-900 text-sm">{t.teamName}</span>
                          {t.department && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70">
                              {t.department}
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              t.status === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : t.status === 'REJECTED'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          <span className="font-medium text-slate-800">{t.leaderName ?? 'Leader'}</span> • {t.leaderEmail}
                          {t.leaderPhone ? ` • ${t.leaderPhone}` : ''} • {t.institution}
                        </div>
                      </div>
                      {t.status !== 'APPROVED' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => teamStatusMutation.mutate({ id: t.id, status: 'APPROVED' })}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => teamStatusMutation.mutate({ id: t.id, status: 'REJECTED' })}
                            className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {Array.isArray(t.members) && t.members.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/70 grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {t.members.map((m: any, idx: number) => (
                          <div key={m.id ?? idx} className="px-3 py-2 rounded-lg bg-white border border-slate-200/60 text-xs">
                            <div className="font-semibold text-slate-800">{m.fullName ?? m.name ?? 'Member'}</div>
                            <div className="text-slate-500 truncate">{m.email ?? '—'}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {[m.department, m.role].filter(Boolean).join(' • ') || 'Participant'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {filteredTeams.length === 0 && (
                  <div className="text-center py-8 text-sm text-slate-400">No teams match your search.</div>
                )}
              </div>
            </div>
          )}

          {active === 'announcements' && (
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Announcements</h2>
                <p className="text-xs text-slate-500 mt-0.5">Publish updates and notices to all participants.</p>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  placeholder="Announcement Title"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  className={inputClass}
                />
                <input
                  placeholder="Description"
                  value={newAnnouncement.description}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, description: e.target.value })}
                  className={inputClass}
                />
                <div className="flex gap-2">
                  <select
                    value={newAnnouncement.priority}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value })}
                    className={inputClass}
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="IMPORTANT">Important</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                  <button
                    onClick={async () => {
                      if (!newAnnouncement.title.trim()) return;
                      await apiFetch('/api/cms/admin/announcements', {
                        method: 'POST',
                        body: JSON.stringify(newAnnouncement),
                      });
                      setNewAnnouncement({ title: '', description: '', priority: 'NORMAL' });
                      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'announcements'] });
                    }}
                    className={`${primaryBtnClass} shrink-0`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Post</span>
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {announcementsQuery.data?.items.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/70"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 text-sm">{a.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {a.priority}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{a.description}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await apiFetch(`/api/cms/admin/announcements/${a.id}`, { method: 'DELETE' });
                        queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'announcements'] });
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'organizers' && (
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Organizer Management</h2>
                <p className="text-xs text-slate-500 mt-0.5">Create and manage admin portal accounts.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  placeholder="Full Name"
                  value={newOrganizer.fullName}
                  onChange={(e) => setNewOrganizer({ ...newOrganizer, fullName: e.target.value })}
                  className={inputClass}
                />
                <input
                  placeholder="Email"
                  value={newOrganizer.email}
                  onChange={(e) => setNewOrganizer({ ...newOrganizer, email: e.target.value })}
                  className={inputClass}
                />
                <input
                  type="password"
                  placeholder="Password (min 8 chars)"
                  value={newOrganizer.password}
                  onChange={(e) => setNewOrganizer({ ...newOrganizer, password: e.target.value })}
                  className={inputClass}
                />
                <select
                  value={newOrganizer.adminRole}
                  onChange={(e) => setNewOrganizer({ ...newOrganizer, adminRole: e.target.value })}
                  className={inputClass}
                >
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="EVENT_MANAGER">Event Manager</option>
                  <option value="REGISTRATION_MANAGER">Registration Manager</option>
                  <option value="CONTENT_MANAGER">Content Manager</option>
                  <option value="VIEWER">Viewer</option>
                </select>
              </div>
              <button
                onClick={async () => {
                  await apiFetch('/api/cms/admin/organizers', {
                    method: 'POST',
                    body: JSON.stringify(newOrganizer),
                  });
                  setNewOrganizer({ fullName: '', email: '', password: '', adminRole: 'CONTENT_MANAGER' });
                  queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'organizers'] });
                }}
                className={primaryBtnClass}
              >
                <Plus className="w-4 h-4" />
                <span>Create Organizer</span>
              </button>
              <div className="space-y-2">
                {organizersQuery.data?.organizers.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{o.fullName}</div>
                      <div className="text-xs text-slate-500">{o.email}</div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-semibold">
                      {o.adminRole ?? 'SUPER_ADMIN'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'quiz_builder' && (
            <div className="space-y-5">
              {/* Summary cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500">TOTAL QUIZZES</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {adminExamsQuery.data?.exams.length ?? 0}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500">DRAFT</div>
                  <div className="text-2xl font-bold text-amber-600 mt-1">
                    {adminExamsQuery.data?.exams.filter((e) => e.status === 'DRAFT').length ?? 0}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500">PUBLISHED</div>
                  <div className="text-2xl font-bold text-emerald-600 mt-1">
                    {adminExamsQuery.data?.exams.filter((e) => e.status === 'LIVE' || e.status === 'SCHEDULED').length ?? 0}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500">ARCHIVED</div>
                  <div className="text-2xl font-bold text-slate-500 mt-1">
                    {adminExamsQuery.data?.exams.filter((e) => e.status === 'CLOSED').length ?? 0}
                  </div>
                </div>
              </div>

              {/* Create New Quiz (Draft) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Create New Quiz (Draft)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Quizzes start in DRAFT status until you add questions and publish.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newExamTitle}
                    onChange={(e) => setNewExamTitle(e.target.value)}
                    placeholder="Quiz Title (e.g. Round 2 Tech Quiz)"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={newExamDesc}
                    onChange={(e) => setNewExamDesc(e.target.value)}
                    placeholder="Short Description"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    min={1}
                    max={300}
                    value={newExamDuration}
                    onChange={(e) => setNewExamDuration(Number(e.target.value))}
                    placeholder="Duration (minutes)"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={newExamMarks}
                    onChange={(e) => setNewExamMarks(Number(e.target.value))}
                    placeholder="Total Marks"
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newExamNegMarking}
                      onChange={(e) => setNewExamNegMarking(e.target.checked)}
                    />
                    <span>Enable Negative Marking</span>
                  </label>
                  <button
                    onClick={() => createExamMutation.mutate()}
                    disabled={createExamMutation.isPending || newExamTitle.trim().length < 3}
                    className={primaryBtnClass}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{createExamMutation.isPending ? 'Creating...' : 'Save Draft Quiz'}</span>
                  </button>
                </div>
              </div>

              {/* Quiz Listing Table */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900">All Quizzes</h3>
                  <input
                    type="text"
                    value={quizSearch}
                    onChange={(e) => setQuizSearch(e.target.value)}
                    placeholder="Search quizzes..."
                    className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200/80">
                      <tr>
                        <th className="px-3.5 py-2.5">Title</th>
                        <th className="px-3.5 py-2.5">Questions</th>
                        <th className="px-3.5 py-2.5">Duration</th>
                        <th className="px-3.5 py-2.5">Status</th>
                        <th className="px-3.5 py-2.5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(adminExamsQuery.data?.exams ?? [])
                        .filter((e) => e.title.toLowerCase().includes(quizSearch.toLowerCase()))
                        .map((ex) => (
                          <tr key={ex.id} className="hover:bg-slate-50/70">
                            <td className="px-3.5 py-2.5 font-semibold text-slate-900">{ex.title}</td>
                            <td className="px-3.5 py-2.5">{ex.questionCount ?? 0}</td>
                            <td className="px-3.5 py-2.5">{ex.durationMinutes ?? 40} min</td>
                            <td className="px-3.5 py-2.5">
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                                {ex.status}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  onClick={() => setPreviewExamId(ex.id)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                                >
                                  Preview
                                </button>
                                {ex.status === 'DRAFT' && (
                                  <button
                                    onClick={() => examActionMutation.mutate({ id: ex.id, action: 'publish' })}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                                  >
                                    Publish
                                  </button>
                                )}
                                {(ex.status === 'LIVE' || ex.status === 'SCHEDULED') && (
                                  <button
                                    onClick={() => examActionMutation.mutate({ id: ex.id, action: 'unpublish' })}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold"
                                  >
                                    Unpublish
                                  </button>
                                )}
                                {ex.status !== 'CLOSED' && (
                                  <button
                                    onClick={() => examActionMutation.mutate({ id: ex.id, action: 'archive' })}
                                    className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-semibold"
                                  >
                                    Archive
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {previewExamId && examPreviewQuery.data && (
                <div className="bg-blue-50/60 rounded-2xl border border-blue-200 p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                        Admin Preview (no attempt recorded)
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {examPreviewQuery.data.exam.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => setPreviewExamId('')}
                      className={secondaryBtnClass}
                    >
                      Close Preview
                    </button>
                  </div>
                  <div className="space-y-2">
                    {examPreviewQuery.data.questions.map((q, idx) => (
                      <div key={q.id} className="p-3.5 rounded-xl bg-white border border-blue-100">
                        <div className="text-xs font-bold text-slate-900">
                          Q{idx + 1}. {q.prompt} ({q.marks} mark)
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {q.options.map((o) => (
                            <span
                              key={o.id}
                              className={`text-xs px-2 py-0.5 rounded-lg border ${
                                o.isCorrect
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {o.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Create Quiz Question</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add a multiple-choice question to the active exam.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700">Section</label>
                    <select
                      value={qSectionId || adminQuestionsQuery.data?.sections?.[0]?.id || ''}
                      onChange={(e) => setQSectionId(e.target.value)}
                      className={inputClass}
                    >
                      {adminQuestionsQuery.data?.sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Marks</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={qMarks}
                      onChange={(e) => setQMarks(Number(e.target.value))}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Question Prompt</label>
                  <textarea
                    rows={3}
                    value={qPrompt}
                    onChange={(e) => setQPrompt(e.target.value)}
                    placeholder="Enter the question text (minimum 5 characters)..."
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Options (select the correct answer)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {qOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={qCorrectIdx === idx}
                          onChange={() => setQCorrectIdx(idx)}
                          className="accent-blue-600"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const next = [...qOptions];
                            next[idx] = e.target.value;
                            setQOptions(next);
                          }}
                          placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => createQuestionMutation.mutate()}
                  disabled={createQuestionMutation.isPending || qPrompt.trim().length < 5}
                  className={primaryBtnClass}
                >
                  <Plus className="w-4 h-4" />
                  <span>{createQuestionMutation.isPending ? 'Saving...' : 'Add Question'}</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900">
                  Existing Questions ({adminQuestionsQuery.data?.questions.length ?? 0})
                </h3>
                <div className="space-y-2.5">
                  {adminQuestionsQuery.data?.questions.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-semibold">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            {q.section.name}
                          </span>
                          <span className="text-slate-500">{q.marks} mark(s)</span>
                          {!q.isActive && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-slate-900">{q.prompt}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {q.options.map((o) => (
                            <span
                              key={o.id}
                              className={`text-xs px-2.5 py-0.5 rounded-lg border ${
                                o.isCorrect
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold'
                                  : 'bg-white border-slate-200 text-slate-600'
                              }`}
                            >
                              {o.label}
                            </span>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={() => deleteQuestionMutation.mutate(q.id)}
                        disabled={deleteQuestionMutation.isPending}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        title="Delete / deactivate question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === 'quiz_results' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Participant Quiz Results</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Evaluate submitted attempts and publish team rankings.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={activeExamId}
                    onChange={(e) => setSelectedExamId(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    {adminExamsQuery.data?.exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.title} ({ex.status})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={exportTop20ParticipantsCsv}
                    disabled={!activeExamId || exportingTopTeams}
                    className={secondaryBtnClass}
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{exportingTopTeams ? 'Exporting...' : 'Export Top 20 Participants CSV'}</span>
                  </button>
                  <button
                    onClick={() => evaluateMutation.mutate()}
                    disabled={!activeExamId || evaluateMutation.isPending}
                    className={primaryBtnClass}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>{evaluateMutation.isPending ? 'Evaluating...' : 'Evaluate Attempts'}</span>
                  </button>
                  {quizResultsQuery.data?.exam.resultsPublished ? (
                    <button
                      onClick={() => publishResultsMutation.mutate(false)}
                      disabled={publishResultsMutation.isPending}
                      className={secondaryBtnClass}
                    >
                      <span>Unpublish Results</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => publishResultsMutation.mutate(true)}
                      disabled={!activeExamId || publishResultsMutation.isPending}
                      className={primaryBtnClass}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Publish Results</span>
                    </button>
                  )}
                </div>
              </div>

              {quizResultsQuery.data && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-[11px] font-semibold text-slate-500">SUBMITTED ATTEMPTS</div>
                      <div className="text-xl font-bold text-slate-900 mt-1">
                        {quizResultsQuery.data.summary?.submittedAttempts ?? 0}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-[11px] font-semibold text-slate-500">EVALUATED</div>
                      <div className="text-xl font-bold text-slate-900 mt-1">
                        {quizResultsQuery.data.summary?.evaluatedAttempts ?? 0}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-[11px] font-semibold text-slate-500">COMPLETED TEAMS</div>
                      <div className="text-xl font-bold text-emerald-700 mt-1">
                        {quizResultsQuery.data.summary?.completedTeamResults ?? 0}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-[11px] font-semibold text-slate-500">PUBLICATION</div>
                      <div className="text-sm font-bold text-slate-900 mt-1.5">
                        {quizResultsQuery.data.exam?.resultsPublished ? 'PUBLISHED' : 'DRAFT'}
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200/80">
                        <tr>
                          <th className="px-3.5 py-2.5">Rank</th>
                          <th className="px-3.5 py-2.5">Team</th>
                          <th className="px-3.5 py-2.5">Members</th>
                          <th className="px-3.5 py-2.5">Scores (M1/M2/M3)</th>
                          <th className="px-3.5 py-2.5">Average</th>
                          <th className="px-3.5 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(quizTeamResultsQuery.data?.teams ?? []).map((tr) => (
                          <tr key={tr.id} className="hover:bg-slate-50/70">
                            <td className="px-3.5 py-2.5 font-bold text-slate-900">{tr.rank ?? '—'}</td>
                            <td className="px-3.5 py-2.5">
                              <div className="font-semibold text-slate-900">{tr.team?.name ?? '—'}</div>
                              <div className="text-[11px] text-slate-500">{tr.team?.teamCode ?? '—'}</div>
                            </td>
                            <td className="px-3.5 py-2.5">{tr.submittedMembersCount}/3</td>
                            <td className="px-3.5 py-2.5 font-semibold">
                              {tr.member1Score ?? '—'} / {tr.member2Score ?? '—'} / {tr.member3Score ?? '—'}
                            </td>
                            <td className="px-3.5 py-2.5">{tr.averageScore ?? '—'}</td>
                            <td className="px-3.5 py-2.5">
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                                {tr.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Top 20 Ranked Teams &amp; Participants
                        </h3>
                        <p className="text-xs text-slate-500">
                          Completed teams ranked by total team score, with their 3 participants.
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {topTeamsQuery.data?.teams?.length ?? 0} / 20 Teams
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200/80">
                          <tr>
                            <th className="px-3.5 py-2.5">Rank</th>
                            <th className="px-3.5 py-2.5">Team</th>
                            <th className="px-3.5 py-2.5">Institution</th>
                            <th className="px-3.5 py-2.5">Team Score</th>
                            <th className="px-3.5 py-2.5">Participants</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(topTeamsQuery.data?.teams ?? []).map((team) => (
                            <tr key={team.id} className="hover:bg-slate-50/70 align-top">
                              <td className="px-3.5 py-2.5 font-bold text-slate-900">#{team.rank}</td>
                              <td className="px-3.5 py-2.5">
                                <div className="font-semibold text-slate-900">{team.teamName}</div>
                                <div className="text-[11px] text-slate-500">{team.teamCode}</div>
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-700">{team.institution}</td>
                              <td className="px-3.5 py-2.5 font-bold text-emerald-700">
                                {team.teamScore ?? '—'}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <div className="space-y-1">
                                  {team.participants.map((p) => (
                                    <div key={p.memberId} className="text-[11px] text-slate-700">
                                      <span className="font-semibold">{p.fullName}</span>
                                      {p.isCaptain ? ' (Captain)' : ''} — {p.email}
                                      {p.totalScore !== null ? ` (${p.totalScore} pts)` : ''}
                                    </div>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          ))}
                          {(topTeamsQuery.data?.teams ?? []).length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-3.5 py-4 text-center text-slate-500">
                                No completed ranked teams yet. Run &ldquo;Evaluate Attempts&rdquo; first.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Participant Completion Time & Integrity Logs */}
                  <div className="pt-4 space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Participant Completion Time &amp; Integrity Logs
                      </h3>
                      <p className="text-xs text-slate-500">
                        Total time taken across 30 questions, strike count, and recorded violations.
                      </p>
                    </div>
                    <div className="overflow-x-auto border border-[#DADCE0] rounded-2xl bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8F9FA] text-[#5F6368] font-semibold border-b border-[#DADCE0]">
                          <tr>
                            <th className="px-4 py-3">Participant</th>
                            <th className="px-4 py-3">Team</th>
                            <th className="px-4 py-3">Score</th>
                            <th className="px-4 py-3">Individual Time</th>
                            <th className="px-4 py-3">Team Total Time</th>
                            <th className="px-4 py-3">Fair-Play Strikes</th>
                            <th className="px-4 py-3 text-right">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(quizParticipantResultsQuery.data?.participants ?? []).map((p) => {
                            const strikeBadge =
                              p.strikesCount === 0
                                ? {
                                    label: '0/3 Clean',
                                    cls: 'bg-emerald-50 text-[#34A853] border-emerald-200',
                                  }
                                : p.strikesCount < 3
                                  ? {
                                      label: `${p.strikesCount}/3 Warned`,
                                      cls: 'bg-amber-50 text-amber-800 border-amber-200',
                                    }
                                  : {
                                      label: `${Math.min(3, p.strikesCount)}/3 Flagged`,
                                      cls: 'bg-red-50 text-[#EA4335] border-red-200',
                                    };
                            return (
                              <tr key={p.attemptId} className="hover:bg-[#F8F9FA]">
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-[#202124]">{p.fullName}</div>
                                  <div className="text-[11px] text-[#5F6368]">{p.email}</div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-[#202124]">{p.teamName}</div>
                                  <div className="text-[11px] font-mono text-[#5F6368]">{p.teamCode}</div>
                                </td>
                                <td className="px-4 py-3 font-semibold text-[#202124]">
                                  {p.totalScore !== null ? `${p.totalScore}/${p.maxMarks ?? 30}` : p.status}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-50 text-[#1A73E8] border border-blue-200 font-mono font-semibold tabular-nums">
                                    {formatDurationShort(p.totalTimeTakenSeconds)}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] font-mono font-semibold tabular-nums">
                                    {formatDurationShort(p.teamTotalTimeSeconds ?? p.totalTimeTakenSeconds)}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-semibold ${strikeBadge.cls}`}
                                  >
                                    {strikeBadge.label}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedIntegrityParticipant(p)}
                                    className="px-3 py-1.5 rounded-xl border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-[#1A73E8] font-semibold text-[11px] cursor-pointer"
                                  >
                                    Time &amp; Integrity Details
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {(quizParticipantResultsQuery.data?.participants ?? []).length === 0 && (
                            <tr>
                              <td colSpan={7} className="px-4 py-6 text-center text-[#5F6368]">
                                No participant attempts recorded yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {selectedIntegrityParticipant && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div className="bg-white border border-[#DADCE0] rounded-2xl shadow-xl max-w-xl w-full overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />
                <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#202124]">
                      Integrity &amp; Timing Log — {selectedIntegrityParticipant.fullName}
                    </h3>
                    <p className="text-xs text-[#5F6368]">
                      {selectedIntegrityParticipant.teamName} ({selectedIntegrityParticipant.teamCode}) &bull;{' '}
                      {selectedIntegrityParticipant.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedIntegrityParticipant(null)}
                    className="px-3 py-1.5 rounded-xl border border-[#DADCE0] text-xs font-semibold text-[#5F6368] hover:bg-[#F8F9FA] cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="text-[10px] font-semibold uppercase text-[#5F6368]">Start Time</div>
                      <div className="font-semibold text-[#202124] mt-1">
                        {new Date(selectedIntegrityParticipant.startedAt).toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="text-[10px] font-semibold uppercase text-[#5F6368]">End Time</div>
                      <div className="font-semibold text-[#202124] mt-1">
                        {selectedIntegrityParticipant.submittedAt
                          ? new Date(selectedIntegrityParticipant.submittedAt).toLocaleTimeString()
                          : 'In Progress'}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="text-[10px] font-semibold uppercase text-[#5F6368]">Total Duration</div>
                      <div className="font-mono font-bold text-[#1A73E8] mt-1">
                        {formatDurationShort(selectedIntegrityParticipant.totalTimeTakenSeconds)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="text-[10px] font-semibold uppercase text-[#5F6368]">Reason</div>
                      <div className="font-semibold text-[#202124] mt-1 truncate">
                        {selectedIntegrityParticipant.submissionReason}
                      </div>
                    </div>
                  </div>

                  {selectedIntegrityParticipant.questionTimes &&
                    selectedIntegrityParticipant.questionTimes.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-bold text-[#202124]">
                          Per-Question Solve Times ({selectedIntegrityParticipant.questionTimes.length} Questions)
                        </div>
                        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                          {selectedIntegrityParticipant.questionTimes.map((qt) => (
                            <div
                              key={`${qt.questionNumber}-${qt.questionId}`}
                              className="p-2 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-center"
                            >
                              <div className="text-[10px] font-bold text-[#5F6368]">Q{qt.questionNumber}</div>
                              <div className="text-xs font-mono font-bold text-[#1A73E8]">
                                {qt.timeTakenSeconds}s
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="space-y-2">
                    <div className="font-bold text-[#202124]">
                      Recorded Violations ({selectedIntegrityParticipant.violations.length})
                    </div>
                    {selectedIntegrityParticipant.violations.length === 0 ? (
                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#34A853] font-semibold">
                        No violations recorded. Clean attempt.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {selectedIntegrityParticipant.violations.map((v) => (
                          <div
                            key={v.id}
                            className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] flex items-start justify-between gap-3"
                          >
                            <div className="space-y-0.5">
                              <div className="font-mono font-bold text-[#EA4335]">
                                {v.type}
                                {v.questionNumber ? ` • Q${v.questionNumber}` : ''}
                              </div>
                              {v.details && <div className="text-[#5F6368]">{v.details}</div>}
                            </div>
                            <span className="text-[11px] font-mono text-[#5F6368] shrink-0">
                              {new Date(v.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
