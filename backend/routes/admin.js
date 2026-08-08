const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { User, Group, Message } = require('../db');
const adminAuth = require('../middleware/adminAuth');

// Apply admin authentication middleware to all routes in this file
router.use(adminAuth);

// GET /api/admin/stats - System Analytics & Overview
router.get('/stats', async (req, res) => {
  try {
    const users = await User.find();
    const groups = await Group.find();
    const messages = await Message.find();

    const totalUsers = users.length;
    let activeUsers = 0;
    let suspendedUsers = 0;
    let bannedUsers = 0;
    let adminUsers = 0;
    let studentUsers = 0;

    users.forEach(u => {
      const raw = u.toObject ? u.toObject() : u;
      const status = raw.status || 'active';
      const role = raw.role || 'student';

      if (status === 'active') activeUsers++;
      else if (status === 'suspended') suspendedUsers++;
      else if (status === 'banned') bannedUsers++;

      if (role === 'admin') adminUsers++;
      else studentUsers++;
    });

    res.json({
      totalUsers,
      activeUsers,
      suspendedUsers,
      bannedUsers,
      adminUsers,
      studentUsers,
      totalGroups: groups.length,
      totalMessages: messages.length,
      serverTime: new Date().toISOString()
    });
  } catch (error) {
    console.error('Fetch admin stats error:', error);
    res.status(500).json({ message: 'Error fetching system stats.' });
  }
});

// GET /api/admin/users - Get all accounts with search & filters
router.get('/users', async (req, res) => {
  try {
    const { search, role, status } = req.query;
    let users = await User.find();

    // Map and sanitize user fields
    let userList = users.map(u => {
      const raw = u.toObject ? u.toObject() : u;
      return {
        id: raw._id,
        _id: raw._id,
        name: raw.name,
        email: raw.email,
        major: raw.major || '',
        gradYear: raw.gradYear || '',
        bio: raw.bio || '',
        interests: raw.interests || [],
        role: raw.role || 'student',
        status: raw.status || 'active',
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt
      };
    });

    // Apply role filter
    if (role && role !== 'all') {
      userList = userList.filter(u => u.role === role);
    }

    // Apply status filter
    if (status && status !== 'all') {
      userList = userList.filter(u => u.status === status);
    }

    // Apply text search (name, email, major)
    if (search) {
      const query = search.toLowerCase();
      userList = userList.filter(u => 
        (u.name && u.name.toLowerCase().includes(query)) ||
        (u.email && u.email.toLowerCase().includes(query)) ||
        (u.major && u.major.toLowerCase().includes(query))
      );
    }

    res.json(userList);
  } catch (error) {
    console.error('Fetch admin users error:', error);
    res.status(500).json({ message: 'Error fetching users.' });
  }
});

// PUT /api/admin/users/:id/role - Change User Role (student / admin)
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified. Must be student or admin.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const raw = updatedUser.toObject ? updatedUser.toObject() : updatedUser;
    res.json({
      id: raw._id,
      name: raw.name,
      email: raw.email,
      role: raw.role,
      status: raw.status || 'active',
      message: `User role successfully updated to ${role}.`
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Error updating user role.' });
  }
});

// PUT /api/admin/users/:id/status - Change Account Status (active / suspended / banned)
router.put('/users/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended', 'banned'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status specified. Must be active, suspended, or banned.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const raw = updatedUser.toObject ? updatedUser.toObject() : updatedUser;
    res.json({
      id: raw._id,
      name: raw.name,
      email: raw.email,
      role: raw.role || 'student',
      status: raw.status,
      message: `Account status updated to ${status}.`
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Error updating account status.' });
  }
});

// PUT /api/admin/users/:id/reset-password - Moderator Password Reset
router.put('/users/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ message: 'Password must be at least 4 characters long.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { password: hashedPassword },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'User password successfully reset.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Error resetting user password.' });
  }
});

// DELETE /api/admin/users/:id - Delete Account & Clean up data
router.delete('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deleting their own account via admin route accidentally
    if (userId.toString() === req.userId.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account while logged in.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // 1. Delete user from users collection
    await User.findByIdAndDelete(userId);

    // 2. Remove user from members list of all groups
    const groups = await Group.find();
    for (const g of groups) {
      const rawG = g.toObject ? g.toObject() : g;
      if (rawG.members && rawG.members.map(m => m.toString()).includes(userId)) {
        await Group.findByIdAndUpdate(rawG._id, {
          $pull: { members: userId }
        });
      }
      // If user was creator, delete creator's group or reassign
      if (rawG.creator && rawG.creator.toString() === userId) {
        await Group.findByIdAndDelete(rawG._id);
      }
    }

    res.json({ message: 'User account and associated resources deleted successfully.' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Error deleting user account.' });
  }
});

// GET /api/admin/groups - Fetch all groups for moderation
router.get('/groups', async (req, res) => {
  try {
    const groups = await Group.find();
    const populatedGroups = [];

    for (let g of groups) {
      const rawG = g.toObject ? g.toObject() : g;
      const creatorUser = await User.findById(rawG.creator);

      populatedGroups.push({
        ...rawG,
        creator: creatorUser 
          ? { id: creatorUser._id, name: creatorUser.name, email: creatorUser.email }
          : { id: rawG.creator, name: 'Unknown / Deleted User', email: '' },
        memberCount: rawG.members ? rawG.members.length : 0
      });
    }

    res.json(populatedGroups);
  } catch (error) {
    console.error('Admin fetch groups error:', error);
    res.status(500).json({ message: 'Error fetching study groups.' });
  }
});

// DELETE /api/admin/groups/:id - Moderate/Delete any group
router.delete('/groups/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    await Group.findByIdAndDelete(req.params.id);
    res.json({ message: 'Study group successfully removed by moderator.' });
  } catch (error) {
    console.error('Admin delete group error:', error);
    res.status(500).json({ message: 'Error deleting study group.' });
  }
});

module.exports = router;
