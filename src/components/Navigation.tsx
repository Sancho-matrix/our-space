import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Sparkles, 
  Gift, 
  Clock, 
  Camera, 
  MessageSquare, 
  Settings as SettingsIcon, 
  LogOut,
  Moon,
  Sun,
  Menu,
  ChevronUp,
  X
} from 'lucide-react';

export function Navigation() {
  const { user, sharedState, logout, theme, toggleTheme } = useApp();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!user || !sharedState) return null;

  const { user1, user2 } = sharedState.settings;

  const navItems = [
    { label: 'Dashboard', path: '/', icon: Heart },
    { label: 'Challenges', path: '/challenges', icon: Sparkles },
    { label: 'Wish List', path: '/wishlist', icon: Gift },
    { label: 'Countdown', path: '/countdown', icon: Clock },
    { label: 'Memories', path: '/memories', icon: Camera },
    { label: 'Notes', path: '/notes', icon: MessageSquare },
    { label: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  // Mobile primary icons shown directly on the bar
  const primaryMobilePaths = ['/', '/countdown', '/memories'];
  const isOtherPathActive = !primaryMobilePaths.includes(location.pathname);

  const renderAvatar = (avatar: string, name: string) => {
    if (avatar) {
      return (
        <img 
          src={avatar} 
          alt={name} 
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-full object-cover border-2 border-pink-200 shadow-sm" 
        />
      );
    }
    return (
      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-400 to-rose-400 text-white flex items-center justify-center font-bold text-sm border-2 border-pink-100 shadow-sm">
        {name ? name.charAt(0).toUpperCase() : '?'}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-r border-pink-100/50 dark:border-zinc-800/50 h-screen sticky top-0 shrink-0 p-6 z-10 justify-between">
        <div className="space-y-8">
          {/* Couple Header */}
          <div className="flex items-center gap-3 border-b border-pink-50/50 dark:border-zinc-800 pb-5">
            <div className="flex -space-x-3 items-center">
              {renderAvatar(user1.avatar, user1.name)}
              {renderAvatar(user2.avatar, user2.name)}
            </div>
            <div className="min-w-0">
              <h2 className="serif font-black text-pink-700 dark:text-pink-400 text-lg truncate">
                Our Journey
              </h2>
              <p className="text-zinc-400 dark:text-zinc-500 text-[10px] flex items-center gap-1 uppercase tracking-widest font-extrabold">
                {user1.name} & {user2.name} <span className="text-rose-500">❤️</span>
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-50 to-rose-50 dark:from-rose-950/20 dark:to-rose-900/10 text-rose-600 dark:text-rose-400 font-semibold border-l-4 border-rose-500'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-pink-50/30 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-rose-500 dark:text-rose-400' : 'text-zinc-400 dark:text-zinc-500'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="space-y-4 pt-4 border-t border-pink-50/50 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="truncate">Logged in as <strong>{user.name}</strong></span>
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-all cursor-pointer"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-500" />}
            </button>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 border border-zinc-100 dark:border-zinc-800 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Navigation bar */}
      <header className="lg:hidden flex justify-between items-center bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-pink-100/30 dark:border-zinc-800/40 px-4 py-3 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2 items-center">
            {renderAvatar(user1.avatar, user1.name)}
            {renderAvatar(user2.avatar, user2.name)}
          </div>
          <span className="font-sans font-bold text-zinc-800 dark:text-zinc-200 text-sm">
            {user1.name} & {user2.name}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-500" />}
          </button>
          
          <button
            onClick={logout}
            className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-850 hover:bg-rose-50 text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 transition-all cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-lg border-t border-pink-100/30 dark:border-zinc-800/40 px-3 py-2 flex justify-around items-center z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.08)] pb-safe-bottom">
        {/* Dashboard Link */}
        <Link
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 rounded-xl transition-all ${
            location.pathname === '/'
              ? 'text-pink-500 dark:text-pink-400 font-semibold scale-105'
              : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-600'
          }`}
        >
          <Heart className="w-5.5 h-5.5 shrink-0" />
          <span className="text-[10px] tracking-wide">Home</span>
        </Link>

        {/* Countdown Link */}
        <Link
          to="/countdown"
          onClick={() => setIsMenuOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 rounded-xl transition-all ${
            location.pathname === '/countdown'
              ? 'text-pink-500 dark:text-pink-400 font-semibold scale-105'
              : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-600'
          }`}
        >
          <Clock className="w-5.5 h-5.5 shrink-0" />
          <span className="text-[10px] tracking-wide">Countdown</span>
        </Link>

        {/* Memories Link */}
        <Link
          to="/memories"
          onClick={() => setIsMenuOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 rounded-xl transition-all ${
            location.pathname === '/memories'
              ? 'text-pink-500 dark:text-pink-400 font-semibold scale-105'
              : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-600'
          }`}
        >
          <Camera className="w-5.5 h-5.5 shrink-0" />
          <span className="text-[10px] tracking-wide">Memories</span>
        </Link>

        {/* More/Menu "Tab" Trigger */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 rounded-xl transition-all relative cursor-pointer ${
            isMenuOpen || isOtherPathActive
              ? 'text-pink-500 dark:text-pink-400 font-semibold'
              : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-600'
          }`}
        >
          <div className="relative">
            {isMenuOpen ? (
              <X className="w-5.5 h-5.5 shrink-0 transition-transform duration-200 rotate-90" />
            ) : (
              <ChevronUp className="w-5.5 h-5.5 shrink-0 transition-transform duration-200" />
            )}
            {isOtherPathActive && !isMenuOpen && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse border border-white dark:border-zinc-950" />
            )}
          </div>
          <span className="text-[10px] tracking-wide">
            {isMenuOpen ? 'Close' : 'More'}
          </span>
        </button>
      </nav>

      {/* Collapsible Mobile Drawer Sheet */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm z-35 lg:hidden"
            />

            {/* Sliding Drawer Bottom Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-pink-100 dark:border-zinc-800 rounded-t-[2.5rem] z-40 shadow-[0_-15px_40px_rgba(0,0,0,0.15)] lg:hidden pb-12 max-h-[85vh] overflow-y-auto"
            >
              {/* Drag Handle Pull Tab Header */}
              <div 
                onClick={() => setIsMenuOpen(false)}
                className="w-full flex flex-col items-center pt-4 pb-2 cursor-pointer select-none active:bg-zinc-50 dark:active:bg-zinc-800/40 rounded-t-[2.5rem]"
              >
                <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mb-2" />
                <span className="text-[11px] font-extrabold text-pink-500/80 dark:text-pink-400/80 uppercase tracking-widest flex items-center gap-1.5">
                  Our Sections Menu <span className="text-xs">✨</span>
                </span>
              </div>

              {/* Grid of Navigation Items */}
              <div className="grid grid-cols-3 gap-3.5 p-5">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border transition-all duration-200 active:scale-95 ${
                        isActive
                          ? 'bg-pink-50 border-pink-200/60 text-pink-600 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400 font-bold'
                          : 'bg-zinc-50/50 dark:bg-zinc-800/40 border-zinc-100 dark:border-zinc-800/30 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className={`p-2.5 rounded-2xl ${isActive ? 'bg-pink-500 text-white shadow-md shadow-pink-500/20' : 'bg-white dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shadow-sm border border-zinc-100/80 dark:border-zinc-750'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs text-center font-semibold tracking-tight">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Bottom Quick Control Bar inside Mobile Drawer */}
              <div className="px-5 pt-3 pb-4 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between gap-4 mt-2">
                <div className="text-xs text-zinc-400 dark:text-zinc-500 pl-1 font-medium truncate max-w-[45%]">
                  Logged in: <strong className="text-zinc-700 dark:text-zinc-300">{user.name}</strong>
                </div>

                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-1.5 py-2.5 px-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-bold text-xs border border-rose-100/50 dark:border-rose-950/30 cursor-pointer active:scale-95 transition-transform"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navigation;
