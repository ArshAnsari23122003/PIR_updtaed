import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    if (user.email?.toLowerCase() === 'aa22mae0012@student.nitw.ac.in' && user.role !== 'admin') {
      user.role = 'admin';
      user.securityLevel = 3;
      user.designation = 'Founder & Super Admin';
      await user.save();
    }

    req.user = user;
    next();
  } catch (_err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

export const staffOrAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'team') {
    return res.status(403).json({ message: 'Admin or Team access required' });
  }
  next();
};