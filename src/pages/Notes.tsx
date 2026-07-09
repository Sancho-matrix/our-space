import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Send, 
  Trash2, 
  Heart, 
  Smile, 
  MailOpen,
  Info
} from 'lucide-react';

export function Notes() {
  const { user, sharedState, addNote, deleteNote } = useApp();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user || !sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const notes = sharedState.notes || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    const success = await addNote(message.trim());
    setLoading(false);
    
    if (success) {
      setMessage('');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      await deleteNote(id);
    }
  };

  const getRelativeTime = (isoStr: string) => {
    const date = new Date(isoStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header section */}
      <div className="text-center md:text-left space-y-2">
        <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 flex items-center justify-center md:justify-start gap-2 tracking-tight">
          <MessageSquare className="w-8 h-8 text-pink-500" />
          <span>Love Notes 💌</span>
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          A shared workspace to leave sweet reminders, letters, jokes, or heartfelt letters for each other.
        </p>
      </div>

      {/* Note input field */}
      <div className="card-glass p-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Write a sweet note for your partner...`}
              rows={3}
              maxLength={1000}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3.5 px-4 pr-12 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm resize-none"
            />
            
            <span className="absolute right-3.5 bottom-3 text-xs text-zinc-400 dark:text-zinc-500 pointer-events-none">
              {message.length}/1000
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 pl-1 font-semibold">
              <Smile className="w-4 h-4 text-pink-400" />
              <span>Visible instantly on both screens!</span>
            </div>

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-sm transition-all transform active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <span>Leave Note</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>

      {/* List of Notes styled as warm paper letters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <AnimatePresence mode="popLayout">
          {notes.map((note) => {
            const isSelf = note.sender === user.name;
            return (
              <motion.div
                key={note.id}
                layout
                className={`card-glass p-6 relative flex flex-col justify-between hover:shadow-md transition-all ${
                  isSelf
                    ? 'bg-gradient-to-tr from-pink-50/20 to-white/60 border-pink-200/40 dark:from-rose-950/20 dark:to-zinc-900/60'
                    : 'bg-gradient-to-tr from-purple-50/20 to-white/60 border-purple-200/40 dark:from-purple-950/20 dark:to-zinc-900/60'
                }`}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${
                      isSelf 
                        ? 'bg-pink-100/40 text-pink-600 dark:bg-rose-950/20 dark:text-pink-400' 
                        : 'bg-purple-100/40 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400'
                    }`}>
                      {note.sender}
                    </span>

                    <button
                      onClick={() => handleDelete(note.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer opacity-40 hover:opacity-100"
                      title="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                    {note.message}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-zinc-50 dark:border-zinc-850 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                    <span>Envelope</span>
                  </span>
                  <span>{getRelativeTime(note.createdAt)}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {notes.length === 0 && (
          <div className="col-span-1 md:col-span-2 py-16 text-center text-zinc-400 dark:text-zinc-500 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-8">
            <MailOpen className="w-12 h-12 stroke-1 mx-auto mb-3 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm">No notes left on the board yet.</p>
            <p className="text-xs text-zinc-500 mt-1">Be the first to leave a sweet note to brighten their day!</p>
          </div>
        )}
      </div>
    </div>
  );
}
export default Notes;
