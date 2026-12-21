import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { createToken } from '../middleware/auth.js';

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_EMAIL_PATTERN = /@(utas\.edu\.om|gmail\.com)$/i;
const STUDENT_ID_PATTERN = /^[A-Za-z0-9]{6,10}$/;
const SALT_ROUNDS = 10;

export const DEPARTMENTS = [
  'Fashion Design',
  'IT',
  'Engineering',
  'Pharmacy',
  'Photography',
  'Business',
  'Applied Science',
];

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Only these fields are ever sent to the browser, so the password hash stays on the server.
const publicUser = (user) => ({
  id: user._id,
  uname: user.uname,
  email: user.email,
  role: user.role,
  studentId: user.studentId,
  department: user.department,
  year: user.year,
});

const ageOn = (birthDate, today = new Date()) => {
  let age = today.getFullYear() - birthDate.getFullYear();
  const month = today.getMonth() - birthDate.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) age -= 1;
  return age;
};

const validateRegistration = ({ uname, studentId, email, password, dob, department, year }) => {
  const name = text(uname);
  if (name.length < 3) return 'Full name must be at least 3 characters';
  if (name.length > 60) return 'Full name must be 60 characters or fewer';

  if (!STUDENT_ID_PATTERN.test(text(studentId))) {
    return 'Student ID must be 6 to 10 letters or numbers';
  }

  const cleanEmail = text(email).toLowerCase();
  if (!EMAIL_PATTERN.test(cleanEmail)) return 'Enter a valid email';
  if (!STUDENT_EMAIL_PATTERN.test(cleanEmail)) {
    return 'Use your UTAS (@utas.edu.om) or Gmail (@gmail.com) email';
  }

  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (Buffer.byteLength(password) > 72) return 'Password must be 72 characters or fewer';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number';
  }

  const birthDate = new Date(text(dob));
  if (!text(dob) || Number.isNaN(birthDate.getTime())) return 'Enter a valid date of birth';

  const age = ageOn(birthDate);
  if (age < 16) return 'Students must be at least 16 years old';
  if (age > 100) return 'Enter a valid date of birth';

  if (!DEPARTMENTS.includes(text(department))) return 'Select a valid department';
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
      department: text(body.department),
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

  // Keep the email/password failure generic so the form never reveals which emails are registered.
  if (!user || !passwordMatches) {
    return res.status(401).json({ message: 'Incorrect email or password' });
  }

  // Only reached with the correct password, so naming the account role is safe and helpful.
  if (user.role !== role) {
    return res.status(403).json({
      message: `This account is registered as ${user.role}. Select the ${user.role} role and try again.`,
    });
  }

  return res.json({
    message: 'Logged in',
    user: publicUser(user),
    token: createToken(user),
  });
});

export default router;
