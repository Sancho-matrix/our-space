import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CelebrationModal } from '../components/CelebrationModal';
import { HeartBurst } from '../components/HeartAnimation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  CheckCircle, 
  Search, 
  Filter, 
  HelpCircle, 
  RotateCcw, 
  User, 
  Calendar,
  Plus,
  X
} from 'lucide-react';

export function Challenges() {
  const { sharedState, completeChallenge, resetChallenge, addChallenge } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'remaining' | 'completed'>('remaining');
  
  // Create Challenge form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newChallengeText, setNewChallengeText] = useState('');
  const [newChallengeDesc, setNewChallengeDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Celebration modal state
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [celebratedChallengeText, setCelebratedChallengeText] = useState('');
  const [celebratedUser, setCelebratedUser] = useState('');
  const [burstActive, setBurstActive] = useState(false);

  if (!sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { challenges } = sharedState;

  // Handle Mark as Completed
  const handleComplete = async (id: number, text: string) => {
    const updated = await completeChallenge(id);
    if (updated) {
      setCelebratedChallengeText(text);
      setCelebratedUser(updated.completedBy || 'Your partner');
      setBurstActive(true);
      setCelebrationOpen(true);
    }
  };

  // Handle Undo / Reset Completed
  const handleReset = async (id: number) => {
    if (window.confirm('Do you want to move this challenge back to active?')) {
      await resetChallenge(id);
    }
  };

  // Handle Add Challenge Submit
  const handleAddChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChallengeText.trim()) return;

    setIsSubmitting(true);
    const success = await addChallenge(newChallengeText.trim(), newChallengeDesc.trim());
    setIsSubmitting(false);

    if (success) {
      setNewChallengeText('');
      setNewChallengeDesc('');
      setShowAddForm(false);
    }
  };

  // Filter challenges based on search query & tab
  const filteredChallenges = challenges.filter((c) => {
    const matchesSearch = 
      c.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;

    if (filterTab === 'remaining') return !c.completed;
    if (filterTab === 'completed') return c.completed;
    return true; // 'all'
  });

  const remainingCount = challenges.filter(c => !c.completed).length;
  const completedCount = challenges.filter(c => c.completed).length;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Heart burst canvas */}
      <HeartBurst active={burstActive} onComplete={() => setBurstActive(false)} />

      {/* Celebration Modal */}
      <CelebrationModal
        isOpen={celebrationOpen}
        onClose={() => setCelebrationOpen(false)}
        challengeText={celebratedChallengeText}
        completedBy={celebratedUser}
      />

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-center md:text-left space-y-2">
          <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 flex items-center justify-center md:justify-start gap-2 tracking-tight">
            <Sparkles className="w-8 h-8 text-pink-500 fill-pink-100 dark:fill-none" />
            <span>Our Challenges ❤️</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            A beautiful, custom list of romantic, fun, and thoughtful activities to build lasting memories together.
          </p>
        </div>

        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full md:w-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-bold py-3 px-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1.5 transform active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Challenge</span>
          </button>
        )}
      </div>

      {/* Slide-down Create Challenge Form */}
      <AnimatePresence mode="wait">
        {showAddForm && (
          <motion.div
            className="card-glass p-6 space-y-5"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-sans font-bold text-zinc-800 dark:text-zinc-100 text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-500" />
                <span>Create a New Challenge</span>
              </h2>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewChallengeText('');
                  setNewChallengeDesc('');
                }}
                className="p-1.5 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddChallenge} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Challenge Title / Activity *
                </label>
                <input
                  type="text"
                  required
                  value={newChallengeText}
                  onChange={(e) => setNewChallengeText(e.target.value)}
                  placeholder="e.g., Have a late-night dessert picnic in the living room."
                  className="w-full bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Description / Details (Optional)
                </label>
                <textarea
                  value={newChallengeDesc}
                  onChange={(e) => setNewChallengeDesc(e.target.value)}
                  placeholder="e.g., Buy three different types of pastries, dim the lights, and put on some soft jazz music."
                  rows={3}
                  className="w-full bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3 text-sm text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewChallengeText('');
                    setNewChallengeDesc('');
                  }}
                  className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold py-2.5 px-5 rounded-xl cursor-pointer transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newChallengeText.trim()}
                  className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white text-xs font-bold py-2.5 px-5 rounded-xl cursor-pointer shadow-sm hover:shadow-md transition-all active:scale-95"
                >
                  {isSubmitting ? 'Adding...' : 'Add Challenge'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search and Filters panel */}
      <div className="card-glass p-4 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search challenges..."
            className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-100 dark:border-zinc-700/60 rounded-2xl py-2.5 pl-11 pr-4 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm"
          />
        </div>

        {/* Custom Filter tabs */}
        <div className="flex bg-zinc-50 dark:bg-zinc-800/60 p-1 rounded-2xl border border-zinc-100/50 dark:border-zinc-700/30 shrink-0">
          {[
            { id: 'remaining', label: `Active (${remainingCount})` },
            { id: 'completed', label: `Completed (${completedCount})` },
            { id: 'all', label: `All (${challenges.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-white dark:bg-zinc-900 text-rose-500 dark:text-rose-400 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid List of Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredChallenges.map((challenge) => (
            <motion.div
              key={challenge.id}
              layoutId={`challenge-card-${challenge.id}`}
              className={`card-glass p-5 transition-all relative flex flex-col justify-between group ${
                challenge.completed
                  ? 'bg-gradient-to-tr from-emerald-50/20 to-white dark:from-zinc-900 border-emerald-100 dark:border-emerald-950/20'
                  : 'hover:shadow-md'
              }`}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="space-y-3">
                {/* ID badge & Status tag */}
                <div className="flex justify-between items-center">
                  <span className="inline-flex items-center justify-center bg-pink-50 dark:bg-rose-950/40 text-rose-500 dark:text-pink-400 font-bold text-xs w-6 h-6 rounded-full shadow-sm">
                    {challenge.id}
                  </span>

                  {challenge.completed ? (
                    <span className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100/30 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <span className="bg-zinc-50 dark:bg-zinc-850 text-zinc-400 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-full">
                      Active
                    </span>
                  )}
                </div>

                {/* Challenge description */}
                <p className={`text-sm leading-relaxed ${
                  challenge.completed 
                    ? 'text-zinc-500 dark:text-zinc-400 line-through' 
                    : 'text-zinc-800 dark:text-zinc-200 font-medium'
                }`}>
                  {challenge.text}
                </p>

                {/* Challenge details/description */}
                {challenge.description && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed italic bg-zinc-50/50 dark:bg-zinc-800/20 p-2.5 rounded-xl border border-zinc-100/20 dark:border-zinc-800/20">
                    {challenge.description}
                  </p>
                )}
              </div>

              {/* Completion Metadata / Action Button */}
              <div className="mt-5 pt-4 border-t border-zinc-50 dark:border-zinc-850 flex items-center justify-between">
                {challenge.completed ? (
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate font-semibold">
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Shared by {challenge.completedBy}</span>
                    </p>
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{challenge.completedAt ? formatDate(challenge.completedAt) : ''}</span>
                    </p>
                  </div>
                ) : (
                  <div className="w-full flex justify-end">
                    <button
                      onClick={() => handleComplete(challenge.id, challenge.text)}
                      className="bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-1.5 transform active:scale-95"
                    >
                      <span>Mark Completed</span>
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Undo Action for Completed challenges */}
                {challenge.completed && (
                  <button
                    onClick={() => handleReset(challenge.id)}
                    className="p-2 rounded-xl text-zinc-400 hover:text-rose-500 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition-all cursor-pointer shrink-0"
                    title="Move back to Active"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredChallenges.length === 0 && (
          <div className="col-span-1 md:col-span-2 py-16 text-center text-zinc-400 dark:text-zinc-500 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-8">
            <HelpCircle className="w-12 h-12 stroke-1 mx-auto mb-3 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm">No challenges found matching your search or filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
export default Challenges;
