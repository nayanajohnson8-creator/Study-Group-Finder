import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Calendar, MapPin, Users, Info, BookOpen, Loader2 } from 'lucide-react';

export default function CreateGroupModal({ isOpen, onClose, onGroupCreated }) {
  const { apiFetch } = useAuth();
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [maxMembers, setMaxMembers] = useState(5);
  const [meetingType, setMeetingType] = useState('Online');
  const [location, setLocation] = useState('');
  const [schedule, setSchedule] = useState('');
  
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject || !topic || !description) {
      return setError('Please fill in Subject, Topic, and Description.');
    }

    try {
      setError('');
      setSubmitting(true);
      
      const newGroup = await apiFetch('/groups', {
        method: 'POST',
        body: JSON.stringify({
          subject,
          topic,
          description,
          maxMembers: parseInt(maxMembers, 10),
          meetingType,
          location,
          schedule,
        }),
      });

      onGroupCreated(newGroup);
      onClose();
      // Reset state
      setSubject('');
      setTopic('');
      setDescription('');
      setMaxMembers(5);
      setMeetingType('Online');
      setLocation('');
      setSchedule('');
    } catch (err) {
      setError(err.message || 'Failed to create study group.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <span className="bg-indigo-600/20 text-indigo-400 p-1.5 rounded-lg">
              <Users className="h-5 w-5" />
            </span>
            <span>Create Study Group</span>
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-950/30 border border-red-900/30 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Course Subject *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Science, Calculus"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-600"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Study Topic *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React Hooks, CS 101 Midterm"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-600"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                Group Description *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Explain the goals of the study group, preparation needed, or assignments you plan to review..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all placeholder-slate-600"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Meeting Type
                </label>
                <select
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-3 py-2.5 text-sm transition-all cursor-pointer"
                  value={meetingType}
                  onChange={(e) => setMeetingType(e.target.value)}
                >
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Max Members
                </label>
                <input
                  type="number"
                  min={2}
                  max={30}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-4 py-2.5 text-sm transition-all"
                  value={maxMembers}
                  onChange={(e) => setMaxMembers(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Meeting Frequency
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Mondays at 4 PM"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm transition-all placeholder-slate-600"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                Location or Zoom Link
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Library Room 2A or Zoom link"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm transition-all placeholder-slate-600"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-slate-950/40 border-t border-slate-800 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4.5 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center space-x-2 text-sm cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Group</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
