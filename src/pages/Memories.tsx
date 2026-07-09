import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Plus, 
  Trash2, 
  X, 
  Upload, 
  Calendar, 
  Heart,
  Image as ImageIcon,
  Info
} from 'lucide-react';

export function Memories() {
  const { sharedState, addMemory, deleteMemory } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [photoBase64, setPhotoBase64] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!sharedState) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const memories = sharedState.memories || [];

  // Helper function to resize and compress selected photos
  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    
    setLoading(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800; // Optimal width for storage and view quality
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Compress as JPEG
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
        setPhotoBase64(compressedBase64);
        setLoading(false);
      };
      img.onerror = () => {
        alert('Failed to load image.');
        setLoading(false);
      };
    };
    reader.onerror = () => {
      alert('Failed to read file.');
      setLoading(false);
    };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoBase64 || !caption.trim() || !date) {
      alert('Please fill out all fields and select a photo.');
      return;
    }

    setLoading(true);
    const success = await addMemory(photoBase64, caption.trim(), date);
    setLoading(false);
    
    if (success) {
      resetForm();
    }
  };

  const resetForm = () => {
    setPhotoBase64('');
    setCaption('');
    setDate(new Date().toISOString().split('T')[0]);
    setShowAddForm(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this memory?')) {
      await deleteMemory(id);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-center md:text-left space-y-2">
          <h1 className="font-display text-3xl font-black text-pink-700 dark:text-pink-400 flex items-center justify-center md:justify-start gap-2 tracking-tight">
            <Camera className="w-8 h-8 text-pink-500" />
            <span>Memories 📸</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Our visual scrapbook of special dates, milestones, and daily happy moments together.
          </p>
        </div>

        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full md:w-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-xs font-bold py-3 px-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1.5 transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Memory</span>
          </button>
        )}
      </div>

      {/* Slide-down Memory Form */}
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
              <h2 className="font-sans font-bold text-zinc-800 dark:text-zinc-100 text-base">
                Record a Beautiful Moment
              </h2>
              <button
                onClick={resetForm}
                className="p-1.5 rounded-full text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Photo Drag & Drop / Upload area */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                    Upload Photo
                  </label>
                  
                  {photoBase64 ? (
                    <div className="relative border border-zinc-100 dark:border-zinc-800 rounded-2xl overflow-hidden aspect-video group">
                      <img 
                        src={photoBase64} 
                        alt="Preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover" 
                      />
                      <button
                        type="button"
                        onClick={() => setPhotoBase64('')}
                        className="absolute top-2.5 right-2.5 bg-zinc-900/60 text-white p-1.5 rounded-full hover:bg-zinc-900 transition-all cursor-pointer"
                        title="Remove photo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={triggerFileSelect}
                      className={`border-2 border-dashed rounded-2xl aspect-video flex flex-col items-center justify-center p-4 cursor-pointer text-center transition-all ${
                        dragOver
                          ? 'border-pink-400 bg-pink-50/20 dark:bg-rose-950/10'
                          : 'border-zinc-200 dark:border-zinc-850 hover:border-pink-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                      />
                      {loading ? (
                        <div className="flex flex-col items-center gap-2">
                          <span className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
                          <span className="text-xs text-zinc-400">Processing image...</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="bg-pink-100 dark:bg-rose-950/40 p-3 rounded-full text-rose-500 inline-block">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                              Drag and drop or click to upload
                            </p>
                            <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                              Supports PNG, JPG, JPEG (automatically optimized)
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Date & Caption field */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                      Date of Memory
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                        <Calendar className="w-4 h-4" />
                      </span>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3 pl-11 pr-4 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-1">
                      Write a caption
                    </label>
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="What was special about this day? Write a caption or memory note..."
                      rows={4}
                      className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl py-3 px-4 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-300 dark:focus:ring-pink-800/50 transition-all text-sm resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 rounded-xl border border-zinc-100 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 font-bold text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !photoBase64 || !caption.trim()}
                  className="bg-zinc-850 hover:bg-zinc-900 dark:bg-rose-500 dark:hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold py-2.5 px-6 rounded-xl shadow-sm transition-all transform active:scale-95 cursor-pointer"
                >
                  Keep Memory Eternal
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Memories Photo Masonry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {memories.map((mem) => (
            <motion.div
              key={mem.id}
              layout
              className="card-glass overflow-hidden hover:shadow-md transition-all flex flex-col group relative"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {/* Photo */}
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                <img 
                  src={mem.photo} 
                  alt={mem.caption} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                />
                
                {/* Delete overlay */}
                <button
                  onClick={() => handleDelete(mem.id)}
                  className="absolute top-3 right-3 bg-zinc-900/40 text-white hover:text-red-400 p-2 rounded-full hover:bg-zinc-900 transition-all md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
                  title="Delete memory"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-sm text-white py-1 px-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatDate(mem.date)}</span>
                </div>
              </div>

              {/* Caption details */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed italic">
                  "{mem.caption}"
                </p>

                <div className="border-t border-zinc-50 dark:border-zinc-850 pt-3 flex justify-between items-center text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-100" />
                    <span>Kept by {mem.createdBy}</span>
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {memories.length === 0 && (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 py-20 text-center text-zinc-400 dark:text-zinc-500 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-8">
            <ImageIcon className="w-12 h-12 stroke-1 mx-auto mb-3 text-zinc-300 dark:text-zinc-700" />
            <p className="text-sm">We haven't saved any photos yet.</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="text-rose-500 hover:underline text-xs mt-1.5 inline-block font-semibold cursor-pointer"
            >
              Upload our very first photo!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
export default Memories;
