import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Only these fields are ever sent to the browser, so the password hash stays on the server.
const publicUser = (user) => ({
  id: user._id,
  uname: user.uname,
  email: user.email,
  role: user.role,
  studentId: user.studentId,
  major: user.major,
  year: user.year,
});

const validateRegistration = ({ uname, studentId, email, password, dob, major, year }) => {
  if (!text(uname)) return 'Full name is required';
  if (!text(studentId)) return 'Student ID is required';
  if (!EMAIL_PATTERN.test(text(email))) return 'Enter a valid email';
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (Buffer.byteLength(password) > 72) return 'Password must be 72 characters or fewer';

  const birthDate = new Date(text(dob));
  if (Number.isNaN(birthDate.getTime()) || birthDate >= new Date()) {
    return 'Enter a valid date of birth';
  }
  if (!text(major)) return 'Major is required';
  if (![1, 2, 3, 4].includes(Number(year))) return 'Select your year of study';
  return null;
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const body = req.body ?? {};
  const problem = validateRegistration(body);
  if (problem) return res.status(400).json({ message: problem });

  const email = text(body.email).toLowerCase();
  const studentId = text(body.studentId);

  try {
    const existing = await User.findOne({ $or: [{ email }, { studentId }] });
    if (existing) {
      const field = existing.email === email ? 'email' : 'student ID';
      return res.status(409).json({ message: `An account with this ${field} already exists` });
    }

    const user = await User.create({
      uname: text(body.uname),
      studentId,
      email,
      password: await bcrypt.hash(body.password, SALT_ROUNDS),
      dob: new Date(text(body.dob)),
      major: text(body.major),
      year: Number(body.year),
      role: 'student', // Admin accounts cannot be created from the public form.
    });

    return res.status(201).json({ message: 'Account created', user: publicUser(user) });
  } catch (error) {
    // Two identical registrations arriving together are caught by the unique index.
    if (error.code === 11000) {
      const field = error.keyPattern?.email ? 'email' : 'student ID';
      return res.status(409).json({ message: `An account with this ${field} already exists` });
    }
    throw error;
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password, role } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  if (!['student', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Select a valid role' });
  }

  const user = await User.findOne({ email: text(email).toLowerCase() });
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

  // One message for every failure, so the form never reveals which emails are registered.
  if (!user || !passwordMatches || user.role !== role) {
    return res.status(401).json({ message: 'Incorrect email, password, or role' });
  }

  return res.json({ message: 'Logged in', user: publicUser(user) });
});

export default router;
