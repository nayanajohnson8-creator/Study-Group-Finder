const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../db');
const auth = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'study-groups-super-secret-key-12345';

// Register User
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, major, gradYear, bio, interests } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter all required fields.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with that email already exists.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      major: major || '',
      gradYear: gradYear || '',
      bio: bio || '',
      interests: interests || []
    });

    // Create token
    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        major: newUser.major,
        gradYear: newUser.gradYear,
        bio: newUser.bio,
        interests: newUser.interests,
        role: newUser.role || 'student',
        status: newUser.status || 'active'
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter all required fields.' });
    }

    // Find User
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    // Check account status
    const userStatus = user.status || 'active';
    if (userStatus === 'banned') {
      return res.status(403).json({ message: 'Your account has been banned by a moderator.' });
    }
    if (userStatus === 'suspended') {
      return res.status(403).json({ message: 'Your account is currently suspended. Please contact support.' });
    }

    // Compare Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    // Create token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        major: user.major,
        gradYear: user.gradYear,
        bio: user.bio,
        interests: user.interests,
        role: user.role || 'student',
        status: userStatus
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Get Current User Profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const userStatus = user.status || 'active';
    if (userStatus === 'banned' || userStatus === 'suspended') {
      return res.status(403).json({ message: `Account is ${userStatus}.` });
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      major: user.major,
      gradYear: user.gradYear,
      bio: user.bio,
      interests: user.interests,
      role: user.role || 'student',
      status: userStatus
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, major, gradYear, bio, interests } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (major !== undefined) updateData.major = major;
    if (gradYear !== undefined) updateData.gradYear = gradYear;
    if (bio !== undefined) updateData.bio = bio;
    if (interests !== undefined) updateData.interests = interests;

    const updatedUser = await User.findByIdAndUpdate(req.userId, updateData, { new: true });
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      major: updatedUser.major,
      gradYear: updatedUser.gradYear,
      bio: updatedUser.bio,
      interests: updatedUser.interests,
      role: updatedUser.role || 'student',
      status: updatedUser.status || 'active'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

module.exports = router;
