import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FloatingHearts } from '../components/HeartAnimation';
import { Heart, Lock, User, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function Login() {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in both fields');
      return;
    }
    setError('');
    setLoading(true);

    const success = await login(username.trim(), password);
    if (!success) {
      setError('Invalid username or password. Try partner1 or partner2 with password "love"');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-zinc-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Floating Hearts background */}
      <FloatingHearts count={15} />

      {/* Login Card */}
      <motion.div
        className="w-full max-w-md card-glass p-8 shadow-2xl z-10"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <div className="text-center mb-8">
          <motion.div
            className="inline-block bg-pink-100 dark:bg-rose-950/50 p-4 rounded-full mb-3 text-rose-500"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          >
            <Heart className="w-10 h-10 fill-current" />
          </motion.div>
          <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 tracking-tight">
            Our Journey
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1.5 font-medium">
            A private place just for the two of us ❤️
          </p>
        </div>

        {error && (
          <motion.div
            className="mb-5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-3.5 rounded-2xl text-xs font-medium flex items-start gap-2"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
              Who are you?
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="partner1 or partner2"
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3.5 pl-11 pr-4 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
              Your secret key
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Secret word..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3.5 pl-11 pr-4 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-all transform active:scale-[0.98] mt-2 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/55 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Enter Our Journal</span>
                <Heart className="w-4 h-4 fill-current" />
              </>
            )}
          </button>
        </form>

        {/* Informative Help Box */}
        <div className="mt-8 pt-6 border-t border-pink-50 dark:border-zinc-800 text-center">
          <p className="text-xs text-zinc-400 font-semibold mb-2">Preloaded Access Details:</p>
          <div className="bg-pink-50/50 dark:bg-zinc-800/40 rounded-xl p-3 inline-grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 border border-pink-100/20">
            <div><strong>User 1:</strong> partner1</div>
            <div><strong>User 2:</strong> partner2</div>
            <div className="col-span-2 text-center mt-1 border-t border-pink-100/10 pt-1 text-rose-500 font-semibold">
              Password: love
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
export default Login;
