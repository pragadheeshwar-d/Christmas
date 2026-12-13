import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../services/api';
import { Plus, Trash2, Search } from 'lucide-react';

interface OptionItem {
  id?: string;
  label: string;
  isCorrect: boolean;
}

interface QuestionItem {
  id: string;
  prompt: string;
  codeSnippet: string | null;
  marks: number;
  isActive: boolean;
  section: { id: string; name: string; slug: string };
  options: OptionItem[];
}

export function QuestionManagementPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);

  const [sectionId, setSectionId] = useState('');
  const [prompt, setPrompt] = useState('');
  const [marks, setMarks] = useState(1);
  const [options, setOptions] = useState<OptionItem[]>([
    { label: '', isCorrect: true },
    { label: '', isCorrect: false },
    { label: '', isCorrect: false },
    { label: '', isCorrect: false },
  ]);
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'questions'],
    queryFn: () =>
      apiFetch<{
        questions: QuestionItem[];
        sections: Array<{ id: string; name: string; slug: string }>;
      }>('/api/admin/questions'),
  });

  const createMutation = useMutation({
    mutationFn: (payload: object) =>
      apiFetch('/api/admin/questions', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      setShowForm(false);
      setPrompt('');
      setError('');
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Failed to create question'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/admin/questions/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] }),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSectionId = sectionId || data?.sections[0]?.id || '';
    createMutation.mutate({
      sectionId: targetSectionId,
      prompt,
      marks: Number(marks),
      options: options.filter((o) => o.label.trim().length > 0),
    });
  };

  const filtered = (data?.questions ?? []).filter((q) => {
    const matchesSearch = q.prompt.toLowerCase().includes(search.toLowerCase());
    const matchesSection = sectionFilter === 'all' || q.section.id === sectionFilter;
    return matchesSearch && matchesSection;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          >
            <option value="all">All Sections</option>
            {data?.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Question</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="p-5 rounded-2xl bg-[#0b1326] border border-emerald-800/60 space-y-4">
          <h3 className="font-semibold text-white">Create Question</h3>
          {error && <div className="p-2.5 rounded-lg bg-rose-950 text-rose-200 text-xs">{error}</div>}
          <div className="grid sm:grid-cols-2 gap-3">
            <select
              value={sectionId || data?.sections[0]?.id || ''}
              onChange={(e) => setSectionId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            >
              {data?.sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={10}
              value={marks}
              onChange={(e) => setMarks(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              placeholder="Marks"
            />
          </div>
          <textarea
            required
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Question prompt..."
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          />
          <div className="space-y-2">
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctOption"
                  checked={opt.isCorrect}
                  onChange={() =>
                    setOptions((prev) => prev.map((o, i) => ({ ...o, isCorrect: i === idx })))
                  }
                />
                <input
                  value={opt.label}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((o, i) => (i === idx ? { ...o, label: e.target.value } : o))
                    )
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
          >
            {createMutation.isPending ? 'Saving...' : 'Save Question'}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="text-slate-400 text-sm">Loading questions...</div>
      ) : filtered.length === 0 ? (
        <div className="text-slate-400 text-sm p-6 rounded-2xl bg-[#0b1326] border border-slate-800">
          No questions match your filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <div key={q.id} className="p-4 rounded-2xl bg-[#0b1326] border border-slate-800 flex justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs mb-1">
                  <span className="text-amber-400 font-semibold">{q.section.name}</span>
                  <span className="text-slate-400">&bull; {q.marks}m</span>
                  {!q.isActive && <span className="text-rose-400 font-semibold">(Inactive)</span>}
                </div>
                <p className="text-sm text-white">{q.prompt}</p>
              </div>
              <button
                onClick={() => {
                  if (window.confirm('Delete or deactivate this question?')) {
                    deleteMutation.mutate(q.id);
                  }
                }}
                className="p-2 h-fit rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-300 cursor-pointer"
                title="Delete / Deactivate"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
