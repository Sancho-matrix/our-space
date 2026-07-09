import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { DbSchema, Challenge, Wish, BucketItem, Memory, Note } from './src/types';

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'our-journey-eternal-love-secret-1314';
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(DB_FILE))) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
}

// Default 50 Relationship Challenges
const DEFAULT_CHALLENGES: Challenge[] = [
  { id: 1, text: "Take a walk without your phones and just talk.", completed: false, completedBy: null, completedAt: null },
  { id: 2, text: "Watch the sunrise together and enjoy the quiet.", completed: false, completedBy: null, completedAt: null },
  { id: 3, text: "Cook a meal as a team and make it fun.", completed: false, completedBy: null, completedAt: null },
  { id: 4, text: "Create a shared bucket list for the future.", completed: false, completedBy: null, completedAt: null },
  { id: 5, text: "Have a picnic in a park or by the water.", completed: false, completedBy: null, completedAt: null },
  { id: 6, text: "Ask each other questions you've never asked before.", completed: false, completedBy: null, completedAt: null },
  { id: 7, text: "Learn a new skill together.", completed: false, completedBy: null, completedAt: null },
  { id: 8, text: "Visit a place neither of you has been to.", completed: false, completedBy: null, completedAt: null },
  { id: 9, text: "Write each other a heartfelt letter.", completed: false, completedBy: null, completedAt: null },
  { id: 10, text: "Go stargazing and talk about your dreams.", completed: false, completedBy: null, completedAt: null },
  { id: 11, text: "Take random photos of each other throughout the day.", completed: false, completedBy: null, completedAt: null },
  { id: 12, text: "Build a playlist that tells your story.", completed: false, completedBy: null, completedAt: null },
  { id: 13, text: "Try a new restaurant or cuisine.", completed: false, completedBy: null, completedAt: null },
  { id: 14, text: "Spend a day saying yes to new experiences.", completed: false, completedBy: null, completedAt: null },
  { id: 15, text: "Read the same book and discuss it.", completed: false, completedBy: null, completedAt: null },
  { id: 16, text: "Volunteer together for a cause you care about.", completed: false, completedBy: null, completedAt: null },
  { id: 17, text: "Plan a future trip, even if it's just for fun.", completed: false, completedBy: null, completedAt: null },
  { id: 18, text: "Recreate your first date.", completed: false, completedBy: null, completedAt: null },
  { id: 19, text: "Share your biggest goals and fears.", completed: false, completedBy: null, completedAt: null },
  { id: 20, text: "Take a dance class together.", completed: false, completedBy: null, completedAt: null },
  { id: 21, text: "Have a coffee date with no distractions.", completed: false, completedBy: null, completedAt: null },
  { id: 22, text: "Watch your favorite childhood movies.", completed: false, completedBy: null, completedAt: null },
  { id: 23, text: "Start a small project together.", completed: false, completedBy: null, completedAt: null },
  { id: 24, text: "Explore your city like tourists.", completed: false, completedBy: null, completedAt: null },
  { id: 25, text: "Go on a road trip with no strict plan.", completed: false, completedBy: null, completedAt: null },
  { id: 26, text: "Create a vision board as a couple.", completed: false, completedBy: null, completedAt: null },
  { id: 27, text: "Learn each other's love language.", completed: false, completedBy: null, completedAt: null },
  { id: 28, text: "Spend an evening talking about your happiest memories.", completed: false, completedBy: null, completedAt: null },
  { id: 29, text: "Try something that scares both of you a little.", completed: false, completedBy: null, completedAt: null },
  { id: 30, text: "Take turns planning surprise dates.", completed: false, completedBy: null, completedAt: null },
  { id: 31, text: "Exercise together and motivate each other.", completed: false, completedBy: null, completedAt: null },
  { id: 32, text: "Share what you're grateful for about each other.", completed: false, completedBy: null, completedAt: null },
  { id: 33, text: "Watch the sunset and reflect on life.", completed: false, completedBy: null, completedAt: null },
  { id: 34, text: "Build a tradition that's uniquely yours.", completed: false, completedBy: null, completedAt: null },
  { id: 35, text: "Have a deep conversation about your future.", completed: false, completedBy: null, completedAt: null },
  { id: 36, text: "Support each other's personal goals.", completed: false, completedBy: null, completedAt: null },
  { id: 37, text: "Go somewhere beautiful and leave your phones away.", completed: false, completedBy: null, completedAt: null },
  { id: 38, text: "Celebrate small wins together.", completed: false, completedBy: null, completedAt: null },
  { id: 39, text: "Learn how each other handles stress.", completed: false, completedBy: null, completedAt: null },
  { id: 40, text: "Make a list of things you want to accomplish together.", completed: false, completedBy: null, completedAt: null },
  { id: 41, text: "Spend a day focused entirely on quality time.", completed: false, completedBy: null, completedAt: null },
  { id: 42, text: "Create a scrapbook of your memories.", completed: false, completedBy: null, completedAt: null },
  { id: 43, text: "Try a hobby neither of you has done before.", completed: false, completedBy: null, completedAt: null },
  { id: 44, text: "Share lessons you've learned from past challenges.", completed: false, completedBy: null, completedAt: null },
  { id: 45, text: "Visit a museum, gallery, or cultural event.", completed: false, completedBy: null, completedAt: null },
  { id: 46, text: "Practice being fully present with each other.", completed: false, completedBy: null, completedAt: null },
  { id: 47, text: "Talk about the life you want to build together.", completed: false, completedBy: null, completedAt: null },
  { id: 48, text: "Laugh more, even at silly things.", completed: false, completedBy: null, completedAt: null },
  { id: 49, text: "Choose kindness during disagreements.", completed: false, completedBy: null, completedAt: null },
  { id: 50, text: "Remind each other often why you chose one another.", completed: false, completedBy: null, completedAt: null }
];

// Initial preloaded memory
const INITIAL_MEMORIES: Memory[] = [
  {
    id: "mem-1",
    photo: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1000&auto=format&fit=crop",
    caption: "The start of Our Journey. Excited for all the things we'll experience together! ❤️",
    date: "2026-07-08",
    createdBy: "System"
  }
];

// Initial credentials & data
const INITIAL_DB: DbSchema & { passwords: { partner1: string; partner2: string } } = {
  settings: {
    anniversaryDate: "2025-06-15", // Default anniversary
    user1: {
      id: "partner1",
      username: "partner1",
      name: "Alex",
      avatar: "" // Default empty, client can render letter-avatar
    },
    user2: {
      id: "partner2",
      username: "partner2",
      name: "Emma",
      avatar: ""
    }
  },
  passwords: {
    partner1: bcrypt.hashSync("love", 8),
    partner2: bcrypt.hashSync("love", 8)
  },
  challenges: DEFAULT_CHALLENGES,
  wishList: [
    {
      id: "wish-1",
      title: "Hot air balloon ride",
      description: "Floating up high above the hills at sunrise, looking out at the world holding hands.",
      status: "Wish",
      createdBy: "Alex",
      createdAt: new Date().toISOString()
    }
  ],
  bucketList: [
    {
      id: "bucket-1",
      title: "Visit Paris",
      description: "See the Eiffel Tower lit up at night and walk along the Seine River.",
      category: "Countries to visit",
      completed: false,
      createdBy: "Emma",
      createdAt: new Date().toISOString()
    }
  ],
  memories: INITIAL_MEMORIES,
  notes: [
    {
      id: "note-1",
      message: "Hey love! I'm so glad we have this little corner just for us. Here's to completing all 50 challenges! ❤️",
      sender: "Alex",
      createdAt: new Date().toISOString()
    }
  ]
};

// MongoDB integration setup
let isMongoConnected = false;
const StateSchema = new mongoose.Schema({
  key: { type: String, default: 'main_state', unique: true },
  data: mongoose.Schema.Types.Mixed
}, { timestamps: true });

const StateModel = (mongoose.models.State || mongoose.model('State', StateSchema)) as any;

let memoryDbCache: any = null;

function readDbFromFile() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf-8');
    return INITIAL_DB;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, resetting with defaults", err);
    return INITIAL_DB;
  }
}

// Database utility functions
function readDb() {
  if (!memoryDbCache) {
    memoryDbCache = readDbFromFile();
  }
  return memoryDbCache;
}

function writeDb(data: any) {
  memoryDbCache = data;
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');

  if (isMongoConnected) {
    StateModel.updateOne(
      { key: 'main_state' },
      { data: data },
      { upsert: true }
    ).catch((err: any) => {
      console.error("Failed to sync database write to MongoDB:", err);
    });
  }
}

async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("No MONGODB_URI environment variable detected. Using local JSON database.");
    return;
  }
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(uri);
    isMongoConnected = true;
    console.log("Successfully connected to MongoDB!");

    // Fetch state from MongoDB
    const record = await StateModel.findOne({ key: 'main_state' });
    if (record && record.data) {
      console.log("Found existing state in MongoDB. Syncing to local memory/file...");
      memoryDbCache = record.data;
      fs.writeFileSync(DB_FILE, JSON.stringify(record.data, null, 2), 'utf-8');
    } else {
      console.log("MongoDB is empty. Syncing local JSON file to MongoDB...");
      const localData = readDbFromFile();
      await StateModel.updateOne(
        { key: 'main_state' },
        { data: localData },
        { upsert: true }
      );
      memoryDbCache = localData;
      console.log("Sync to MongoDB complete!");
    }
  } catch (err) {
    console.error("Failed to connect to MongoDB, falling back to local database:", err);
  }
}

// Express App setup
const app = express();

// Increase JSON payload limit to handle base64 image uploads comfortably
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Custom Request interface extension for JWT auth
interface AuthRequest extends Request {
  user?: {
    id: 'partner1' | 'partner2';
    username: string;
    name: string;
  };
}

// Authentication Middleware
function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ error: 'Invalid or expired token' });
      return;
    }
    req.user = decoded;
    next();
  });
}

// =================== API ENDPOINTS ===================

// 1. Auth Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  const db = readDb();
  let partnerId: 'partner1' | 'partner2' | null = null;
  let storedHash = '';
  let name = '';

  const normalizedUsername = username.trim().toLowerCase();

  if (normalizedUsername === db.settings.user1.username.toLowerCase()) {
    partnerId = 'partner1';
    storedHash = db.passwords.partner1;
    name = db.settings.user1.name;
  } else if (normalizedUsername === db.settings.user2.username.toLowerCase()) {
    partnerId = 'partner2';
    storedHash = db.passwords.partner2;
    name = db.settings.user2.name;
  }

  const isValidPassword = partnerId && (
    bcrypt.compareSync(password, storedHash) ||
    bcrypt.compareSync(password.trim(), storedHash) ||
    bcrypt.compareSync(password.trim().toLowerCase(), storedHash)
  );

  if (!partnerId || !isValidPassword) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const tokenPayload = { id: partnerId, username, name };
  const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '30d' });

  res.json({
    token,
    user: {
      id: partnerId,
      username,
      name,
      avatar: partnerId === 'partner1' ? db.settings.user1.avatar : db.settings.user2.avatar
    }
  });
});

// 2. Auth Get Profile
app.get('/api/auth/me', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const db = readDb();
  const partnerId = req.user.id;
  const profile = partnerId === 'partner1' ? db.settings.user1 : db.settings.user2;

  res.json({
    id: partnerId,
    username: req.user.username,
    name: profile.name,
    avatar: profile.avatar
  });
});

// 3. Get Dashboard & Shared State
app.get('/api/shared-state', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  // Strip password hashes before sending
  const { passwords, ...safeData } = db;
  res.json(safeData);
});

// 4. Update Settings
app.post('/api/settings', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { anniversaryDate, user1Name, user1Avatar, user2Name, user2Avatar, user1Birthday, user2Birthday } = req.body;
  const db = readDb();

  if (anniversaryDate) {
    db.settings.anniversaryDate = anniversaryDate;
  }
  if (user1Birthday !== undefined) {
    db.settings.user1Birthday = user1Birthday;
  }
  if (user2Birthday !== undefined) {
    db.settings.user2Birthday = user2Birthday;
  }
  if (user1Name) {
    db.settings.user1.name = user1Name;
  }
  if (user1Avatar !== undefined) {
    db.settings.user1.avatar = user1Avatar;
  }
  if (user2Name) {
    db.settings.user2.name = user2Name;
  }
  if (user2Avatar !== undefined) {
    db.settings.user2.avatar = user2Avatar;
  }

  writeDb(db);
  res.json({ message: 'Settings updated successfully', settings: db.settings });
});

// 5. Complete Challenge
app.post('/api/challenges/:id/complete', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const challengeId = parseInt(req.params.id, 10);
  const db = readDb();
  const challengeIndex = db.challenges.findIndex((c: Challenge) => c.id === challengeId);

  if (challengeIndex === -1) {
    res.status(404).json({ error: 'Challenge not found' });
    return;
  }

  // Get current user's actual display name
  const dbUser = req.user.id === 'partner1' ? db.settings.user1 : db.settings.user2;

  db.challenges[challengeIndex].completed = true;
  db.challenges[challengeIndex].completedBy = dbUser.name;
  db.challenges[challengeIndex].completedAt = new Date().toISOString();

  // Create an automatic memory/activity log or just return success
  writeDb(db);
  res.json({ message: 'Challenge completed successfully', challenge: db.challenges[challengeIndex] });
});

// Reset Challenge (Mark as incomplete)
app.post('/api/challenges/:id/reset', authenticateToken, (req: AuthRequest, res: Response) => {
  const challengeId = parseInt(req.params.id, 10);
  const db = readDb();
  const challengeIndex = db.challenges.findIndex((c: Challenge) => c.id === challengeId);

  if (challengeIndex === -1) {
    res.status(404).json({ error: 'Challenge not found' });
    return;
  }

  db.challenges[challengeIndex].completed = false;
  db.challenges[challengeIndex].completedBy = null;
  db.challenges[challengeIndex].completedAt = null;

  writeDb(db);
  res.json({ message: 'Challenge reset successfully', challenge: db.challenges[challengeIndex] });
});

// Add New Challenge
app.post('/api/challenges', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { text, description } = req.body;
  if (!text) {
    res.status(400).json({ error: 'Challenge title or text is required' });
    return;
  }

  const db = readDb();
  const nextId = db.challenges.length > 0
    ? Math.max(...db.challenges.map((c: Challenge) => c.id)) + 1
    : 1;

  const newChallenge: Challenge = {
    id: nextId,
    text,
    description: description || '',
    completed: false,
    completedBy: null,
    completedAt: null
  };

  db.challenges.push(newChallenge);
  writeDb(db);
  res.status(201).json({ message: 'Challenge added successfully', challenge: newChallenge });
});

// 6. Wishes Endpoints
app.get('/api/wishes', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  res.json(db.wishList || []);
});

app.post('/api/wishes', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { title, description, status } = req.body;
  if (!title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  const db = readDb();
  const dbUser = req.user.id === 'partner1' ? db.settings.user1 : db.settings.user2;

  const newWish: Wish = {
    id: 'wish-' + Date.now(),
    title,
    description: description || '',
    status: status || 'Wish',
    createdBy: dbUser.name,
    createdAt: new Date().toISOString()
  };

  db.wishList = db.wishList || [];
  db.wishList.push(newWish);
  writeDb(db);

  res.status(201).json(newWish);
});

app.put('/api/wishes/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { title, description, status } = req.body;
  const db = readDb();
  const wishIndex = db.wishList.findIndex((w: Wish) => w.id === req.params.id);

  if (wishIndex === -1) {
    res.status(404).json({ error: 'Wish not found' });
    return;
  }

  if (title !== undefined) db.wishList[wishIndex].title = title;
  if (description !== undefined) db.wishList[wishIndex].description = description;
  if (status !== undefined) db.wishList[wishIndex].status = status;

  writeDb(db);
  res.json(db.wishList[wishIndex]);
});

app.delete('/api/wishes/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  const wishIndex = db.wishList.findIndex((w: Wish) => w.id === req.params.id);

  if (wishIndex === -1) {
    res.status(404).json({ error: 'Wish not found' });
    return;
  }

  const deleted = db.wishList.splice(wishIndex, 1);
  writeDb(db);
  res.json({ message: 'Wish deleted', deleted: deleted[0] });
});

// 7. Bucket List Endpoints
app.get('/api/bucket-list', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  res.json(db.bucketList || []);
});

app.post('/api/bucket-list', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { title, description, category, completed } = req.body;
  if (!title || !category) {
    res.status(400).json({ error: 'Title and category are required' });
    return;
  }

  const db = readDb();
  const dbUser = req.user.id === 'partner1' ? db.settings.user1 : db.settings.user2;

  const newItem: BucketItem = {
    id: 'bucket-' + Date.now(),
    title,
    description: description || '',
    category,
    completed: !!completed,
    createdBy: dbUser.name,
    createdAt: new Date().toISOString()
  };

  db.bucketList = db.bucketList || [];
  db.bucketList.push(newItem);
  writeDb(db);

  res.status(201).json(newItem);
});

app.put('/api/bucket-list/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { title, description, category, completed } = req.body;
  const db = readDb();
  const itemIndex = db.bucketList.findIndex((b: BucketItem) => b.id === req.params.id);

  if (itemIndex === -1) {
    res.status(404).json({ error: 'Bucket item not found' });
    return;
  }

  if (title !== undefined) db.bucketList[itemIndex].title = title;
  if (description !== undefined) db.bucketList[itemIndex].description = description;
  if (category !== undefined) db.bucketList[itemIndex].category = category;
  if (completed !== undefined) db.bucketList[itemIndex].completed = completed;

  writeDb(db);
  res.json(db.bucketList[itemIndex]);
});

app.delete('/api/bucket-list/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  const itemIndex = db.bucketList.findIndex((b: BucketItem) => b.id === req.params.id);

  if (itemIndex === -1) {
    res.status(404).json({ error: 'Bucket item not found' });
    return;
  }

  const deleted = db.bucketList.splice(itemIndex, 1);
  writeDb(db);
  res.json({ message: 'Bucket item deleted', deleted: deleted[0] });
});

// 8. Memories Endpoints
app.get('/api/memories', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  res.json(db.memories || []);
});

app.post('/api/memories', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { photo, caption, date } = req.body;
  if (!photo || !caption || !date) {
    res.status(400).json({ error: 'Photo, caption and date are required' });
    return;
  }

  const db = readDb();
  const dbUser = req.user.id === 'partner1' ? db.settings.user1 : db.settings.user2;

  const newMemory: Memory = {
    id: 'mem-' + Date.now(),
    photo, // base64 string
    caption,
    date,
    createdBy: dbUser.name
  };

  db.memories = db.memories || [];
  db.memories.unshift(newMemory); // Newest memories first
  writeDb(db);

  res.status(201).json(newMemory);
});

app.delete('/api/memories/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  const memoryIndex = db.memories.findIndex((m: Memory) => m.id === req.params.id);

  if (memoryIndex === -1) {
    res.status(404).json({ error: 'Memory not found' });
    return;
  }

  const deleted = db.memories.splice(memoryIndex, 1);
  writeDb(db);
  res.json({ message: 'Memory deleted', deleted: deleted[0] });
});

// 9. Notes Endpoints
app.get('/api/notes', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  res.json(db.notes || []);
});

app.post('/api/notes', authenticateToken, (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { message } = req.body;
  if (!message) {
    res.status(400).json({ error: 'Message content is required' });
    return;
  }

  const db = readDb();
  const dbUser = req.user.id === 'partner1' ? db.settings.user1 : db.settings.user2;

  const newNote: Note = {
    id: 'note-' + Date.now(),
    message,
    sender: dbUser.name,
    createdAt: new Date().toISOString()
  };

  db.notes = db.notes || [];
  db.notes.unshift(newNote); // Newest notes first
  writeDb(db);

  res.status(201).json(newNote);
});

app.delete('/api/notes/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const db = readDb();
  const noteIndex = db.notes.findIndex((n: Note) => n.id === req.params.id);

  if (noteIndex === -1) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  const deleted = db.notes.splice(noteIndex, 1);
  writeDb(db);
  res.json({ message: 'Note deleted', deleted: deleted[0] });
});

// =====================================================

// Vite Integration & Static Asset serving
async function startServer() {
  // Connect to MongoDB if MONGODB_URI is provided
  await connectMongo();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
