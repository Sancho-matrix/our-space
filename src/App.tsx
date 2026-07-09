import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navigation } from './components/Navigation';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Challenges } from './pages/Challenges';
import { WishList } from './pages/WishList';
import { Countdown } from './pages/Countdown';
import { Memories } from './pages/Memories';
import { Notes } from './pages/Notes';
import { Settings } from './pages/Settings';
import { Heart } from 'lucide-react';
import { motion } from 'motion/react';

function AppContent() {
  const { user, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-pink-50 via-cream to-purple-50 dark:from-zinc-950 dark:to-zinc-900 flex flex-col items-center justify-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="text-rose-500"
        >
          <Heart className="w-12 h-12 fill-current" />
        </motion.div>
        <span className="text-zinc-500 dark:text-zinc-400 font-sans font-bold text-xs uppercase tracking-widest animate-pulse pl-1.5">
          Loading Our Journey...
        </span>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-zinc-950 text-brand-dark dark:text-zinc-100 flex flex-col lg:flex-row transition-colors">
      {/* Side (Desktop) & Bottom (Mobile) Navigation */}
      <Navigation />

      {/* Main Application Content frame */}
      <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8 pb-20 lg:pb-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/wishlist" element={<WishList />} />
          <Route path="/countdown" element={<Countdown />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/settings" element={<Settings />} />
          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}
