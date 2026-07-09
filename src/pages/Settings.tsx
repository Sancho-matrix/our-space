import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { 
  Settings as SettingsIcon, 
  User, 
  Calendar, 
  Camera, 
  Check, 
  Sun, 
  Moon, 
  Sparkles,
  RefreshCw
} from 'lucide-react';

export function Settings() {
  const { sharedState, updateSettings, theme, toggleTheme } = useApp();
  
  if (!sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { settings } = sharedState;
  
  // Local state
  const [anniversaryDate, setAnniversaryDate] = useState(settings.anniversaryDate);
  const [user1Name, setUser1Name] = useState(settings.user1.name);
  const [user1Avatar, setUser1Avatar] = useState(settings.user1.avatar || '');
  const [user2Name, setUser2Name] = useState(settings.user2.name);
  const [user2Avatar, setUser2Avatar] = useState(settings.user2.avatar || '');
  const [user1Birthday, setUser1Birthday] = useState(settings.user1Birthday || '');
  const [user2Birthday, setUser2Birthday] = useState(settings.user2Birthday || '');
  
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const user1InputRef = useRef<HTMLInputElement>(null);
  const user2InputRef = useRef<HTMLInputElement>(null);

  // Resize and encode profile avatar to keep it lightweight (150x150 px square)
  const processAvatar = (file: File, setUserAvatar: (val: string) => void) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const SIZE = 150; // High quality thumbnail size
        canvas.width = SIZE;
        canvas.height = SIZE;
        
        const ctx = canvas.getContext('2d');
        // Square center crop logic
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        
        ctx?.drawImage(img, sx, sy, minSide, minSide, 0, 0, SIZE, SIZE);
        
        const avatarBase64 = canvas.toDataURL('image/jpeg', 0.85);
        setUserAvatar(avatarBase64);
      };
    };
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>, whichUser: 1 | 2) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (whichUser === 1) {
        processAvatar(files[0], setUser1Avatar);
      } else {
        processAvatar(files[0], setUser2Avatar);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user1Name.trim() || !user2Name.trim() || !anniversaryDate) {
      alert('Please fill out all fields.');
      return;
    }

    setSaving(true);
    setSuccessMsg('');

    const success = await updateSettings({
      anniversaryDate,
      user1Name: user1Name.trim(),
      user1Avatar,
      user2Name: user2Name.trim(),
      user2Avatar,
      user1Birthday,
      user2Birthday
    });

    setSaving(false);
    if (success) {
      setSuccessMsg('Settings updated successfully! ❤️');
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      alert('Failed to save settings.');
    }
  };

  const renderAvatarPreview = (avatar: string, name: string) => {
    if (avatar) {
      return (
        <img 
          src={avatar} 
          alt={name} 
          referrerPolicy="no-referrer"
          className="w-20 h-20 rounded-full object-cover border-4 border-pink-100 shadow-md" 
        />
      );
    }
    return (
      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-pink-400 to-rose-400 text-white flex items-center justify-center font-black text-2xl border-4 border-pink-100 shadow-md">
        {name ? name.charAt(0).toUpperCase() : '?'}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header section */}
      <div className="text-center md:text-left space-y-2">
        <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 flex items-center justify-center md:justify-start gap-2 tracking-tight">
          <SettingsIcon className="w-8 h-8 text-pink-500" />
          <span>Journal Settings</span>
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Customize our names, profile avatars, anniversary date, or toggle our visual theme.
        </p>
      </div>

      {successMsg && (
        <motion.div
          className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-sm"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Check className="w-4.5 h-4.5 shrink-0" />
          <span>{successMsg}</span>
        </motion.div>
      )}

      {/* Main Form container */}
      <div className="card-glass p-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Couple configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-pink-50/50 dark:border-zinc-800">
            {/* User 1 config (Alex) */}
            <div className="space-y-4 flex flex-col items-center p-4 bg-pink-50/10 dark:bg-zinc-850 rounded-2xl border border-pink-50/30">
              <span className="text-[10px] font-bold text-rose-500 dark:text-pink-400 uppercase tracking-widest">Partner 1 Profile</span>
              
              <div className="relative group">
                {renderAvatarPreview(user1Avatar, user1Name)}
                <button
                  type="button"
                  onClick={() => user1InputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-pink-500 text-white p-2 rounded-full hover:bg-pink-600 shadow-md transition-all cursor-pointer"
                  title="Upload avatar"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <input
                  type="file"
                  ref={user1InputRef}
                  onChange={(e) => handleAvatarChange(e, 1)}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="w-full space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={user1Name}
                  onChange={(e) => setUser1Name(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/60 rounded-2xl py-2.5 px-4 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 text-sm"
                />
              </div>

              <div className="w-full space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Birthday
                </label>
                <input
                  type="date"
                  value={user1Birthday}
                  onChange={(e) => setUser1Birthday(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/60 rounded-2xl py-2.5 px-4 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 text-sm cursor-pointer"
                />
              </div>
            </div>

            {/* User 2 config (Emma) */}
            <div className="space-y-4 flex flex-col items-center p-4 bg-purple-50/10 dark:bg-zinc-850 rounded-2xl border border-purple-50/30">
              <span className="text-[10px] font-bold text-purple-500 dark:text-purple-400 uppercase tracking-widest">Partner 2 Profile</span>
              
              <div className="relative group">
                {renderAvatarPreview(user2Avatar, user2Name)}
                <button
                  type="button"
                  onClick={() => user2InputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-purple-500 text-white p-2 rounded-full hover:bg-purple-600 shadow-md transition-all cursor-pointer"
                  title="Upload avatar"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <input
                  type="file"
                  ref={user2InputRef}
                  onChange={(e) => handleAvatarChange(e, 2)}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="w-full space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={user2Name}
                  onChange={(e) => setUser2Name(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/60 rounded-2xl py-2.5 px-4 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 text-sm"
                />
              </div>

              <div className="w-full space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Birthday
                </label>
                <input
                  type="date"
                  value={user2Birthday}
                  onChange={(e) => setUser2Birthday(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/60 rounded-2xl py-2.5 px-4 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 text-sm cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Date & Theme config */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-6 border-b border-pink-50/50 dark:border-zinc-800">
            {/* Anniversary Datepicker */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1 flex items-center gap-1">
                <Calendar className="w-4 h-4 text-zinc-400" />
                <span>Our Anniversary Date</span>
              </label>
              <input
                type="date"
                value={anniversaryDate}
                onChange={(e) => setAnniversaryDate(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3 px-4 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 text-sm cursor-pointer"
              />
              <p className="text-[10px] text-zinc-400 pl-1">Used to compute countdown and calendar totals.</p>
            </div>

            {/* Dark mode switcher */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1 flex items-center gap-1">
                {theme === 'dark' ? <Moon className="w-4 h-4 text-zinc-400" /> : <Sun className="w-4 h-4 text-zinc-400" />}
                <span>Visual Theme Mode</span>
              </label>
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center justify-between bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3 px-4 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all text-sm font-semibold cursor-pointer text-left"
              >
                <span>Switch to {theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                <div className="bg-white dark:bg-zinc-900 p-1.5 rounded-lg border border-zinc-100 dark:border-zinc-600 shadow-sm shrink-0">
                  {theme === 'light' ? <Moon className="w-4 h-4 text-rose-500" /> : <Sun className="w-4 h-4 text-amber-400" />}
                </div>
              </button>
              <p className="text-[10px] text-zinc-400 pl-1">Personalize the color palette of your journal interface.</p>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full md:w-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-55 text-white font-bold py-3.5 px-8 rounded-2xl shadow-md hover:shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving custom settings...</span>
                </>
              ) : (
                <>
                  <span>Save Relationship Changes</span>
                  <Sparkles className="w-4.5 h-4.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export default Settings;
