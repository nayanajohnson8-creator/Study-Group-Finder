import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please enter both email and password.');
    }

    try {
      setError('');
      setSubmitting(true);
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to sign in. Verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full glass-card rounded-3xl p-8 md:p-10 relative overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-500/30 mb-4">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-center text-white">Sign In</h2>
          <p className="text-slate-400 text-sm mt-1 text-center">
            Find your peers. Master your study topics.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-900/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-1.5" htmlFor="email">
              University Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail className="h-5 w-5" />
              </span>
              <input
                id="email"
                type="email"
                required
                className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-11 pr-4 py-3 text-sm transition-all placeholder-slate-500"
                placeholder="alice@univ.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-sm font-medium mb-1.5" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                id="password"
                type="password"
                required
                className="w-full bg-slate-900/60 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-11 pr-4 py-3 text-sm transition-all placeholder-slate-500"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 text-sm mt-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400 relative z-10">
          New to StudySync?{' '}
          <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors duration-150">
            Create an Account
          </Link>
        </p>

        {/* Guest credentials helper */}
        <div className="mt-6 p-4 rounded-xl bg-slate-900/60 border border-slate-700/50 text-xs text-slate-300 relative z-10 space-y-2">
          <p className="font-semibold text-indigo-400">Quick Test Sign In:</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setEmail('admin@univ.edu');
                setPassword('password123');
              }}
              className="bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 border border-amber-800/40 px-2.5 py-1 rounded-lg transition-all"
            >
              👑 Admin Moderator (admin@univ.edu)
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('alice@univ.edu');
                setPassword('password123');
              }}
              className="bg-indigo-950/40 hover:bg-indigo-900/50 text-indigo-300 border border-indigo-800/40 px-2.5 py-1 rounded-lg transition-all"
            >
              🎓 Alice (Student)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
