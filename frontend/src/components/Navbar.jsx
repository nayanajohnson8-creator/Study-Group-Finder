import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, LogOut, User as UserIcon, BookOpen, Shield } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-indigo-500/30 shadow-md group-hover:bg-indigo-500 transition-colors duration-300">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
            StudySync
          </span>
        </Link>

        {/* Action Links */}
        <div className="flex items-center space-x-6">
          {isAuthenticated ? (
            <>
              <Link
                to="/"
                className={`flex items-center space-x-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive('/') 
                    ? 'text-indigo-400 border-b-2 border-indigo-400 pb-1 -mb-[6px]' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>

              <Link
                to="/profile"
                className={`flex items-center space-x-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive('/profile') 
                    ? 'text-indigo-400 border-b-2 border-indigo-400 pb-1 -mb-[6px]' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <UserIcon className="h-4 w-4" />
                <span>My Profile</span>
              </Link>

              {/* Admin Moderator Control Link */}
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive('/admin')
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/20'
                      : 'bg-amber-950/30 text-amber-400 border border-amber-800/40 hover:bg-amber-900/40 hover:text-amber-200'
                  }`}
                >
                  <Shield className="h-4 w-4 text-amber-400" />
                  <span>Admin Panel</span>
                </Link>
              )}

              {/* User Avatar + Logout */}
              <div className="flex items-center pl-4 border-l border-slate-700 space-x-4">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-slate-400">Welcome,</p>
                  <p className="text-sm font-semibold text-slate-200">{user?.name}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 bg-slate-800/80 hover:bg-red-950/40 text-slate-300 hover:text-red-400 px-3.5 py-1.5 rounded-lg border border-slate-700/50 hover:border-red-900/30 transition-all duration-200 text-sm font-medium"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex space-x-3">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-300 hover:text-white px-4 py-2 transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4.5 py-2 rounded-xl transition-all shadow-md shadow-indigo-500/20"
              >
                Join StudySync
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
