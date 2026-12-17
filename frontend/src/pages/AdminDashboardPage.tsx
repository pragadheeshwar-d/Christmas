import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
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
  | 'logs';

const SIDEBAR_GROUPS: Array<{
  label: string;
  items: Array<{ id: SectionId; title: string; icon: any }>;
}> = [
  {
    label: 'MAIN',
    items: [{ id: 'overview', title: 'Overview', icon: LayoutDashboard }],
  },
  {
    label: 'EVENT MANAGEMENT',
    items: [
      { id: 'hero', title: 'Homepage Content', icon: Home },
      { id: 'about', title: 'About Event', icon: Info },
      { id: 'schedule', title: 'Schedule Management', icon: Calendar },
      { id: 'rules', title: 'Rules & Regulations', icon: ShieldCheck },
      { id: 'instructions', title: 'Instructions', icon: BookOpen },
      { id: 'contact', title: 'Contact Information', icon: Mail },
    ],
  },
  {
    label: 'REGISTRATION MANAGEMENT',
    items: [
      { id: 'teams', title: 'Team Registrations', icon: Users },
      { id: 'registration_settings', title: 'Registration Settings', icon: Settings },
    ],
  },
  {
    label: 'COMMUNICATION',
    items: [{ id: 'announcements', title: 'Announcements', icon: Megaphone }],
  },
  {
    label: 'ADMINISTRATION',
    items: [
      { id: 'organizers', title: 'Organizer Management', icon: UserCog },
      { id: 'logs', title: 'Activity Logs', icon: Activity },
    ],
  },
];

export function AdminDashboardPage() {
  const [active, setActive] = useState<SectionId>('overview');
  const [statusMsg, setStatusMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const analytics = useQuery({
    queryKey: ['cms', 'admin', 'analytics'],
    queryFn: () =>
      apiFetch<{
        totalTeams: number;
        approvedTeams: number;
        pendingTeams: number;
        rejectedTeams: number;
        totalParticipants: number;
      }>('/api/cms/admin/analytics'),
  });

  const cmsSections = useQuery({
    queryKey: ['cms', 'admin', 'sections'],
    queryFn: () => apiFetch<{ sections: Record<string, any> }>('/api/cms/admin/sections'),
  });

  const teamsQuery = useQuery({
    queryKey: ['admin', 'teams'],
    queryFn: () =>
      apiFetch<{
        teams: Array<{
          id: string;
          teamCode: string;
          name: string;
          status: string;
          createdAt: string;
          members: Array<{ fullName: string; email: string; phone: string | null; isCaptain: boolean }>;
        }>;
      }>('/api/admin/teams'),
    enabled: active === 'teams',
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
      <div className="festive-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#34516B] pb-4">
          <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => saveDraft(slug)}
              className="px-4 py-2 rounded-full bg-white/5 border border-[#66D9EF]/50 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/10 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#66D9EF]" />
              <span>Save Draft</span>
            </button>
            <button
              onClick={() => publishSection(slug)}
              className="gold-btn px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish Live</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.key} className={f.multiline ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-medium text-[#C7D5E5] mb-1.5">{f.label}</label>
              {f.multiline ? (
                <textarea
                  rows={3}
                  value={data[f.key] ?? ''}
                  onChange={(e) => updateField(slug, f.key, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#07182D] border border-[#34516B] text-white text-sm focus:outline-none focus:border-[#66D9EF]"
                />
              ) : (
                <input
                  type={f.type ?? 'text'}
                  value={data[f.key] ?? ''}
                  onChange={(e) => updateField(slug, f.key, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#07182D] border border-[#34516B] text-white text-sm focus:outline-none focus:border-[#66D9EF]"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Admin Top Bar */}
      <header className="border-b border-[#34516B] bg-[#07182D]/85 backdrop-blur-xl px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="font-display font-bold text-white tracking-wide text-sm sm:text-base">
          TechXmas 2026 · by GDGoC KCE <span className="text-[#66D9EF] font-sans text-xs font-semibold ml-1.5">ADMIN</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-full bg-white/5 border border-[#66D9EF]/40 text-white hover:bg-white/10 transition"
          >
            View Live Site ↗
          </a>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-6">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 festive-card rounded-2xl p-4 space-y-5 h-fit">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 text-[10px] font-bold tracking-widest uppercase text-[#66D9EF] mb-1.5">
              {group.label}
            </div>
            <div className="space-y-1">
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
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-[#E63946] text-white shadow-md'
                        : 'text-[#C7D5E5] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </aside>

      {/* Main Content */}
      <div className="flex-1 space-y-6">
        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-sm">
            {statusMsg}
          </div>
        )}

        {active === 'overview' && (
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold text-white">Event Overview</h1>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Teams', value: analytics.data?.totalTeams ?? 0 },
                { label: 'Total Participants', value: analytics.data?.totalParticipants ?? 0 },
                { label: 'Approved', value: analytics.data?.approvedTeams ?? 0 },
                { label: 'Pending', value: analytics.data?.pendingTeams ?? 0 },
                { label: 'Rejected', value: analytics.data?.rejectedTeams ?? 0 },
              ].map((stat) => (
                <div key={stat.label} className="festive-card rounded-2xl p-5">
                  <div className="text-xs text-[#C7D5E5]">{stat.label}</div>
                  <div className="text-3xl font-bold text-white mt-1">{stat.value}</div>
                </div>
              ))}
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
            { key: 'description', label: 'Support Description', multiline: true },
          ])}

        {active === 'registration_settings' &&
          renderJsonEditor('registration_settings', 'Registration Settings', [
            { key: 'deadline', label: 'Registration Deadline' },
            { key: 'closedMessage', label: 'Closed Message', multiline: true },
            { key: 'confirmationMessage', label: 'Confirmation Message', multiline: true },
          ])}

        {active === 'schedule' && (
          <div className="festive-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Schedule Management</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                placeholder="Activity Title"
                value={newSchedule.title}
                onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
              <input
                placeholder="Date (e.g. Dec 25, 2026)"
                value={newSchedule.dateLabel}
                onChange={(e) => setNewSchedule({ ...newSchedule, dateLabel: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
              <div className="flex gap-2">
                <input
                  placeholder="Time (e.g. 4:00 PM)"
                  value={newSchedule.timeLabel}
                  onChange={(e) => setNewSchedule({ ...newSchedule, timeLabel: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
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
                  className="gold-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {scheduleQuery.data?.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-[#34516B]">
                  <div>
                    <div className="font-semibold text-white text-sm">{item.title}</div>
                    <div className="text-xs text-[#C7D5E5]">{item.dateLabel} • {item.timeLabel}</div>
                  </div>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/cms/admin/schedule/${item.id}`, { method: 'DELETE' });
                      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'schedule'] });
                    }}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'rules' && (
          <div className="festive-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Rules &amp; Regulations</h2>
            <div className="flex gap-2">
              <input
                placeholder="Add new rule..."
                value={newRule}
                onChange={(e) => setNewRule(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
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
                className="gold-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              >
                Add Rule
              </button>
            </div>
            <div className="space-y-2">
              {rulesQuery.data?.items.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-[#34516B] text-sm text-white">
                  <span>{r.content}</span>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/cms/admin/rules/${r.id}`, { method: 'DELETE' });
                      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'rules'] });
                    }}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'instructions' && (
          <div className="festive-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Instructions</h2>
            <div className="flex gap-2">
              <input
                placeholder="Add new instruction..."
                value={newInstruction}
                onChange={(e) => setNewInstruction(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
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
                className="gold-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              >
                Add Instruction
              </button>
            </div>
            <div className="space-y-2">
              {instructionsQuery.data?.items.map((i) => (
                <div key={i.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-[#34516B] text-sm text-white">
                  <span>{i.content}</span>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/cms/admin/instructions/${i.id}`, { method: 'DELETE' });
                      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'instructions'] });
                    }}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'teams' && (
          <div className="festive-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-white">Team Registrations</h2>
              <div className="flex items-center gap-2">
                <input
                  placeholder="Search team..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-xs text-white"
                />
                <a
                  href="/api/admin/export/results.csv"
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-[#66D9EF]/40 text-xs text-white inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#66D9EF]" />
                  <span>Export CSV</span>
                </a>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-[#66D9EF] border-b border-[#34516B]">
                  <tr>
                    <th className="py-3 px-3">Reg ID</th>
                    <th className="py-3 px-3">Team Name</th>
                    <th className="py-3 px-3">Members</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#34516B]/50">
                  {teamsQuery.data?.teams
                    .filter((t) => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map((t) => (
                      <tr key={t.id}>
                        <td className="py-3 px-3 font-mono text-xs text-[#66D9EF]">{t.teamCode}</td>
                        <td className="py-3 px-3 font-semibold text-white">{t.name}</td>
                        <td className="py-3 px-3 text-xs text-[#C7D5E5]">
                          {t.members.map((m) => m.fullName).join(', ')}
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold">{t.status}</td>
                        <td className="py-3 px-3 text-right space-x-2">
                          <button
                            onClick={() => teamStatusMutation.mutate({ id: t.id, status: 'APPROVED' })}
                            className="p-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/40 cursor-pointer"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => teamStatusMutation.mutate({ id: t.id, status: 'REJECTED' })}
                            className="p-1.5 rounded-lg bg-rose-600/20 text-rose-300 hover:bg-rose-600/40 cursor-pointer"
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
          </div>
        )}

        {active === 'announcements' && (
          <div className="festive-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Announcements</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                placeholder="Announcement Title"
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
              <select
                value={newAnnouncement.priority}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              >
                <option value="NORMAL">Normal Priority</option>
                <option value="URGENT">Urgent</option>
              </select>
              <textarea
                rows={2}
                placeholder="Announcement Description"
                value={newAnnouncement.description}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, description: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
            </div>
            <button
              onClick={async () => {
                if (!newAnnouncement.title.trim()) return;
                await apiFetch('/api/cms/admin/announcements', {
                  method: 'POST',
                  body: JSON.stringify({ ...newAnnouncement, isPublished: true }),
                });
                setNewAnnouncement({ title: '', description: '', priority: 'NORMAL' });
                queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'announcements'] });
              }}
              className="gold-btn px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
            >
              Publish Announcement
            </button>
            <div className="space-y-2">
              {announcementsQuery.data?.items.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-[#34516B]">
                  <div>
                    <div className="font-semibold text-white text-sm">
                      {a.title} <span className="text-[10px] text-[#66D9EF] ml-1">({a.priority})</span>
                    </div>
                    <div className="text-xs text-[#C7D5E5]">{a.description}</div>
                  </div>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/cms/admin/announcements/${a.id}`, { method: 'DELETE' });
                      queryClient.invalidateQueries({ queryKey: ['cms', 'admin', 'announcements'] });
                    }}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'organizers' && (
          <div className="festive-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Organizer Management</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                placeholder="Full Name"
                value={newOrganizer.fullName}
                onChange={(e) => setNewOrganizer({ ...newOrganizer, fullName: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
              <input
                placeholder="Email"
                value={newOrganizer.email}
                onChange={(e) => setNewOrganizer({ ...newOrganizer, email: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
              <input
                type="password"
                placeholder="Password (min 8 chars)"
                value={newOrganizer.password}
                onChange={(e) => setNewOrganizer({ ...newOrganizer, password: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
              />
              <select
                value={newOrganizer.adminRole}
                onChange={(e) => setNewOrganizer({ ...newOrganizer, adminRole: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-[#07182D] border border-[#34516B] text-sm text-white"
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
              className="gold-btn px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
            >
              Create Organizer
            </button>
            <div className="space-y-2">
              {organizersQuery.data?.organizers.map((o) => (
                <div key={o.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-[#34516B] text-sm">
                  <div>
                    <div className="font-semibold text-white">{o.fullName}</div>
                    <div className="text-xs text-[#C7D5E5]">{o.email}</div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#66D9EF]/15 text-[#66D9EF] font-semibold">
                    {o.adminRole ?? 'SUPER_ADMIN'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'logs' && (
          <div className="festive-card rounded-2xl p-6">
            <h2 className="font-display text-2xl font-bold text-white mb-2">Activity Logs</h2>
            <p className="text-sm text-[#C7D5E5]">
              All CMS publications, team approvals, and organizer updates are recorded in the database audit log.
            </p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
