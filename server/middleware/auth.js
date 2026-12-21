import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const SECRET = process.env.JWT_SECRET || 'campusconnect-dev-secret';

export const createToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, SECRET, { expiresIn: '7d' });

const readToken = (req) => {
  const header = req.headers.authorization ?? '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

// Attaches the logged-in user when a valid token is sent, but stays optional.
export const optionalAuth = async (req, res, next) => {
  const token = readToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, SECRET);
    req.user = await User.findById(payload.id);
  } catch {
    // An expired or invalid token simply means "not logged in" here.
  }
  return next();
};

export const requireAuth = async (req, res, next) => {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: 'Please log in to continue' });

  try {
    const payload = jwt.verify(token, SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Please log in to continue' });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Only an administrator can do that' });
  }
  return next();
};

export const requireStudent = (req, res, next) => {
  if (req.user?.role !== 'student') {
    return res.status(403).json({ message: 'Only a student account can do that' });
  }
  return next();
};
