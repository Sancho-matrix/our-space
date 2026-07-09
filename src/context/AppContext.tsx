import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DbSchema, UserProfile, Challenge, Wish, BucketItem, Memory, Note } from '../types';

interface AppContextType {
  token: string | null;
  user: { id: 'partner1' | 'partner2'; username: string; name: string; avatar: string } | null;
  sharedState: Omit<DbSchema, 'passwords'> | null;
  loading: boolean;
  theme: 'light' | 'dark';
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshState: () => Promise<void>;
  updateSettings: (data: {
    anniversaryDate?: string;
    user1Name?: string;
    user1Avatar?: string;
    user2Name?: string;
    user2Avatar?: string;
    user1Birthday?: string;
    user2Birthday?: string;
  }) => Promise<boolean>;
  completeChallenge: (id: number) => Promise<Challenge | null>;
  resetChallenge: (id: number) => Promise<Challenge | null>;
  addChallenge: (text: string, description: string) => Promise<boolean>;
  addWish: (title: string, description: string, status: 'Wish' | 'Planned' | 'Completed') => Promise<boolean>;
  updateWish: (id: string, updates: Partial<Wish>) => Promise<boolean>;
  deleteWish: (id: string) => Promise<boolean>;
  addBucketItem: (title: string, description: string, category: BucketItem['category'], completed: boolean) => Promise<boolean>;
  updateBucketItem: (id: string, updates: Partial<BucketItem>) => Promise<boolean>;
  deleteBucketItem: (id: string) => Promise<boolean>;
  addMemory: (photo: string, caption: string, date: string) => Promise<boolean>;
  deleteMemory: (id: string) => Promise<boolean>;
  addNote: (message: string) => Promise<boolean>;
  deleteNote: (id: string) => Promise<boolean>;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<AppContextType['user']>(null);
  const [sharedState, setSharedState] = useState<AppContextType['sharedState']>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>((localStorage.getItem('theme') as 'light' | 'dark') || 'light');

  // Apply theme class to document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Handle Initial Profile Fetch
  useEffect(() => {
    async function initAuth() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          await fetchSharedState(token);
        } else {
          // Token is expired or invalid
          logout();
        }
      } catch (err) {
        console.error("Failed to authenticate token on startup", err);
        logout();
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, [token]);

  const fetchSharedState = async (authToken: string) => {
    try {
      const res = await fetch('/api/shared-state', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setSharedState(data);
      }
    } catch (err) {
      console.error("Failed to fetch shared state", err);
    }
  };

  const refreshState = async () => {
    if (token) {
      await fetchSharedState(token);
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok) {
        return false;
      }

      const data = await res.json();
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      await fetchSharedState(data.token);
      return true;
    } catch (err) {
      console.error("Login failed", err);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setSharedState(null);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Settings operations
  const updateSettings = async (data: {
    anniversaryDate?: string;
    user1Name?: string;
    user1Avatar?: string;
    user2Name?: string;
    user2Avatar?: string;
    user1Birthday?: string;
    user2Birthday?: string;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        await refreshState();
        // If current user updated their own name/avatar, update local user state too
        const updated = await res.json();
        if (user) {
          const currentId = user.id;
          const currentProfile = currentId === 'partner1' ? updated.settings.user1 : updated.settings.user2;
          setUser({
            ...user,
            name: currentProfile.name,
            avatar: currentProfile.avatar
          });
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to update settings", err);
      return false;
    }
  };

  // Challenges operations
  const completeChallenge = async (id: number): Promise<Challenge | null> => {
    try {
      const res = await fetch(`/api/challenges/${id}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const result = await res.json();
        await refreshState();
        return result.challenge;
      }
      return null;
    } catch (err) {
      console.error("Failed to complete challenge", err);
      return null;
    }
  };

  const resetChallenge = async (id: number): Promise<Challenge | null> => {
    try {
      const res = await fetch(`/api/challenges/${id}/reset`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const result = await res.json();
        await refreshState();
        return result.challenge;
      }
      return null;
    } catch (err) {
      console.error("Failed to reset challenge", err);
      return null;
    }
  };

  const addChallenge = async (text: string, description: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/challenges', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text, description })
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to add challenge", err);
      return false;
    }
  };

  // Wishes operations
  const addWish = async (title: string, description: string, status: 'Wish' | 'Planned' | 'Completed'): Promise<boolean> => {
    try {
      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, status })
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to add wish", err);
      return false;
    }
  };

  const updateWish = async (id: string, updates: Partial<Wish>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/wishes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to update wish", err);
      return false;
    }
  };

  const deleteWish = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/wishes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete wish", err);
      return false;
    }
  };

  // Bucket list operations
  const addBucketItem = async (title: string, description: string, category: BucketItem['category'], completed: boolean): Promise<boolean> => {
    try {
      const res = await fetch('/api/bucket-list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, category, completed })
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to add bucket item", err);
      return false;
    }
  };

  const updateBucketItem = async (id: string, updates: Partial<BucketItem>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/bucket-list/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to update bucket item", err);
      return false;
    }
  };

  const deleteBucketItem = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/bucket-list/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete bucket item", err);
      return false;
    }
  };

  // Memories operations
  const addMemory = async (photo: string, caption: string, date: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/memories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ photo, caption, date })
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to add memory", err);
      return false;
    }
  };

  const deleteMemory = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/memories/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete memory", err);
      return false;
    }
  };

  // Notes operations
  const addNote = async (message: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message })
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to add note", err);
      return false;
    }
  };

  const deleteNote = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        await refreshState();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete note", err);
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      token,
      user,
      sharedState,
      loading,
      theme,
      login,
      logout,
      refreshState,
      updateSettings,
      completeChallenge,
      resetChallenge,
      addChallenge,
      addWish,
      updateWish,
      deleteWish,
      addBucketItem,
      updateBucketItem,
      deleteBucketItem,
      addMemory,
      deleteMemory,
      addNote,
      deleteNote,
      toggleTheme
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
