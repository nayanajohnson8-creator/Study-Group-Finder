const express = require('express');
const router = express.Router();
const { Message, Group, User } = require('../db');
const auth = require('../middleware/auth');

// Get messages for a study group
router.get('/:groupId', auth, async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.userId.toString();

    // Verify group exists
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    const rawG = group.toObject ? group.toObject() : group;

    // Verify user is a member or the creator
    const isMember = rawG.members && rawG.members.map(m => m.toString()).includes(userId);
    const isCreator = rawG.creator && rawG.creator.toString() === userId;
    if (!isMember && !isCreator) {
      return res.status(403).json({ message: 'You must join this study group to view its chat.' });
    }

    // Get messages ordered by creation time
    const messages = await Message.find({ group: groupId });
    
    // Sort messages by createdAt (since MockModel find doesn't guarantee sorting, we do it explicitly)
    const sortedMessages = messages.map(m => m.toObject ? m.toObject() : m).sort((a, b) => {
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });

    res.json(sortedMessages);
  } catch (error) {
    console.error('Fetch messages error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Post a message in a study group
router.post('/:groupId', auth, async (req, res) => {
  try {
    const { groupId } = req.params;
    const { content } = req.body;
    const userId = req.userId.toString();

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Message content cannot be empty.' });
    }

    // Verify group exists
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    const rawG = group.toObject ? group.toObject() : group;

    // Verify user is a member
    const isMember = rawG.members && rawG.members.map(m => m.toString()).includes(userId);
    const isCreator = rawG.creator && rawG.creator.toString() === userId;
    if (!isMember && !isCreator) {
      return res.status(403).json({ message: 'You must join this study group to post a message.' });
    }

    // Get sender name
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'Sender user not found.' });
    }

    const newMessage = await Message.create({
      group: groupId,
      sender: req.userId,
      senderName: user.name,
      content: content.trim()
    });

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Post message error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

module.exports = router;
