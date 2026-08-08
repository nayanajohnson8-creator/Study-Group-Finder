import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  Users, 
  BookOpen, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Ban, 
  UserCheck, 
  RefreshCw, 
  Key, 
  Trash2, 
  ShieldAlert, 
  UserPlus, 
  UserMinus, 
  X, 
  Loader2, 
  MessageSquare,
  Lock,
  Eye,
  Filter
} from 'lucide-react';

export default function AdminPanel() {
  const { apiFetch, user: currentUser } = useAuth();

  // Active Tab: 'users' | 'groups'
  const [activeTab, setActiveTab] = useState('users');

  // Stats state
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Users state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Groups state
  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groupSearch, setGroupSearch] = useState('');

  // Notifications / Feedback
  const [notification, setNotification] = useState(null);

  // Modal States
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);

  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showDeleteGroupModal, setShowDeleteGroupModal] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);

  const [showUserDetailsModal, setShowUserDetailsModal] = useState(false);

  // Auto-dismiss notification after 4s
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Load Dashboard Data
  const loadStats = async () => {
    try {
      setLoadingStats(true);
      const data = await apiFetch('/admin/stats');
      setStats(data);
    } catch (err) {
      showNotice('error', err.message || 'Failed to load system stats');
    } finally {
      setLoadingStats(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const params = new URLSearchParams();
      if (userSearch) params.append('search', userSearch);
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const data = await apiFetch(`/admin/users?${params.toString()}`);
      setUsers(data);
    } catch (err) {
      showNotice('error', err.message || 'Failed to load user accounts');
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadGroups = async () => {
    try {
      setLoadingGroups(true);
      const data = await apiFetch('/admin/groups');
      setGroups(data);
    } catch (err) {
      showNotice('error', err.message || 'Failed to load study groups');
    } finally {
      setLoadingGroups(false);
    }
  };

  const refreshAll = () => {
    loadStats();
    loadUsers();
    loadGroups();
  };

  useEffect(() => {
    loadStats();
    loadUsers();
    loadGroups();
  }, []);

  // Filter effect for users
  useEffect(() => {
    loadUsers();
  }, [userSearch, roleFilter, statusFilter]);

  const showNotice = (type, message) => {
    setNotification({ type, message });
  };

  // Action: Toggle User Role
  const handleUpdateRole = async (targetUser, newRole) => {
    try {
      const data = await apiFetch(`/admin/users/${targetUser.id || targetUser._id}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole }),
      });
      showNotice('success', `Role for ${targetUser.name} changed to ${newRole.toUpperCase()}`);
      loadUsers();
      loadStats();
    } catch (err) {
      showNotice('error', err.message || 'Failed to update user role');
    }
  };

  // Action: Update Account Status
  const handleUpdateStatus = async (targetUser, newStatus) => {
    try {
      const data = await apiFetch(`/admin/users/${targetUser.id || targetUser._id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      showNotice('success', `Account status for ${targetUser.name} updated to ${newStatus.toUpperCase()}`);
      loadUsers();
      loadStats();
    } catch (err) {
      showNotice('error', err.message || 'Failed to update account status');
    }
  };

  // Action: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPasswordInput || newPasswordInput.length < 4) {
      return showNotice('error', 'Password must be at least 4 characters long.');
    }

    try {
      setResettingPassword(true);
      await apiFetch(`/admin/users/${selectedUser.id || selectedUser._id}/reset-password`, {
        method: 'PUT',
        body: JSON.stringify({ newPassword: newPasswordInput }),
      });
      showNotice('success', `Password reset successfully for ${selectedUser.name}.`);
      setShowPasswordModal(false);
      setSelectedUser(null);
      setNewPasswordInput('');
    } catch (err) {
      showNotice('error', err.message || 'Failed to reset password.');
    } finally {
      setResettingPassword(false);
    }
  };

  // Action: Delete User
  const handleDeleteUser = async () => {
    try {
      setDeletingUser(true);
      await apiFetch(`/admin/users/${selectedUser.id || selectedUser._id}`, {
        method: 'DELETE',
      });
      showNotice('success', `Account for ${selectedUser.name} deleted.`);
      setShowDeleteUserModal(false);
      setSelectedUser(null);
      loadUsers();
      loadStats();
      loadGroups();
    } catch (err) {
      showNotice('error', err.message || 'Failed to delete user account.');
    } finally {
      setDeletingUser(false);
    }
  };

  // Action: Delete Group (Moderator Action)
  const handleDeleteGroup = async () => {
    try {
      setDeletingGroup(true);
      await apiFetch(`/admin/groups/${selectedGroup._id}`, {
        method: 'DELETE',
      });
      showNotice('success', `Study group "${selectedGroup.topic}" removed.`);
      setShowDeleteGroupModal(false);
      setSelectedGroup(null);
      loadGroups();
      loadStats();
    } catch (err) {
      showNotice('error', err.message || 'Failed to delete study group.');
    } finally {
      setDeletingGroup(false);
    }
  };

  // Filtered groups on frontend search
  const filteredGroups = groups.filter(g => {
    if (!groupSearch) return true;
    const q = groupSearch.toLowerCase();
    return (
      (g.subject && g.subject.toLowerCase().includes(q)) ||
      (g.topic && g.topic.toLowerCase().includes(q)) ||
      (g.creator && g.creator.name && g.creator.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Toast Notification Banner */}
      {notification && (
        <div className={`fixed top-20 right-6 z-50 p-4 rounded-xl shadow-2xl flex items-center space-x-3 text-sm font-medium animate-in fade-in slide-in-from-top-4 duration-300 ${
          notification.type === 'error' 
            ? 'bg-red-950 text-red-200 border border-red-800' 
            : 'bg-emerald-950 text-emerald-200 border border-emerald-800'
        }`}>
          {notification.type === 'error' ? <AlertTriangle className="h-5 w-5 text-red-400" /> : <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-4 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start space-x-4">
            <div className="bg-gradient-to-br from-amber-500 to-amber-700 p-3.5 rounded-2xl text-slate-950 shadow-lg shadow-amber-500/20">
              <Shield className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl md:text-3xl font-extrabold text-white">Admin & Moderator Panel</h1>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                  System Moderator
                </span>
              </div>
              <p className="text-slate-400 text-sm mt-1">
                Full governance over user accounts, security roles, account statuses, and study groups.
              </p>
            </div>
          </div>

          <button
            onClick={refreshAll}
            className="flex items-center justify-center space-x-2 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-md cursor-pointer self-start md:self-auto"
          >
            <RefreshCw className="h-4 w-4 text-amber-400" />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Card 1: Total Users */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Accounts</p>
            <p className="text-2xl font-bold text-white mt-1">
              {loadingStats ? <Loader2 className="h-6 w-6 animate-spin text-amber-400" /> : stats?.totalUsers || 0}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {stats ? `${stats.studentUsers} Students • ${stats.adminUsers} Admins` : '---'}
            </p>
          </div>
          <div className="bg-indigo-950/60 border border-indigo-800/40 p-3 rounded-xl text-indigo-400">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Active Accounts */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Accounts</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {loadingStats ? <Loader2 className="h-6 w-6 animate-spin text-emerald-400" /> : stats?.activeUsers || 0}
            </p>
            <p className="text-xs text-emerald-500/80 mt-1">Operational & Clear</p>
          </div>
          <div className="bg-emerald-950/60 border border-emerald-800/40 p-3 rounded-xl text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Suspended / Banned */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Suspended / Banned</p>
            <p className="text-2xl font-bold text-red-400 mt-1">
              {loadingStats ? <Loader2 className="h-6 w-6 animate-spin text-red-400" /> : (stats?.suspendedUsers || 0) + (stats?.bannedUsers || 0)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {stats ? `${stats.suspendedUsers} Suspended • ${stats.bannedUsers} Banned` : '---'}
            </p>
          </div>
          <div className="bg-red-950/60 border border-red-800/40 p-3 rounded-xl text-red-400">
            <Ban className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Total Study Groups */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Study Groups</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">
              {loadingStats ? <Loader2 className="h-6 w-6 animate-spin text-amber-300" /> : stats?.totalGroups || 0}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {stats ? `${stats.totalMessages} Group Messages` : '---'}
            </p>
          </div>
          <div className="bg-amber-950/60 border border-amber-800/40 p-3 rounded-xl text-amber-400">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex border-b border-slate-800 mb-6 space-x-6">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center space-x-2 pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${
            activeTab === 'users'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>User Accounts Governance</span>
          <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full ml-1">
            {users.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('groups')}
          className={`flex items-center space-x-2 pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${
            activeTab === 'groups'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Study Groups Moderation</span>
          <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full ml-1">
            {groups.length}
          </span>
        </button>
      </div>

      {/* TAB 1: USER ACCOUNTS GOVERNANCE */}
      {activeTab === 'users' && (
        <div>
          {/* Filters and Controls */}
          <div className="glass-card p-4 rounded-2xl mb-6 flex flex-col md:flex-row gap-4 items-center justify-between border border-slate-800">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search name, email, major..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm placeholder-slate-500"
              />
              {userSearch && (
                <button 
                  onClick={() => setUserSearch('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
                <Filter className="h-3.5 w-3.5" />
                <span>Filter:</span>
              </div>

              {/* Role Filter */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:border-amber-500 focus:outline-none"
              >
                <option value="all">All Roles</option>
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:border-amber-500 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="banned">Banned</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
            {loadingUsers ? (
              <div className="py-16 text-center text-slate-400 flex flex-col items-center">
                <Loader2 className="h-8 w-8 animate-spin text-amber-400 mb-3" />
                <p className="text-sm">Loading user accounts...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <Users className="h-10 w-10 mx-auto text-slate-600 mb-3" />
                <p className="text-base font-semibold text-slate-300">No User Accounts Found</p>
                <p className="text-xs text-slate-500 mt-1">Try adjusting your search query or filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/80 text-xs font-semibold uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">Account User</th>
                      <th className="px-6 py-4">Major & Year</th>
                      <th className="px-6 py-4">Security Role</th>
                      <th className="px-6 py-4">Account Status</th>
                      <th className="px-6 py-4 text-right">Moderator Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {users.map((u) => {
                      const userId = u.id || u._id;
                      const isSelf = userId === (currentUser?.id || currentUser?._id);

                      return (
                        <tr key={userId} className="hover:bg-slate-800/40 transition-colors">
                          {/* User Info */}
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-slate-800 to-indigo-900 border border-slate-700 flex items-center justify-center text-indigo-300 font-bold text-sm">
                                {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <p className="font-semibold text-white">{u.name}</p>
                                  {isSelf && (
                                    <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded">
                                      You
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-400">{u.email}</p>
                              </div>
                            </div>
                          </td>

                          {/* Major & Year */}
                          <td className="px-6 py-4">
                            <p className="text-slate-200 font-medium">{u.major || 'Unspecified'}</p>
                            <p className="text-xs text-slate-400">{u.gradYear ? `Class of ${u.gradYear}` : 'N/A'}</p>
                          </td>

                          {/* Role Badge & Toggle */}
                          <td className="px-6 py-4">
                            {u.role === 'admin' ? (
                              <span className="inline-flex items-center space-x-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-1 rounded-full font-medium">
                                <Shield className="h-3 w-3 text-amber-400" />
                                <span>Admin</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1.5 bg-slate-800 text-slate-300 border border-slate-700 text-xs px-2.5 py-1 rounded-full font-medium">
                                <Users className="h-3 w-3 text-slate-400" />
                                <span>Student</span>
                              </span>
                            )}
                          </td>

                          {/* Status Badge */}
                          <td className="px-6 py-4">
                            {u.status === 'active' && (
                              <span className="inline-flex items-center space-x-1 bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 text-xs px-2.5 py-1 rounded-full font-medium">
                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                <span>Active</span>
                              </span>
                            )}
                            {u.status === 'suspended' && (
                              <span className="inline-flex items-center space-x-1 bg-amber-950/60 text-amber-400 border border-amber-800/50 text-xs px-2.5 py-1 rounded-full font-medium">
                                <AlertTriangle className="h-3 w-3 text-amber-400" />
                                <span>Suspended</span>
                              </span>
                            )}
                            {u.status === 'banned' && (
                              <span className="inline-flex items-center space-x-1 bg-red-950/60 text-red-400 border border-red-800/50 text-xs px-2.5 py-1 rounded-full font-medium">
                                <Ban className="h-3 w-3 text-red-400" />
                                <span>Banned</span>
                              </span>
                            )}
                          </td>

                          {/* Moderator Controls */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {/* View Details Button */}
                              <button
                                onClick={() => {
                                  setSelectedUser(u);
                                  setShowUserDetailsModal(true);
                                }}
                                title="View User Profile Details"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                              >
                                <Eye className="h-4 w-4" />
                              </button>

                              {/* Toggle Role Button */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleUpdateRole(u, u.role === 'admin' ? 'student' : 'admin')}
                                  title={u.role === 'admin' ? 'Demote to Student' : 'Promote to Admin'}
                                  className="p-2 rounded-lg bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-800/40 transition-colors text-xs flex items-center space-x-1"
                                >
                                  {u.role === 'admin' ? <UserMinus className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                                </button>
                              )}

                              {/* Status Dropdown Action */}
                              {!isSelf && (
                                <select
                                  value={u.status || 'active'}
                                  onChange={(e) => handleUpdateStatus(u, e.target.value)}
                                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:border-amber-500 focus:outline-none cursor-pointer"
                                >
                                  <option value="active">Active</option>
                                  <option value="suspended">Suspend</option>
                                  <option value="banned">Ban Account</option>
                                </select>
                              )}

                              {/* Reset Password */}
                              <button
                                onClick={() => {
                                  setSelectedUser(u);
                                  setShowPasswordModal(true);
                                }}
                                title="Reset User Password"
                                className="p-2 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-800/40 transition-colors"
                              >
                                <Key className="h-4 w-4" />
                              </button>

                              {/* Delete User */}
                              {!isSelf && (
                                <button
                                  onClick={() => {
                                    setSelectedUser(u);
                                    setShowDeleteUserModal(true);
                                  }}
                                  title="Delete Account"
                                  className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-900/40 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDY GROUPS MODERATION */}
      {activeTab === 'groups' && (
        <div>
          {/* Group Search Bar */}
          <div className="glass-card p-4 rounded-2xl mb-6 border border-slate-800">
            <div className="relative max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search by topic, subject, or creator..."
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm placeholder-slate-500"
              />
            </div>
          </div>

          {/* Study Groups List */}
          {loadingGroups ? (
            <div className="glass-card p-12 text-center text-slate-400 flex flex-col items-center rounded-2xl border border-slate-800">
              <Loader2 className="h-8 w-8 animate-spin text-amber-400 mb-3" />
              <p className="text-sm">Loading study groups...</p>
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="glass-card p-12 text-center text-slate-400 rounded-2xl border border-slate-800">
              <BookOpen className="h-10 w-10 mx-auto text-slate-600 mb-3" />
              <p className="text-base font-semibold text-slate-300">No Study Groups Found</p>
              <p className="text-xs text-slate-500 mt-1">There are no study groups matching your query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGroups.map((g) => (
                <div key={g._id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="bg-indigo-500/10 text-indigo-400 text-xs px-2.5 py-1 rounded-full font-medium border border-indigo-500/20">
                        {g.subject}
                      </span>
                      <span className="text-xs text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        {g.meetingType}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2 leading-snug">{g.topic}</h3>
                    <p className="text-slate-400 text-xs line-clamp-3 mb-4">{g.description}</p>

                    <div className="space-y-1.5 text-xs text-slate-300 border-t border-slate-800/80 pt-3">
                      <p><span className="text-slate-500">Creator:</span> {g.creator ? g.creator.name : 'Unknown'}</p>
                      <p><span className="text-slate-500">Members:</span> {g.memberCount || 0} / {g.maxMembers || 10}</p>
                      {g.schedule && <p><span className="text-slate-500">Schedule:</span> {g.schedule}</p>}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center">
                    <span className="text-[11px] text-slate-500">ID: {g._id}</span>
                    <button
                      onClick={() => {
                        setSelectedGroup(g);
                        setShowDeleteGroupModal(true);
                      }}
                      className="bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-900/40 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Purge Group</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: RESET PASSWORD */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 border border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Key className="h-5 w-5" />
                <h3 className="text-lg font-bold text-white">Reset User Password</h3>
              </div>
              <button onClick={() => setShowPasswordModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-slate-300 text-sm mb-4">
              Set a new temporary password for <span className="font-semibold text-white">{selectedUser.name}</span> ({selectedUser.email}).
            </p>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1">New Password</label>
                <input
                  type="text"
                  required
                  placeholder="Enter new password (min 4 characters)"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resettingPassword}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center space-x-2"
                >
                  {resettingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Update Password</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DELETE USER CONFIRMATION */}
      {showDeleteUserModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 border border-red-900/50 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-red-400">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-lg font-bold text-white">Confirm Delete Account</h3>
              </div>
              <button onClick={() => setShowDeleteUserModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-slate-300 text-sm mb-4">
              Are you sure you want to permanently delete the account for <span className="font-semibold text-white">{selectedUser.name}</span>?
            </p>

            <div className="p-3 bg-red-950/30 border border-red-900/40 rounded-xl text-xs text-red-300 mb-6">
              ⚠️ Warning: This action is permanent. The user will be removed from all study groups and any study groups created by this user will also be deleted.
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowDeleteUserModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deletingUser}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-500 text-white flex items-center space-x-2"
              >
                {deletingUser ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Confirm Delete</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE GROUP CONFIRMATION */}
      {showDeleteGroupModal && selectedGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 border border-red-900/50 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-red-400">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="text-lg font-bold text-white">Moderate & Delete Group</h3>
              </div>
              <button onClick={() => setShowDeleteGroupModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-slate-300 text-sm mb-4">
              Are you sure you want to remove the study group <span className="font-semibold text-white">"{selectedGroup.topic}"</span>?
            </p>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteGroupModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteGroup}
                disabled={deletingGroup}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-500 text-white flex items-center space-x-2"
              >
                {deletingGroup ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Purge Group</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: USER DETAILS INSPECTION */}
      {showUserDetailsModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card max-w-lg w-full rounded-3xl p-6 border border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-slate-800 to-indigo-900 border border-slate-700 flex items-center justify-center text-indigo-300 font-bold text-lg">
                  {selectedUser.name ? selectedUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedUser.name}</h3>
                  <p className="text-xs text-slate-400">{selectedUser.email}</p>
                </div>
              </div>
              <button onClick={() => setShowUserDetailsModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-300 border-t border-b border-slate-800 py-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase">Major</p>
                  <p className="text-slate-200">{selectedUser.major || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase">Graduation Year</p>
                  <p className="text-slate-200">{selectedUser.gradYear || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase">Role</p>
                  <p className="capitalize text-amber-300 font-semibold">{selectedUser.role || 'student'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase">Account Status</p>
                  <p className="capitalize text-emerald-400 font-semibold">{selectedUser.status || 'active'}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Bio</p>
                <p className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  {selectedUser.bio || 'No bio provided.'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedUser.interests && selectedUser.interests.length > 0 ? (
                    selectedUser.interests.map((interest, idx) => (
                      <span key={idx} className="bg-slate-800 text-indigo-300 text-xs px-2.5 py-0.5 rounded-full border border-slate-700">
                        {interest}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None specified</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowUserDetailsModal(false)}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
