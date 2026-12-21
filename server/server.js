import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import adminEventRoutes from './routes/adminEvents.js';
import registrationRoutes from './routes/registrations.js';
import clubRoutes from './routes/clubs.js';
import User from './models/User.js';
import Event from './models/Event.js';
import Club from './models/Club.js';
import Registration from './models/Registration.js';

const PORT = process.env.PORT || 5050;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect';

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin/events', adminEventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/clubs', clubRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must be valid JSON' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong on the server. Try again.' });
});

try {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB at ${MONGO_URI}`);
  // Makes sure the unique and lookup indexes are in place.
  await Promise.all([User.init(), Event.init(), Club.init(), Registration.init()]);
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
} catch (error) {
  console.error(`Could not connect to MongoDB at ${MONGO_URI}`);
  console.error('Check that:');
  console.error('  1. MongoDB is running on the MongoDB PC');
  console.error('  2. The IP in MONGO_URI (server/.env) is that PC\'s current IPv4 address');
  console.error('  3. Both PCs are on the same network');
  console.error('  4. On the MongoDB PC, mongod.cfg has bindIp: 0.0.0.0 and the firewall allows port 27017');
  console.error(error.message);
  process.exit(1);
}
