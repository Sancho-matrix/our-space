import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Sparkles, 
  Camera, 
  MessageSquare, 
  Calendar, 
  ArrowRight,
  CheckCircle2,
  Gift,
  Smile
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { user, sharedState, completeChallenge, addNote } = useApp();
  const [noteMessage, setNoteMessage] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [timeTogether, setTimeTogether] = useState({ years: 0, months: 0, days: 0, totalDays: 0 });
  const [daysToNext, setDaysToNext] = useState(0);

  useEffect(() => {
    if (!sharedState) return;
    const { anniversaryDate } = sharedState.settings;
    
    function calculateTimes() {
      const now = new Date();
      const start = new Date(anniversaryDate);

      if (isNaN(start.getTime())) return;

      // Count up together
      let years = now.getFullYear() - start.getFullYear();
      let months = now.getMonth() - start.getMonth();
      let days = now.getDate() - start.getDate();

      if (days < 0) {
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
        months--;
      }
      if (months < 0) {
        months += 12;
        years--;
      }

      const diffTime = Math.max(0, now.getTime() - start.getTime());
      const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      setTimeTogether({
        years: Math.max(0, years),
        months: Math.max(0, months),
        days: Math.max(0, days),
        totalDays
      });

      // Countdown to next anniversary
      const nextAnniversary = new Date(start);
      nextAnniversary.setFullYear(now.getFullYear());

      if (nextAnniversary.getTime() < now.getTime()) {
        nextAnniversary.setFullYear(now.getFullYear() + 1);
      }

      const diffMs = nextAnniversary.getTime() - now.getTime();
      const d = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      setDaysToNext(d);
    }

    calculateTimes();
    const interval = setInterval(calculateTimes, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, [sharedState]);

  if (!user || !sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { challenges = [], memories = [], notes = [], settings } = sharedState;
  const { user1, user2 } = settings;

  // Calculate challenge stats
  const totalChallenges = challenges.length;
  const completedChallenges = challenges.filter(c => c.completed).length;
  const progressPercent = totalChallenges > 0 ? Math.round((completedChallenges / totalChallenges) * 100) : 0;

  // Find current active (uncompleted) challenge
  const currentChallenge = challenges.find(c => !c.completed);

  // Find latest notes and memories
  const recentMemories = memories.slice(0, 3); // Get top 3 memories
  
  // Find last note written by partner (or anyone if none)
  const lastNote = notes.length > 0 ? notes[notes.length - 1] : null;

  const handleQuickNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteMessage.trim()) return;

    setSubmittingNote(true);
    const success = await addNote(noteMessage.trim());
    setSubmittingNote(false);
    if (success) {
      setNoteMessage('');
    }
  };

  const handleMarkChallengeComplete = async (id: number) => {
    await completeChallenge(id);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      
      {/* 1. Header Hero Panel (Immersive Accent Gradient Welcome Card) */}
      <motion.section 
        className="card-glass p-8 accent-gradient flex flex-col justify-between min-h-[14rem] shadow-sm relative overflow-hidden text-pink-950"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        id="dashboard-hero-panel"
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl md:text-4xl serif italic text-pink-900 font-extrabold tracking-tight">
              Welcome back, {user1.name} & {user2.name}
            </h2>
            <p className="text-pink-800/80 font-sans text-sm md:text-base">
              Another day to create beautiful memories together.
            </p>
          </div>
          
          <div className="bg-white/50 backdrop-blur-md px-5 py-2.5 rounded-full text-xs font-bold text-pink-900 tracking-wider uppercase shadow-sm shrink-0 border border-white/40 self-start">
            ✨ Day {timeTogether.totalDays} of Us
          </div>
        </div>

        <div className="mt-8 space-y-2.5">
          <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-pink-900/60">
            <span>Challenge Progress</span>
            <span>{completedChallenges} / {totalChallenges} Completed</span>
          </div>
          <div className="progress-bar">
            <motion.div 
              className="progress-fill" 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </div>
        </div>
      </motion.section>

      {/* 2. Main content grids */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Columns (Span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Current Challenge Component */}
          <section className="card-glass p-7 flex flex-col justify-between min-h-[18rem] transition-all hover:shadow-md" id="current-challenge-section">
            <h3 className="text-lg serif italic text-pink-700 dark:text-pink-300 font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" />
              <span>Current Challenge</span>
            </h3>
            
            <div className="flex-1 flex flex-col justify-center items-center text-center p-6 my-4 bg-white/40 dark:bg-zinc-850/40 rounded-3xl border border-white/20 dark:border-zinc-800/20 shadow-inner">
              {currentChallenge ? (
                <>
                  <div className="w-12 h-12 bg-pink-100 dark:bg-rose-950/40 rounded-full flex items-center justify-center mb-3 text-pink-600 dark:text-pink-400 text-2xl">
                    ❤️
                  </div>
                  <p className="font-semibold text-pink-900 dark:text-pink-100 text-base">
                    {currentChallenge.text}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 italic px-6 max-w-md">
                    {currentChallenge.description || "Every challenge completed brings us closer. Enjoy the simple beauty of shared actions."}
                  </p>
                  <button 
                    onClick={() => handleMarkChallengeComplete(currentChallenge.id)}
                    className="mt-5 bg-pink-500 hover:bg-pink-600 dark:bg-rose-500 dark:hover:bg-rose-600 text-white text-[11px] px-6 py-2.5 rounded-full font-bold uppercase tracking-widest shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark as Completed</span>
                  </button>
                </>
              ) : (
                <div className="text-center py-6">
                  <div className="text-3xl mb-2">🎉</div>
                  <p className="font-sans font-bold text-sm text-zinc-700 dark:text-zinc-300">We completed all challenges!</p>
                  <p className="text-xs text-zinc-400 mt-1">Check back later or check our other lists.</p>
                </div>
              )}
            </div>
          </section>

          {/* Recent Memories Section */}
          <section className="card-glass p-7 flex flex-col transition-all hover:shadow-md" id="recent-memories-section">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg serif italic text-pink-700 dark:text-pink-300 font-bold flex items-center gap-2">
                <Camera className="w-5 h-5 text-pink-500" />
                <span>Recent Memories</span>
              </h3>
              <Link 
                to="/memories" 
                className="text-pink-500 hover:text-pink-600 dark:text-pink-400 text-xs font-bold flex items-center gap-1 transition-all"
              >
                <span>Scrapbook</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recentMemories.map((mem) => (
                <div key={mem.id} className="relative group overflow-hidden rounded-2xl aspect-square bg-zinc-100 dark:bg-zinc-800 shadow-sm">
                  <img 
                    src={mem.photo} 
                    alt={mem.caption} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-950/80 via-pink-950/20 to-transparent p-3 flex flex-col justify-end opacity-90 group-hover:opacity-100 transition-all">
                    <p className="text-[10px] text-white/80 font-semibold">{new Date(mem.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</p>
                    <p className="text-[11px] text-white font-bold truncate">{mem.caption}</p>
                  </div>
                </div>
              ))}
              
              <Link 
                to="/memories" 
                className="bg-white/40 dark:bg-zinc-850/40 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-pink-200/50 dark:border-zinc-800/50 hover:border-pink-300 dark:hover:border-zinc-700 transition-all cursor-pointer aspect-square p-4 text-center group"
              >
                <div className="bg-pink-100 dark:bg-rose-950/30 p-2.5 rounded-full text-pink-500 mb-2 group-hover:scale-110 transition-transform">
                  <Camera className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-pink-600 dark:text-pink-400">Add Memory</span>
              </Link>
            </div>
          </section>

        </div>

        {/* Right Columns (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Anniversary Countdown component */}
          <section className="card-glass p-7 flex flex-col items-center justify-center text-center transition-all hover:shadow-md" id="anniversary-countdown-section">
            <span className="text-[10px] font-extrabold text-pink-500 dark:text-pink-400 uppercase tracking-widest mb-2.5">
              Anniversary Countdown
            </span>
            <div className="flex gap-2 items-baseline my-1">
              <span className="text-5xl serif italic text-pink-800 dark:text-pink-300 font-black">
                {daysToNext}
              </span>
              <span className="text-sm font-semibold text-pink-900/60 dark:text-pink-400/60 italic">
                Days to go
              </span>
            </div>
            
            <div className="mt-4 pt-3 border-t border-pink-100/30 dark:border-zinc-800/50 w-full">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                {timeTogether.years} Years, {timeTogether.months} Months, {timeTogether.days} Days
              </p>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold mt-1">
                Spent Together ❤️
              </p>
            </div>
          </section>

          {/* Quick Love Notes Section */}
          <section className="card-glass p-7 flex-1 flex flex-col justify-between transition-all hover:shadow-md min-h-[22rem]" id="quick-love-notes-section">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg serif italic text-pink-700 dark:text-pink-300 font-bold flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-pink-500" />
                <span>A Note for You</span>
              </h3>
              <Link 
                to="/notes" 
                className="text-pink-500 hover:text-pink-600 dark:text-pink-400 text-xs font-bold flex items-center gap-0.5"
              >
                <span>All Notes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Note text view */}
            <div className="bg-yellow-50/50 dark:bg-yellow-950/20 p-5 rounded-3xl flex-1 border border-yellow-100/50 dark:border-yellow-900/40 italic text-xs leading-relaxed text-yellow-900/90 dark:text-yellow-200/90 shadow-inner relative overflow-hidden flex flex-col justify-between min-h-[9rem] my-2">
              {lastNote ? (
                <>
                  <p className="whitespace-pre-wrap font-medium">"{lastNote.message}"</p>
                  <div className="mt-4 text-right font-bold serif text-xs text-yellow-800 dark:text-yellow-400">
                    — {lastNote.sender}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center h-full text-zinc-400 dark:text-zinc-500 space-y-1 py-4">
                  <Smile className="w-6 h-6 stroke-1" />
                  <p className="text-[11px] font-semibold">No notes have been left yet.</p>
                  <p className="text-[10px]">Leave the first sweet note below!</p>
                </div>
              )}
            </div>

            {/* Note input form */}
            <form onSubmit={handleQuickNoteSubmit} className="mt-4 flex gap-2">
              <input 
                type="text" 
                value={noteMessage}
                onChange={(e) => setNoteMessage(e.target.value)}
                placeholder="Write a sweet note..." 
                maxLength={200}
                className="bg-white/60 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-700/50 rounded-full px-4 py-2.5 text-xs flex-1 outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/30 text-zinc-800 dark:text-zinc-100"
              />
              <button 
                type="submit"
                disabled={submittingNote || !noteMessage.trim()}
                className="w-9 h-9 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white rounded-full flex items-center justify-center shadow-sm cursor-pointer transition-all active:scale-90 shrink-0 text-xs"
              >
                ➔
              </button>
            </form>
          </section>

        </div>

      </main>

      {/* 3. Footer */}
      <footer className="mt-12 text-center text-[10px] uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
        Private Space • Est. {new Date(settings.anniversaryDate).getFullYear() || 2021} • {user1.name} & {user2.name} Forever ❤️
      </footer>

    </div>
  );
}
export default Dashboard;
