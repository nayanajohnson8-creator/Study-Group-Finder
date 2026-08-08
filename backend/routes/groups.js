const express = require('express');
const router = express.Router();
const { Group, User } = require('../db');
const auth = require('../middleware/auth');

// Get all study groups (supports search & meetingType filter)
router.get('/', async (req, res) => {
  try {
    const { search, meetingType } = req.query;
    const query = {};

    if (meetingType && meetingType !== 'All') {
      query.meetingType = meetingType;
    }

    if (search) {
      // Handles both Mongoose regex and MockModel regex
      query.subject = { $regex: search, $options: 'i' };
    }

    let groups = await Group.find(query);

    // If search didn't match subject, try matching topic in JSON mode manually, or compile list
    if (search && !groups.length) {
      const topicQuery = { topic: { $regex: search, $options: 'i' } };
      groups = await Group.find(topicQuery);
    }

    // Populate creators and member counts manually for compatibility
    const populatedGroups = [];
    for (let g of groups) {
      const rawG = g.toObject ? g.toObject() : g;
      const creatorUser = await User.findById(rawG.creator);
      
      populatedGroups.push({
        ...rawG,
        creator: creatorUser ? { id: creatorUser._id, name: creatorUser.name } : null,
        memberCount: rawG.members ? rawG.members.length : 0
      });
    }

    res.json(populatedGroups);
  } catch (error) {
    console.error('Fetch groups error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Get user's groups (joined or created)
router.get('/my', auth, async (req, res) => {
  try {
    const userId = req.userId.toString();
    const allGroups = await Group.find();
    
    const userGroups = [];
    for (let g of allGroups) {
      const rawG = g.toObject ? g.toObject() : g;
      const isCreator = rawG.creator && rawG.creator.toString() === userId;
      const isMember = rawG.members && rawG.members.map(m => m.toString()).includes(userId);

      if (isCreator || isMember) {
        const creatorUser = await User.findById(rawG.creator);
        userGroups.push({
          ...rawG,
          creator: creatorUser ? { id: creatorUser._id, name: creatorUser.name } : null,
          memberCount: rawG.members ? rawG.members.length : 0
        });
      }
    }

    res.json(userGroups);
  } catch (error) {
    console.error('Fetch my groups error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Get study group details by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    const rawG = group.toObject ? group.toObject() : group;
    
    // Populate creator details
    const creatorUser = await User.findById(rawG.creator);
    const creator = creatorUser ? { id: creatorUser._id, name: creatorUser.name, email: creatorUser.email } : null;

    // Populate member details
    const members = [];
    for (const memberId of rawG.members || []) {
      const memberUser = await User.findById(memberId);
      if (memberUser) {
        members.push({
          id: memberUser._id,
          name: memberUser.name,
          email: memberUser.email,
          major: memberUser.major,
          bio: memberUser.bio,
          interests: memberUser.interests
        });
      }
    }

    res.json({
      ...rawG,
      creator,
      members
    });
  } catch (error) {
    console.error('Fetch group details error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Create study group
router.post('/', auth, async (req, res) => {
  try {
    const { subject, topic, description, maxMembers, meetingType, location, schedule } = req.body;

    if (!subject || !topic || !description) {
      return res.status(400).json({ message: 'Please enter all required fields.' });
    }

    const newGroup = await Group.create({
      subject,
      topic,
      description,
      creator: req.userId,
      members: [req.userId], // Creator is the first member
      maxMembers: maxMembers || 10,
      meetingType: meetingType || 'Online',
      location: location || '',
      schedule: schedule || ''
    });

    res.status(201).json(newGroup);
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Join study group
router.post('/:id/join', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    const rawG = group.toObject ? group.toObject() : group;
    const userId = req.userId.toString();
    const membersList = rawG.members.map(m => m.toString());

    if (membersList.includes(userId)) {
      return res.status(400).json({ message: 'You are already a member of this group.' });
    }

    if (membersList.length >= rawG.maxMembers) {
      return res.status(400).json({ message: 'This study group is full.' });
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      { $push: { members: req.userId } },
      { new: true }
    );

    res.json(updatedGroup);
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Leave study group
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    const rawG = group.toObject ? group.toObject() : group;
    const userId = req.userId.toString();
    const membersList = rawG.members.map(m => m.toString());

    if (!membersList.includes(userId)) {
      return res.status(400).json({ message: 'You are not a member of this group.' });
    }

    // A creator cannot leave their own group (they should delete it)
    if (rawG.creator.toString() === userId) {
      return res.status(400).json({ message: 'As the creator, you cannot leave the group. You can delete it instead.' });
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: req.userId } },
      { new: true }
    );

    res.json(updatedGroup);
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

// Delete study group
router.delete('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Study group not found.' });
    }

    const rawG = group.toObject ? group.toObject() : group;
    if (rawG.creator.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only the creator can delete this study group.' });
    }

    await Group.findByIdAndDelete(req.params.id);
    res.json({ message: 'Study group successfully deleted.' });
  } catch (error) {
    console.error('Delete group error:', error);
    res.status(500).json({ message: 'Internal Server Error.' });
  }
});

module.exports = router;
