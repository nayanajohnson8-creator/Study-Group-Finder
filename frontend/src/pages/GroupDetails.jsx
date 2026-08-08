import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, MapPin, Users, Send, ArrowLeft, Trash2, LogOut, CheckCircle, Shield, MessageSquare, Loader2, Info } from 'lucide-react';

export default function GroupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, apiFetch } = useAuth();
  
  const [group, setGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  // Fetch group metadata and messages
  const fetchGroupDetails = async () => {
    try {
      const groupData = await apiFetch(`/groups/${id}`);
      setGroup(groupData);
      
      const msgData = await apiFetch(`/messages/${id}`);
      setMessages(msgData);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load group details.');
    } finally {
      setLoading(false);
    }
  };

  // Poll for messages in real-time
  useEffect(() => {
    fetchGroupDetails();
    
    const interval = setInterval(async () => {
      try {
        const msgData = await apiFetch(`/messages/${id}`);
        setMessages(msgData);
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 3500); // Poll every 3.5 seconds

    return () => clearInterval(interval);
  }, [id]);

  // Scroll chat to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handlePostMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      setSending(true);
      const postData = await apiFetch(`/messages/${id}`, {
        method: 'POST',
        body: JSON.stringify({ content: newMessage }),
      });
      setMessages((prev) => [...prev, postData]);
      setNewMessage('');
    } catch (err) {
      alert(err.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm('Are you sure you want to leave this study group?')) return;

    try {
      await apiFetch(`/groups/${id}/leave`, { method: 'POST' });
      navigate('/');
    } catch (err) {
      alert(err.message || 'Failed to leave group.');
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm('WARNING: Are you sure you want to delete this study group? This will remove all members and messages.')) return;

    try {
      await apiFetch(`/groups/${id}`, { method: 'DELETE' });
      navigate('/');
    } catch (err) {
      alert(err.message || 'Failed to delete group.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-4" />
        <p className="text-slate-400 text-sm">Loading group forum...</p>
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="p-6 rounded-3xl bg-red-950/20 border border-red-900/30 text-red-400">
          <p className="font-bold text-lg mb-2">Error Loading Group</p>
          <p className="text-sm mb-6">{error || 'The study group could not be found.'}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-slate-800 text-white font-semibold px-4.5 py-2 rounded-xl text-sm transition-all flex items-center space-x-1 mx-auto cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  const isCreator = group.creator?.id === user?.id;
  const isMember = group.members?.some((m) => m.id === user?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link & Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/')}
          className="text-slate-400 hover:text-white text-sm font-semibold flex items-center space-x-1.5 group cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Dashboard</span>
        </button>

        {isCreator ? (
          <button
            onClick={handleDeleteGroup}
            className="flex items-center space-x-1.5 bg-red-950/40 text-red-400 hover:text-red-300 hover:bg-red-900/40 border border-red-900/30 px-4 py-2 rounded-xl transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Group</span>
          </button>
        ) : isMember ? (
          <button
            onClick={handleLeaveGroup}
            className="flex items-center space-x-1.5 bg-slate-800/80 hover:bg-red-950/30 hover:border-red-900/20 text-slate-300 hover:text-red-400 px-4 py-2 rounded-xl border border-slate-700/60 transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Leave Group</span>
          </button>
        ) : null}
      </div>

      {/* Main Grid: Details + Discussion Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Metadata & Members (1 column) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Metadata Card */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="mb-4">
              <span className="bg-indigo-900/30 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-800/20">
                {group.subject}
              </span>
            </div>

            <h2 className="text-xl font-bold text-white mb-2 leading-snug">{group.topic}</h2>
            <p className="text-slate-300 text-xs leading-relaxed mb-6">{group.description}</p>

            <div className="border-t border-slate-800/80 pt-5 space-y-3.5">
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <Calendar className="h-4.5 w-4.5 text-indigo-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Schedule</p>
                  <p className="mt-0.5">{group.schedule || 'Flexible Schedule'}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <MapPin className="h-4.5 w-4.5 text-indigo-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Format / Location</p>
                  <p className="mt-0.5">{group.meetingType}</p>
                  {group.location && (
                    <p className="mt-1 text-indigo-300 bg-indigo-950/40 border border-indigo-900/30 px-2.5 py-1.5 rounded-lg break-all font-mono">
                      {group.location}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <Users className="h-4.5 w-4.5 text-indigo-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Capacity</p>
                  <p className="mt-0.5">{group.members?.length} of {group.maxMembers} spots filled</p>
                </div>
              </div>
            </div>
          </div>

          {/* Members List */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Study Partners</span>
              <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded-lg text-xs font-semibold normal-case">
                {group.members?.length}
              </span>
            </h3>

            <div className="divide-y divide-slate-800/80 max-h-[300px] overflow-y-auto pr-1">
              {group.members?.map((member) => (
                <div key={member.id} className="py-3 first:pt-0 last:pb-0 flex items-start space-x-3">
                  <div className="bg-indigo-650/20 text-indigo-300 text-xs font-bold h-8.5 w-8.5 rounded-full flex items-center justify-center shrink-0 border border-indigo-900/30">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-200 flex items-center space-x-1">
                      <span className="truncate">{member.name}</span>
                      {member.id === group.creator?.id && (
                        <Shield className="h-3.5 w-3.5 text-indigo-400 shrink-0" title="Group Host" />
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">{member.major || 'Student'}</p>
                    {member.bio && (
                      <p className="text-[11px] text-slate-500 mt-1 italic line-clamp-2 leading-relaxed">
                        "{member.bio}"
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Message Board Forum (2 columns) */}
        <div className="lg:col-span-2 flex flex-col h-[650px] glass-card rounded-3xl overflow-hidden relative">
          
          {/* Chat Header */}
          <div className="px-6 py-4.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Group Discussion</h3>
            </div>
            <div className="flex items-center space-x-1 text-[10px] text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-800/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Synced</span>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950/20">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
                <Info className="h-8 w-8 text-indigo-500/20 mb-3" />
                <p className="text-sm font-medium">No messages posted yet.</p>
                <p className="text-xs mt-1 max-w-xs leading-relaxed">
                  Start the discussion! Drop a greeting, post a meeting link, or coordinate goals here.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender === user?.id;
                
                return (
                  <div
                    key={msg._id}
                    className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    <div className="flex items-center space-x-1.5 mb-1.5">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {isMe ? 'You' : msg.senderName}
                      </span>
                      <span className="text-[9px] text-slate-600">
                        {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-500/10'
                          : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/40'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Message input */}
          <form onSubmit={handlePostMessage} className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center space-x-2">
            <input
              type="text"
              placeholder={isMember || isCreator ? "Write a message..." : "You must be a member to type..."}
              disabled={!isMember && !isCreator}
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-4 py-3 text-sm transition-all placeholder-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button
              type="submit"
              disabled={sending || (!isMember && !isCreator) || !newMessage.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white p-3 rounded-xl transition-all shadow-md shadow-indigo-500/15 cursor-pointer flex items-center justify-center shrink-0 disabled:cursor-not-allowed"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
