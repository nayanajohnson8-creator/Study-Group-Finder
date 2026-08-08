import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CreateGroupModal from '../components/CreateGroupModal';
import { Search, Plus, Filter, Users, MapPin, Calendar, BookOpen, MessageSquare, ArrowRight, Shield } from 'lucide-react';

export default function Dashboard() {
  const { user, apiFetch } = useAuth();
  const navigate = useNavigate();
  
  const [allGroups, setAllGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [meetingTypeFilter, setMeetingTypeFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('discover'); // 'discover' or 'my-groups'
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch groups
  const fetchGroupsData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (searchQuery) queryParams.append('search', searchQuery);
      if (meetingTypeFilter !== 'All') queryParams.append('meetingType', meetingTypeFilter);

      const [allRes, myRes] = await Promise.all([
        apiFetch(`/groups?${queryParams.toString()}`),
        apiFetch('/groups/my')
      ]);

      setAllGroups(allRes);
      setMyGroups(myRes);
    } catch (err) {
      console.error('Error fetching groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupsData();
  }, [searchQuery, meetingTypeFilter]);

  const handleJoinGroup = async (groupId) => {
    try {
      await apiFetch(`/groups/${groupId}/join`, { method: 'POST' });
      fetchGroupsData(); // Refresh list
    } catch (err) {
      alert(err.message || 'Could not join study group.');
    }
  };

  const handleGroupCreated = (newGroup) => {
    fetchGroupsData(); // Refresh list
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Welcome Header */}
      <div className="glass-card rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="mb-4 md:mb-0 relative z-10">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Hello, {user?.name}!</h1>
          <p className="text-slate-400 mt-1 text-sm md:text-base">
            {user?.major ? `${user.major} Major` : 'Academic profile incomplete'} • Graduating in {user?.gradYear || 'N/A'}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center space-x-2 text-sm cursor-pointer relative z-10"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Create Study Group</span>
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-800 mb-6">
        <button
          onClick={() => setActiveTab('discover')}
          className={`pb-3.5 px-4 font-semibold text-sm transition-all duration-200 cursor-pointer ${
            activeTab === 'discover'
              ? 'text-indigo-400 border-b-2 border-indigo-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Discover Groups ({allGroups.length})
        </button>
        <button
          onClick={() => setActiveTab('my-groups')}
          className={`pb-3.5 px-4 font-semibold text-sm transition-all duration-200 cursor-pointer ${
            activeTab === 'my-groups'
              ? 'text-indigo-400 border-b-2 border-indigo-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          My Study Groups ({myGroups.length})
        </button>
      </div>

      {/* Search & Filters (Only show on Discover tab) */}
      {activeTab === 'discover' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="md:col-span-2 relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              placeholder="Search by subject (e.g. Computer Science, Calculus)..."
              className="w-full bg-slate-900/60 border border-slate-800/80 focus:border-indigo-500 text-white rounded-xl pl-11 pr-4 py-3 text-sm transition-all placeholder-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Filter className="h-4.5 w-4.5" />
            </span>
            <select
              className="w-full bg-slate-900/60 border border-slate-800/80 focus:border-indigo-500 text-white rounded-xl pl-11 pr-4 py-3 text-sm transition-all cursor-pointer"
              value={meetingTypeFilter}
              onChange={(e) => setMeetingTypeFilter(e.target.value)}
            >
              <option value="All">All Formats</option>
              <option value="Online">Online</option>
              <option value="In-Person">In-Person</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500 mb-4" />
          <p className="text-slate-400 text-sm">Loading study groups...</p>
        </div>
      ) : (
        <>
          {/* Active Tab: Discover */}
          {activeTab === 'discover' && (
            allGroups.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-slate-400">
                <BookOpen className="h-12 w-12 text-indigo-500/50 mx-auto mb-4" />
                <p className="font-semibold text-lg text-slate-300">No study groups found</p>
                <p className="text-sm mt-1">Try resetting your search query or filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
                {allGroups.map((group) => {
                  const isMember = myGroups.some((mg) => mg._id === group._id);
                  const isCreator = group.creator?.id === user?.id;

                  return (
                    <div key={group._id} className="glass-card rounded-2xl p-5 hover:-translate-y-1 hover:glow-primary hover:border-slate-700/60 transition-all duration-300 flex flex-col justify-between h-[280px]">
                      <div>
                        <div className="flex justify-between items-start mb-3.5">
                          <span className="bg-indigo-900/30 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-800/20">
                            {group.subject}
                          </span>
                          <span className="text-xs text-slate-500 font-medium flex items-center space-x-1">
                            <Users className="h-3.5 w-3.5" />
                            <span>{group.memberCount} / {group.maxMembers}</span>
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-white line-clamp-1 mb-1">{group.topic}</h3>
                        <p className="text-slate-400 text-xs line-clamp-3 mb-4 leading-relaxed">{group.description}</p>
                      </div>

                      <div className="border-t border-slate-800/80 pt-4 mt-auto">
                        <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-3.5 w-3.5 text-slate-500" />
                            <span className="truncate">{group.schedule || 'Flexible schedule'}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-3.5 w-3.5 text-slate-500" />
                            <span className="truncate">{group.meetingType} • {group.location || 'Details inside'}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-slate-500 truncate max-w-[120px]">
                            By {isCreator ? 'You' : group.creator?.name || 'Student'}
                          </span>

                          {isMember ? (
                            <button
                              onClick={() => navigate(`/groups/${group._id}`)}
                              className="text-xs bg-slate-800 text-indigo-400 hover:text-indigo-300 hover:bg-slate-750 px-3.5 py-2 rounded-xl font-semibold border border-indigo-900/30 transition-all flex items-center space-x-1 cursor-pointer"
                            >
                              <span>Enter Forum</span>
                              <MessageSquare className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleJoinGroup(group._id)}
                              disabled={group.memberCount >= group.maxMembers}
                              className="text-xs bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-3.5 py-2 rounded-xl font-semibold transition-all flex items-center space-x-1 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <span>Join Group</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* Active Tab: My Groups */}
          {activeTab === 'my-groups' && (
            myGroups.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center text-slate-400">
                <Users className="h-12 w-12 text-indigo-500/50 mx-auto mb-4" />
                <p className="font-semibold text-lg text-slate-300">You haven't joined any groups yet</p>
                <p className="text-sm mt-1">Explore the "Discover" tab to join existing groups or create your own!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
                {myGroups.map((group) => {
                  const isCreator = group.creator?.id === user?.id;

                  return (
                    <div key={group._id} className="glass-card rounded-2xl p-5 hover:-translate-y-1 hover:glow-primary hover:border-slate-700/60 transition-all duration-300 flex flex-col justify-between h-[280px]">
                      <div>
                        <div className="flex justify-between items-start mb-3.5">
                          <span className="bg-indigo-900/30 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-800/20">
                            {group.subject}
                          </span>
                          <span className="text-xs text-slate-500 font-medium flex items-center space-x-1">
                            <Users className="h-3.5 w-3.5" />
                            <span>{group.memberCount} / {group.maxMembers}</span>
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-white line-clamp-1 mb-1">{group.topic}</h3>
                        <p className="text-slate-400 text-xs line-clamp-3 mb-4 leading-relaxed">{group.description}</p>
                      </div>

                      <div className="border-t border-slate-800/80 pt-4 mt-auto">
                        <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-3.5 w-3.5 text-slate-500" />
                            <span className="truncate">{group.schedule || 'Flexible schedule'}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-3.5 w-3.5 text-slate-500" />
                            <span className="truncate">{group.meetingType} • {group.location || 'Details inside'}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs flex items-center space-x-1 text-slate-400">
                            {isCreator && (
                              <>
                                <Shield className="h-3.5 w-3.5 text-indigo-400" />
                                <span className="text-[11px] text-indigo-400 font-bold uppercase tracking-wider">Host</span>
                              </>
                            )}
                            {!isCreator && <span className="text-[11px] text-slate-500">By {group.creator?.name || 'Student'}</span>}
                          </span>

                          <button
                            onClick={() => navigate(`/groups/${group._id}`)}
                            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl font-semibold shadow-md shadow-indigo-500/10 transition-all flex items-center space-x-1 cursor-pointer"
                          >
                            <span>Enter Forum</span>
                            <MessageSquare className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </>
      )}

      {/* Creation Modal */}
      <CreateGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGroupCreated={handleGroupCreated}
      />
    </div>
  );
}
