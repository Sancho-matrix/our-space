import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { Clock, Calendar, Heart, Sparkles, AlertCircle } from 'lucide-react';
import { FloatingHearts } from '../components/HeartAnimation';

export function Countdown() {
  const { sharedState } = useApp();
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [user1TimeRemaining, setUser1TimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [user2TimeRemaining, setUser2TimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [timeTogether, setTimeTogether] = useState({ years: 0, months: 0, days: 0, totalDays: 0 });

  if (!sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { anniversaryDate, user1, user2, user1Birthday, user2Birthday } = sharedState.settings;

  useEffect(() => {
    function getCountdown(dateStr: string | undefined) {
      if (!dateStr) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      const now = new Date();
      const target = new Date(dateStr);
      if (isNaN(target.getTime())) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

      // Set target to current year
      const nextOccurrence = new Date(target);
      nextOccurrence.setFullYear(now.getFullYear());

      // If already passed this year, set to next year
      if (nextOccurrence.getTime() < now.getTime()) {
        nextOccurrence.setFullYear(now.getFullYear() + 1);
      }

      const diffMs = nextOccurrence.getTime() - now.getTime();
      const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const h = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diffMs % (1000 * 60)) / 1000);

      return { days: d, hours: h, minutes: m, seconds: s };
    }

    function calculateTimes() {
      const now = new Date();
      const start = new Date(anniversaryDate);

      // Handle invalid dates gracefully
      if (!isNaN(start.getTime())) {
        // 1. Calculate time together since start date (Count up)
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

        // 2. Anniversary countdown
        setTimeRemaining(getCountdown(anniversaryDate));
      }

      // 3. Birthdays countdown
      if (user1Birthday) {
        setUser1TimeRemaining(getCountdown(user1Birthday));
      }
      if (user2Birthday) {
        setUser2TimeRemaining(getCountdown(user2Birthday));
      }
    }

    calculateTimes();
    const interval = setInterval(calculateTimes, 1000);
    return () => clearInterval(interval);
  }, [anniversaryDate, user1Birthday, user2Birthday]);

  const formattedAnniversary = new Date(anniversaryDate).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 relative">
      {/* Gentle floating background hearts inside container boundary */}
      <div className="absolute inset-0 -z-10 rounded-3xl overflow-hidden pointer-events-none">
        <FloatingHearts count={6} />
      </div>

      {/* Header */}
      <div className="text-center md:text-left space-y-2">
        <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 flex items-center justify-center md:justify-start gap-2 tracking-tight">
          <Clock className="w-8 h-8 text-pink-500" />
          <span>Anniversary Countdown ❤️</span>
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Keeping track of every precious day of our story and looking forward to our next milestone.
        </p>
      </div>

      {/* Time Together Board */}
      <motion.div
        className="card-glass p-8 relative overflow-hidden"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5">
          <Calendar className="w-32 h-32 text-pink-500 stroke-1" />
        </div>

        <div className="space-y-6 relative z-10">
          <div className="space-y-1">
            <span className="text-xs font-bold text-rose-500 dark:text-pink-400 uppercase tracking-wider block">
              We started our journey on
            </span>
            <p className="font-sans font-extrabold text-xl md:text-2xl text-zinc-800 dark:text-zinc-100">
              {formattedAnniversary}
            </p>
          </div>

          <div className="border-t border-pink-50 dark:border-zinc-800/80 pt-6">
            <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mb-4">
              Our Time Together
            </span>

            {/* Split count-up stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Years', value: timeTogether.years, color: 'text-rose-500' },
                { label: 'Months', value: timeTogether.months, color: 'text-purple-500' },
                { label: 'Days', value: timeTogether.days, color: 'text-pink-500' }
              ].map((stat) => (
                <div key={stat.label} className="bg-pink-50/15 dark:bg-zinc-850 p-4 rounded-2xl border border-pink-50/30 text-center">
                  <span className={`block font-sans font-black text-3xl md:text-4xl ${stat.color}`}>
                    {stat.value}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-r from-pink-500/10 to-rose-500/10 dark:from-rose-950/20 dark:to-rose-900/10 p-4 rounded-2xl border border-pink-100/20 text-center">
            <p className="text-zinc-700 dark:text-zinc-300 text-sm font-semibold">
              That's an absolute total of <span className="text-rose-500 font-extrabold text-base mx-0.5">{timeTogether.totalDays} days</span> of loving and supporting each other!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Countdown Board */}
      <motion.div
        className="card-glass bg-zinc-850/80 text-white rounded-3xl p-8 shadow-lg relative overflow-hidden border border-white/10"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {/* Decorative elements */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-pink-500/20 to-rose-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md text-pink-300 font-semibold text-xs px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Count Down Until Our Next Anniversary</span>
            </span>
            <p className="text-white/70 text-xs font-semibold">
              The sweet moments that wait for us
            </p>
          </div>

          {/* Large countdown grids */}
          <div className="grid grid-cols-4 gap-3 md:gap-5 max-w-lg mx-auto">
            {[
              { label: 'Days', value: timeRemaining.days },
              { label: 'Hours', value: timeRemaining.hours },
              { label: 'Minutes', value: timeRemaining.minutes },
              { label: 'Seconds', value: timeRemaining.seconds }
            ].map((digit, index) => (
              <div key={digit.label} className="bg-white/10 backdrop-blur-md border border-white/10 p-3.5 md:p-5 rounded-2xl flex flex-col justify-center items-center">
                <span className="font-sans font-black text-3xl md:text-5xl text-white tracking-tight tabular-nums">
                  {String(digit.value).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs text-pink-200 uppercase tracking-wider font-bold mt-1.5">
                  {digit.label}
                </span>
              </div>
            ))}
          </div>

          <p className="text-pink-100/75 text-xs max-w-sm mx-auto leading-relaxed">
            "A successful relationship requires falling in love many times, always with the same person." ❤️
          </p>
        </div>
      </motion.div>

      {/* Birthday Countdown Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User 1 Birthday Board */}
        <motion.div
          className="card-glass p-6 relative overflow-hidden"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {user1.avatar ? (
                <img src={user1.avatar} alt={user1.name} referrerPolicy="no-referrer" className="w-10 h-10 rounded-full object-cover border-2 border-pink-200" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-sm">
                  {user1.name.charAt(0)}
                </div>
              )}
              <div>
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-sm">
                  {user1.name}'s Birthday Countdown 🎂
                </h3>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  {user1Birthday ? new Date(user1Birthday + "T00:00:00").toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : 'No birthday set'}
                </p>
              </div>
            </div>

            {user1Birthday ? (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Days', value: user1TimeRemaining.days, color: 'text-pink-500' },
                  { label: 'Hrs', value: user1TimeRemaining.hours, color: 'text-zinc-700 dark:text-zinc-300' },
                  { label: 'Min', value: user1TimeRemaining.minutes, color: 'text-zinc-700 dark:text-zinc-300' },
                  { label: 'Sec', value: user1TimeRemaining.seconds, color: 'text-zinc-700 dark:text-zinc-300' }
                ].map((digit) => (
                  <div key={digit.label} className="bg-pink-50/10 dark:bg-zinc-800/40 p-2.5 rounded-xl border border-pink-50/20">
                    <span className={`block font-sans font-black text-xl md:text-2xl ${digit.color} tabular-nums`}>
                      {String(digit.value).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] text-zinc-400 dark:text-zinc-500 uppercase font-semibold block mt-0.5">
                      {digit.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-400 dark:text-zinc-500 italic p-4 text-center bg-zinc-50 dark:bg-zinc-850 rounded-xl">
                Go to Settings to set {user1.name}'s birthday!
              </p>
            )}
          </div>
        </motion.div>

        {/* User 2 Birthday Board */}
        <motion.div
          className="card-glass p-6 relative overflow-hidden"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {user2.avatar ? (
                <img src={user2.avatar} alt={user2.name} referrerPolicy="no-referrer" className="w-10 h-10 rounded-full object-cover border-2 border-purple-200" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-sm">
                  {user2.name.charAt(0)}
                </div>
              )}
              <div>
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-sm">
                  {user2.name}'s Birthday Countdown 🎂
                </h3>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  {user2Birthday ? new Date(user2Birthday + "T00:00:00").toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : 'No birthday set'}
                </p>
              </div>
            </div>

            {user2Birthday ? (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Days', value: user2TimeRemaining.days, color: 'text-purple-500' },
                  { label: 'Hrs', value: user2TimeRemaining.hours, color: 'text-zinc-700 dark:text-zinc-300' },
                  { label: 'Min', value: user2TimeRemaining.minutes, color: 'text-zinc-700 dark:text-zinc-300' },
                  { label: 'Sec', value: user2TimeRemaining.seconds, color: 'text-zinc-700 dark:text-zinc-300' }
                ].map((digit) => (
                  <div key={digit.label} className="bg-purple-50/10 dark:bg-zinc-800/40 p-2.5 rounded-xl border border-purple-50/20">
                    <span className={`block font-sans font-black text-xl md:text-2xl ${digit.color} tabular-nums`}>
                      {String(digit.value).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] text-zinc-400 dark:text-zinc-500 uppercase font-semibold block mt-0.5">
                      {digit.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-400 dark:text-zinc-500 italic p-4 text-center bg-zinc-50 dark:bg-zinc-850 rounded-xl">
                Go to Settings to set {user2.name}'s birthday!
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
export default Countdown;
