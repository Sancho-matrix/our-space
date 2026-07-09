import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gift, 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  Check, 
  Heart, 
  Calendar, 
  Sparkles,
  Info
} from 'lucide-react';
import { Wish } from '../types';

export function WishList() {
  const { sharedState, addWish, updateWish, deleteWish } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingWish, setEditingWish] = useState<Wish | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Wish['status']>('Wish');

  if (!sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const wishes = sharedState.wishList || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const success = await addWish(title.trim(), description.trim(), status);
    if (success) {
      setTitle('');
      setDescription('');
      setStatus('Wish');
      setShowAddForm(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWish || !title.trim()) return;

    const success = await updateWish(editingWish.id, {
      title: title.trim(),
      description: description.trim(),
      status
    });

    if (success) {
      setEditingWish(null);
      setTitle('');
      setDescription('');
      setStatus('Wish');
    }
  };

  const startEdit = (wish: Wish) => {
    setEditingWish(wish);
    setTitle(wish.title);
    setDescription(wish.description);
    setStatus(wish.status);
    setShowAddForm(false);
  };

  const cancelForm = () => {
    setEditingWish(null);
    setShowAddForm(false);
    setTitle('');
    setDescription('');
    setStatus('Wish');
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this wish?')) {
      await deleteWish(id);
    }
  };

  const getStatusBadge = (status: Wish['status']) => {
    switch (status) {
      case 'Wish':
        return (
          <span className="bg-pink-50 dark:bg-rose-950/30 border border-pink-100/30 dark:border-rose-900/30 text-rose-500 dark:text-pink-400 text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-full flex items-center gap-1 w-max">
            <Gift className="w-3 h-3" />
            <span>Wish</span>
          </span>
        );
      case 'Planned':
        return (
          <span className="bg-purple-50 dark:bg-purple-950/30 border border-purple-100/30 dark:border-purple-900/30 text-purple-600 dark:text-purple-400 text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-full flex items-center gap-1 w-max">
            <Calendar className="w-3 h-3" />
            <span>Planned</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/30 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-full flex items-center gap-1 w-max">
            <Check className="w-3 h-3" />
            <span>Accomplished</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-center md:text-left space-y-2">
          <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 flex items-center justify-center md:justify-start gap-2 tracking-tight">
            <Gift className="w-8 h-8 text-pink-500" />
            <span>Wish List ❤️</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Things we want to experience, dates we want to go on, or sweet activities to plan together.
          </p>
        </div>

        {!showAddForm && !editingWish && (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full md:w-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-bold py-3 px-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1.5 transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Something Special</span>
          </button>
        )}
      </div>

      {/* Slide-down Form (for Create / Edit) */}
      <AnimatePresence mode="wait">
        {(showAddForm || editingWish) && (
          <motion.div
            className="card-glass p-6 space-y-5"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-sans font-bold text-zinc-800 dark:text-zinc-100 text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>{editingWish ? 'Edit Our Wish' : 'Add a New Shared Wish'}</span>
              </h2>
              <button
                onClick={cancelForm}
                className="p-1.5 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingWish ? handleUpdate : handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Wish Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Learn how to sail together"
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3 px-4 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Describe the dream
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What would we do? Let's paint a picture of this moment..."
                  rows={3}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3 px-4 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                  Status
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Wish', 'Planned', 'Completed'] as Wish['status'][]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        status === st
                          ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent'
                          : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-100 dark:border-zinc-700/60 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {st === 'Completed' ? 'Accomplished' : st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={cancelForm}
                  className="px-5 py-2.5 rounded-xl border border-zinc-100 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 font-bold text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-zinc-850 hover:bg-zinc-900 dark:bg-rose-500 dark:hover:bg-rose-600 text-white text-xs font-bold py-2.5 px-6 rounded-xl shadow-sm transition-all transform active:scale-95 cursor-pointer"
                >
                  {editingWish ? 'Save Changes' : 'Save Wish'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List of Wishes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <AnimatePresence mode="popLayout">
          {wishes.map((wish) => (
            <motion.div
              key={wish.id}
              layout
              className={`card-glass p-6 flex flex-col justify-between hover:shadow-md transition-all ${
                wish.status === 'Completed'
                  ? 'border-emerald-100 dark:border-emerald-950/20 bg-gradient-to-tr from-emerald-50/20 to-white dark:from-zinc-900'
                  : ''
              }`}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start gap-4">
                  {getStatusBadge(wish.status)}
                  
                  {/* Action items */}
                  <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-all">
                    <button
                      onClick={() => startEdit(wish)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                      title="Edit wish"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(wish.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                      title="Delete wish"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className={`font-sans font-bold text-base leading-tight ${
                    wish.status === 'Completed'
                      ? 'text-zinc-500 dark:text-zinc-400 line-through'
                      : 'text-zinc-800 dark:text-zinc-100'
                  }`}>
                    {wish.title}
                  </h3>
                  {wish.description && (
                    <p className={`text-sm leading-relaxed ${
                      wish.status === 'Completed'
                        ? 'text-zinc-400 dark:text-zinc-500 line-through'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}>
                      {wish.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-50 dark:border-zinc-850 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500 font-semibold">
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-100" />
                  <span>Added by {wish.createdBy}</span>
                </span>
                <span>
                  {new Date(wish.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {wishes.length === 0 && (
          <div className="col-span-1 md:col-span-2 py-16 text-center text-zinc-400 dark:text-zinc-500 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-8">
            <Info className="w-12 h-12 stroke-1 mx-auto mb-3 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm">Our wish list is empty right now.</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="text-rose-500 hover:underline text-xs mt-1.5 inline-block font-semibold cursor-pointer"
            >
              Add our very first wish together!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
export default WishList;
