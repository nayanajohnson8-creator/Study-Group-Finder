import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, BookOpen, Calendar, HelpCircle, Loader2, Save, CheckCircle } from 'lucide-react';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [major, setMajor] = useState(user?.major || '');
  const [gradYear, setGradYear] = useState(user?.gradYear || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [interestsInput, setInterestsInput] = useState(user?.interests?.join(', ') || '');
  
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      return setError('Name cannot be empty.');
    }

    try {
      setError('');
      setSuccess(false);
      setSubmitting(true);
      
      const interests = interestsInput
        ? interestsInput.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [];

      await updateProfile({
        name,
        major,
        gradYear,
        bio,
        interests,
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000); // Reset success after 3s
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header card */}
      <div className="glass-card rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden flex items-center space-x-4">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="bg-indigo-600 p-4.5 rounded-2xl text-white font-extrabold shadow-lg shadow-indigo-500/25 shrink-0 text-xl md:text-2xl">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="relative z-10 min-w-0">
          <h1 className="text-xl md:text-2xl font-extrabold text-white truncate">{user?.name}</h1>
          <p className="text-slate-400 text-xs md:text-sm mt-0.5">{user?.email}</p>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 md:p-8">
        <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">Update Academic Profile</h2>
        
        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/30 text-emerald-300 text-sm flex items-center space-x-2">
            <CheckCircle className="h-4.5 w-4.5" />
            <span>Profile successfully updated!</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-900/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider" htmlFor="name">
                Full Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <User className="h-4.5 w-4.5" />
                </span>
                <input
                  id="name"
                  type="text"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                className="w-full bg-slate-900/40 border border-slate-800 text-slate-500 rounded-xl px-4 py-2.5 text-sm cursor-not-allowed"
                value={user?.email || ''}
              />
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider" htmlFor="major">
                Major / Field of Study
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <BookOpen className="h-4.5 w-4.5" />
                </span>
                <input
                  id="major"
                  type="text"
                  placeholder="e.g. Computer Science"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all placeholder-slate-700"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider" htmlFor="gradYear">
                Graduation Year
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Calendar className="h-4.5 w-4.5" />
                </span>
                <input
                  id="gradYear"
                  type="text"
                  placeholder="e.g. 2027"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all placeholder-slate-700"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider" htmlFor="interests">
              Study Interests / Course Tags (comma separated)
            </label>
            <input
              id="interests"
              type="text"
              placeholder="e.g. React, Calculus, Data Science"
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-700"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider" htmlFor="bio">
              Short Bio
            </label>
            <textarea
              id="bio"
              rows={3}
              placeholder="Tell other students about your study habits, goals, or schedule preferences..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-700"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-5 rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center space-x-2 text-sm cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="h-4.5 w-4.5" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
