// Creates the institution's admin account: npm run seed:admin
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from './models/User.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect';
const { ADMIN_NAME = 'Campus Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in server/.env first.');
  process.exit(1);
}

await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
await User.init();

const email = ADMIN_EMAIL.trim().toLowerCase();
if (await User.exists({ email })) {
  console.log(`An account for ${email} already exists. Nothing changed.`);
} else {
  await User.create({
    uname: ADMIN_NAME,
    email,
    password: await bcrypt.hash(ADMIN_PASSWORD, 10),
    role: 'admin',
  });
  console.log(`Admin account created for ${email}.`);
}

await mongoose.disconnect();
