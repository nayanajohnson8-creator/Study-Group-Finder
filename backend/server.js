const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

const { User, Group, Message, isFallbackMode } = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/admin', require('./routes/admin'));

// Simple Status Route
app.get('/api/status', (req, res) => {
  res.json({
    status: 'Online',
    mode: isFallbackMode ? 'JSON File Fallback' : 'MongoDB Atlas',
    time: new Date().toISOString()
  });
});

// Seed Data helper for local JSON mode
async function seedMockData() {
  try {
    const existingUsers = await User.find();
    const adminExists = existingUsers.some(u => u.email === 'admin@univ.edu');

    const hashedPw = await bcrypt.hash('password123', 10);

    // Always ensure default admin user exists
    if (!adminExists) {
      console.log('Seeding default admin user (admin@univ.edu)...');
      await User.create({
        name: 'Admin Moderator',
        email: 'admin@univ.edu',
        password: hashedPw,
        major: 'Administration',
        gradYear: 'Staff',
        bio: 'System Administrator and Moderator for StudySync platform.',
        interests: ['Moderation', 'System Admin', 'Community Management'],
        role: 'admin',
        status: 'active'
      });
    }

    if (existingUsers.length > 0) return; // DB already has initial user data

    console.log('Seeding initial mock data for fallback mode...');

    // Create seed users
    const alice = await User.create({
      name: 'Alice Cooper',
      email: 'alice@univ.edu',
      password: hashedPw,
      major: 'Computer Science',
      gradYear: '2027',
      bio: 'Loves coding in JavaScript & React. Looking for study partners to tackle algorithms.',
      interests: ['Coding', 'Algorithms', 'Web Dev'],
      role: 'student',
      status: 'active'
    });

    const bob = await User.create({
      name: 'Bob Ross',
      email: 'bob@univ.edu',
      password: hashedPw,
      major: 'Mathematics',
      gradYear: '2026',
      bio: 'Fascinated by pure mathematics, statistics, and machine learning.',
      interests: ['Calculus', 'Statistics', 'AI']
    });

    const charlie = await User.create({
      name: 'Charlie Brown',
      email: 'charlie@univ.edu',
      password: hashedPw,
      major: 'Chemistry',
      gradYear: '2028',
      bio: 'Pre-med student striving to survive Organic Chem. Let\'s practice functional groups together.',
      interests: ['Organic Chemistry', 'Biology', 'Medicine']
    });

    // Create seed study groups
    const g1 = await Group.create({
      subject: 'Computer Science',
      topic: 'CS 101 - Intro to JavaScript & DOM',
      description: 'Reviewing closures, event listeners, and ES6 features. Anyone welcome, beginner friendly!',
      creator: alice._id,
      members: [alice._id, bob._id],
      maxMembers: 5,
      meetingType: 'Online',
      location: 'Zoom link: https://zoom.us/j/study-js-101',
      schedule: 'Wednesdays at 4:00 PM'
    });

    const g2 = await Group.create({
      subject: 'Mathematics',
      topic: 'MATH 202 - Calculus III (Vectors & Integrals)',
      description: 'Working through double integrals and green\'s theorem questions from homework assignment 4.',
      creator: bob._id,
      members: [bob._id, alice._id],
      maxMembers: 8,
      meetingType: 'In-Person',
      location: 'Science Library Study Room 3B',
      schedule: 'Thursdays at 6:30 PM'
    });

    const g3 = await Group.create({
      subject: 'Chemistry',
      topic: 'CHEM 301 - Organic Chemistry Mechanisms',
      description: 'Memorizing electrophilic addition mechanisms and preparing for mid-term exams. Flashcards provided!',
      creator: charlie._id,
      members: [charlie._id],
      maxMembers: 6,
      meetingType: 'Hybrid',
      location: 'Chemistry Building Room 102 / Teams Link',
      schedule: 'Mondays at 2:00 PM'
    });

    // Create initial messages
    await Message.create({
      group: g1._id,
      sender: alice._id,
      senderName: 'Alice Cooper',
      content: 'Hey Bob! Thanks for joining. Let\'s review scope chain this week.'
    });

    await Message.create({
      group: g1._id,
      sender: bob._id,
      senderName: 'Bob Ross',
      content: 'Sounds good! I struggle with closures, so that would be really helpful.'
    });

    console.log('Seed data successfully loaded.');
  } catch (error) {
    console.error('Seeding error:', error);
  }
}

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  if (isFallbackMode) {
    await seedMockData();
  }
});
