export interface UserProfile {
  id: 'partner1' | 'partner2';
  username: string;
  name: string;
  avatar: string; // Base64 or placeholder
}

export interface Settings {
  anniversaryDate: string; // YYYY-MM-DD
  user1: UserProfile;
  user2: UserProfile;
  user1Birthday?: string; // YYYY-MM-DD
  user2Birthday?: string; // YYYY-MM-DD
}

export interface Challenge {
  id: number;
  text: string;
  description?: string; // Optional challenge details or description
  completed: boolean;
  completedBy: string | null; // Name of person who completed it
  completedAt: string | null; // ISO Date
}

export interface Wish {
  id: string;
  title: string;
  description: string;
  status: 'Wish' | 'Planned' | 'Completed';
  createdBy: string;
  createdAt: string;
}

export interface BucketItem {
  id: string;
  title: string;
  description: string;
  category: 'Countries to visit' | 'Restaurants to try' | 'Adventures' | 'Future goals';
  completed: boolean;
  createdBy: string;
  createdAt: string;
}

export interface Memory {
  id: string;
  photo: string; // Base64 image
  caption: string;
  date: string; // YYYY-MM-DD
  createdBy: string;
}

export interface Note {
  id: string;
  message: string;
  sender: string;
  createdAt: string; // ISO Date
}

export interface DbSchema {
  settings: Settings;
  challenges: Challenge[];
  wishList: Wish[];
  bucketList: BucketItem[];
  memories: Memory[];
  notes: Note[];
}
