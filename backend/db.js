const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const useMongoDB = !!process.env.MONGODB_URI;

// --- MOCK DATABASE (JSON Fallback) ---
const dbPath = path.join(__dirname, 'data', 'db.json');

// Ensure data directory and file exist
if (!useMongoDB) {
  if (!fs.existsSync(path.dirname(dbPath))) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({ users: [], groups: [], messages: [] }, null, 2));
  }
}

function readJSON() {
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

function writeJSON(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

class MockModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  async find(query = {}) {
    const data = readJSON();
    let items = data[this.collectionName] || [];

    return items.filter(item => {
      for (const key in query) {
        const queryVal = query[key];
        if (queryVal === undefined) continue;

        // RegEx search support (like search term filter)
        if (queryVal && typeof queryVal === 'object' && queryVal.$regex) {
          const regex = new RegExp(queryVal.$regex, queryVal.$options || '');
          if (!regex.test(item[key] || '')) return false;
        } 
        // Array matching support
        else if (Array.isArray(item[key])) {
          if (queryVal && typeof queryVal === 'object' && queryVal.$in) {
            const inArray = queryVal.$in;
            if (!item[key].some(val => inArray.includes(val))) return false;
          } else {
            if (!item[key].includes(queryVal)) return false;
          }
        } 
        // Exact match support
        else {
          if (item[key] !== queryVal) return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = await this.find(query);
    return items[0] || null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(doc) {
    const data = readJSON();
    const defaults = this.collectionName === 'users' ? { role: 'student', status: 'active' } : {};
    const newDoc = {
      _id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...defaults,
      ...doc
    };
    data[this.collectionName].push(newDoc);
    writeJSON(data);
    return newDoc;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const data = readJSON();
    const index = data[this.collectionName].findIndex(item => item._id === id);
    if (index === -1) return null;

    const item = data[this.collectionName][index];

    // Handle mongoose update operators if any ($push, $pull)
    if (update.$push) {
      for (const key in update.$push) {
        if (!Array.isArray(item[key])) item[key] = [];
        item[key].push(update.$push[key]);
      }
    }
    if (update.$pull) {
      for (const key in update.$pull) {
        if (Array.isArray(item[key])) {
          item[key] = item[key].filter(val => val !== update.$pull[key]);
        }
      }
    }

    // Normal updates
    for (const key in update) {
      if (key.startsWith('$')) continue;
      item[key] = update[key];
    }

    item.updatedAt = new Date().toISOString();
    data[this.collectionName][index] = item;
    writeJSON(data);
    return item;
  }

  async findByIdAndDelete(id) {
    const data = readJSON();
    const index = data[this.collectionName].findIndex(item => item._id === id);
    if (index === -1) return null;
    const removed = data[this.collectionName].splice(index, 1)[0];
    writeJSON(data);
    return removed;
  }
}

// --- MONGOOSE MODELS ---
let User, Group, Message;

if (useMongoDB) {
  console.log('Connecting to MongoDB Atlas...');
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Successfully connected to MongoDB.'))
    .catch(err => {
      console.error('MongoDB connection error:', err.message);
      console.log('Ensure MONGODB_URI is correct. Express server will shut down.');
      process.exit(1);
    });

  const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    major: { type: String, default: '' },
    gradYear: { type: String, default: '' },
    bio: { type: String, default: '' },
    interests: { type: [String], default: [] },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    status: { type: String, enum: ['active', 'suspended', 'banned'], default: 'active' },
  }, { timestamps: true });

  const GroupSchema = new mongoose.Schema({
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    description: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxMembers: { type: Number, default: 10 },
    meetingType: { type: String, enum: ['Online', 'In-Person', 'Hybrid'], default: 'Online' },
    location: { type: String, default: '' }, // Zoom link, classroom number, etc.
    schedule: { type: String, default: '' }, // e.g. "Mondays at 5 PM"
  }, { timestamps: true });

  const MessageSchema = new mongoose.Schema({
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    content: { type: String, required: true },
  }, { timestamps: true });

  User = mongoose.model('User', UserSchema);
  Group = mongoose.model('Group', GroupSchema);
  Message = mongoose.model('Message', MessageSchema);
} else {
  console.log('Running backend in LOCAL JSON FALLBACK MODE.');
  console.log(`Data stored in: ${dbPath}`);
  User = new MockModel('users');
  Group = new MockModel('groups');
  Message = new MockModel('messages');
}

module.exports = {
  User,
  Group,
  Message,
  isFallbackMode: !useMongoDB
};
