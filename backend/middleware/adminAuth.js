const jwt = require('jsonwebtoken');
const { User } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'study-groups-super-secret-key-12345';

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    const rawUser = user.toObject ? user.toObject() : user;

    if (rawUser.status === 'banned') {
      return res.status(403).json({ message: 'Your account has been banned.' });
    }

    if (rawUser.status === 'suspended') {
      return res.status(403).json({ message: 'Your account is currently suspended.' });
    }

    if (rawUser.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
    }

    req.user = rawUser;
    next();
  } catch (error) {
    console.error('Admin Auth Error:', error);
    res.status(401).json({ message: 'Invalid token or unauthorized access.' });
  }
};
