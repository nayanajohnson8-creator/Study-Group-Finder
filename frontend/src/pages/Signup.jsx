import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Mail, Lock, User as UserIcon, BookOpen, Loader2, ArrowRight } from 'lucide-react';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [major, setMajor] = useState('');
  const [gradYear, setGradYear] = useState('');
  const [bio, setBio] = useState('');
  const [interestsInput, setInterestsInput] = useState('');
  
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      return setError('Please fill in all required fields.');
    }

    try {
      setError('');
      setSubmitting(true);
      
      const interests = interestsInput
        ? interestsInput.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [];

      await signup({
        name,
        email,
        password,
        major,
        gradYear,
        bio,
        interests,
      });

      navigate('/');
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full glass-card rounded-3xl p-8 md:p-10 relative overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-500/30 mb-4">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-center text-white">Create Account</h2>
          <p className="text-slate-400 text-sm mt-1 text-center">
            Join the student study network
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-900/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Required Fields */}
            <div className="space-y-4">
              <h3 className="text-slate-300 text-xs font-bold uppercase tracking-wider mb-1">Credentials</h3>
              
              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="name">
                  Full Name *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <UserIcon className="h-4.5 w-4.5" />
                  </span>
                  <input
                    id="name"
                    type="text"
                    required
                    className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all placeholder-slate-500"
                    placeholder="Alice Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="email">
                  University Email *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Mail className="h-4.5 w-4.5" />
                  </span>
                  <input
                    id="email"
                    type="email"
                    required
                    className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all placeholder-slate-500"
                    placeholder="alice@univ.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="password">
                  Password *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Lock className="h-4.5 w-4.5" />
                  </span>
                  <input
                    id="password"
                    type="password"
                    required
                    className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all placeholder-slate-500"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="space-y-4">
              <h3 className="text-slate-300 text-xs font-bold uppercase tracking-wider mb-1">Academic Profile</h3>
              
              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="major">
                  Major / Field of Study
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <BookOpen className="h-4.5 w-4.5" />
                  </span>
                  <input
                    id="major"
                    type="text"
                    className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-11 pr-4 py-2.5 text-sm transition-all placeholder-slate-500"
                    placeholder="Computer Science"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="gradYear">
                  Graduation Year
                </label>
                <input
                  id="gradYear"
                  type="text"
                  className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-500"
                  placeholder="2027"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="interests">
                  Interests / Course Tags (comma separated)
                </label>
                <input
                  id="interests"
                  type="text"
                  className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-500"
                  placeholder="React, Calculus, Physics"
                  value={interestsInput}
                  onChange={(e) => setInterestsInput(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-medium mb-1.5" htmlFor="bio">
              Short Bio
            </label>
            <textarea
              id="bio"
              rows={2}
              className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-500"
              placeholder="Tell other students about yourself, study goals..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 text-sm mt-4 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Register</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400 relative z-10">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors duration-150">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
