import { Router } from 'express';
import Event, { EVENT_CATEGORIES } from '../models/Event.js';
import { optionalAuth } from '../middleware/auth.js';
import {
  findActiveRegistration,
  isValidEventId,
  populatedEvent,
  publicEvent,
  startOfToday,
} from '../lib/events.js';

const router = Router();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/events?search=&category=&date=&available=true
// Only published events that have not started are shown to students.
router.get('/', async (req, res) => {
  const { search, category, date, available } = req.query;
  const filter = { status: 'published', date: { $gte: startOfToday() } };

  if (category && category !== 'All categories') {
    if (!EVENT_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Select a valid category' });
    }
    filter.category = category;
  }

  if (date) {
    if (typeof date !== 'string' || !DATE_PATTERN.test(date)) {
      return res.status(400).json({ message: 'Enter a valid date' });
    }

    const start = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ message: 'Enter a valid date' });
    }

    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }

  // Business rule: an event is available only while seats are still left.
  if (available === 'true') {
    filter.$expr = { $lt: ['$seatsTaken', '$capacity'] };
  }

  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { venue: pattern },
      { category: pattern },
    ];
  }

  const events = await populatedEvent(Event.find(filter).sort({ date: 1 }));
  return res.json({ events: events.map(publicEvent) });
});

// GET /api/events/:id
router.get('/:id', optionalAuth, async (req, res) => {
  if (!isValidEventId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event id' });
  }

  const event = await populatedEvent(
    Event.findOne({ _id: req.params.id, status: 'published' })
  );
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const payload = publicEvent(event);

  if (req.user) {
    const registration = await findActiveRegistration(req.user._id, event._id);
    payload.myRegistration = registration
      ? {
          id: registration._id,
          status: registration.status,
          attendees: registration.attendees,
          mode: registration.mode,
          waitlistPosition: registration.waitlistPosition,
        }
      : null;
  }

  return res.json({ event: payload });
});

export default router;
