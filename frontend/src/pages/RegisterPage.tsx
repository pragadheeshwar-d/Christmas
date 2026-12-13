import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { CheckCircle2, UserPlus } from 'lucide-react';

export function RegisterPage() {
  const [teamName, setTeamName] = useState('');
  const [institution, setInstitution] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [captainEmail, setCaptainEmail] = useState('');
  const [captainPhone, setCaptainPhone] = useState('');
  const [password, setPassword] = useState('');
  const [member2Name, setMember2Name] = useState('');
  const [member2Email, setMember2Email] = useState('');
  const [includeMember3, setIncludeMember3] = useState(false);
  const [member3Name, setMember3Name] = useState('');
  const [member3Email, setMember3Email] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registeredTeam, setRegisteredTeam] = useState<{ teamCode: string; name: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        teamName,
        institution,
        captainName,
        captainEmail,
        captainPhone,
        password,
        member2: { fullName: member2Name, email: member2Email },
        ...(includeMember3 && member3Name && member3Email
          ? { member3: { fullName: member3Name, email: member3Email } }
          : {}),
      };

      const res = await apiFetch<{ team: { teamCode: string; name: string } }>('/api/teams/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setRegisteredTeam(res.team);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (registeredTeam) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="p-8 rounded-2xl bg-[#0b1326] border border-emerald-700/60 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Team Registered!</h2>
          <p className="text-slate-300 text-sm mb-4">
            Your team <strong className="text-white">{registeredTeam.name}</strong> has been registered.
          </p>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 mb-5">
            <span className="text-xs text-slate-400 block">Team Registration ID</span>
            <span className="text-lg font-mono font-bold text-amber-400">{registeredTeam.teamCode}</span>
          </div>
          <p className="text-xs text-slate-400 mb-6">
            An organizer must approve your team before you can log in and start the exam.
          </p>
          <Link
            to="/login"
            className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0b1326] border border-slate-800">
        <div className="flex items-center gap-2.5 mb-6">
          <UserPlus className="w-6 h-6 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Team Registration (2–3 Members)</h1>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Team Name</label>
              <input
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                placeholder="e.g. NorthPole Hackers"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">College / Institution</label>
              <input
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                placeholder="e.g. St. Xavier's Institute"
              />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <h2 className="text-sm font-semibold text-amber-400 mb-3">Team Captain (Authorized Login)</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Captain Full Name"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
              <input
                required
                type="email"
                placeholder="Captain Email"
                value={captainEmail}
                onChange={(e) => setCaptainEmail(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
              <input
                required
                placeholder="Captain Contact Number"
                value={captainPhone}
                onChange={(e) => setCaptainPhone(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
              <input
                required
                type="password"
                minLength={8}
                placeholder="Password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <h2 className="text-sm font-semibold text-emerald-400 mb-3">Member 2 (Required)</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Member 2 Full Name"
                value={member2Name}
                onChange={(e) => setMember2Name(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
              <input
                required
                type="email"
                placeholder="Member 2 Email"
                value={member2Email}
                onChange={(e) => setMember2Email(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={includeMember3}
                onChange={(e) => setIncludeMember3(e.target.checked)}
                className="rounded border-slate-600"
              />
              <span>Add Member 3 (Optional)</span>
            </label>
            {includeMember3 && (
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Member 3 Full Name"
                  value={member3Name}
                  onChange={(e) => setMember3Name(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Member 3 Email"
                  value={member3Email}
                  onChange={(e) => setMember3Email(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold transition cursor-pointer"
          >
            {submitting ? 'Registering Team...' : 'Complete Team Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}
