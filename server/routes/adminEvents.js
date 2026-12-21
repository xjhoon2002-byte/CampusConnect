import { Router } from 'express';
import Event, { EVENT_CATEGORIES, EVENT_FORMATS } from '../models/Event.js';
import Club from '../models/Club.js';
import Registration from '../models/Registration.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { isValidEventId, populatedEvent, publicEvent, startOfToday } from '../lib/events.js';
import { isOnCampus } from '../lib/campus.js';

const router = Router();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const text = (value) => (typeof value === 'string' ? value.trim() : '');
const number = (value) => (typeof value === 'number' ? value : Number(value));

router.use(requireAuth, requireAdmin);

const validateEvent = async (body, existing = null) => {
  const title = text(body.title);
  if (title.length < 3) return 'Event title must be at least 3 characters';
  if (title.length > 120) return 'Event title must be 120 characters or fewer';

  if (!EVENT_CATEGORIES.includes(body.category)) return 'Select a valid category';

  if (!isValidEventId(body.hostClub)) return 'Select the club hosting the event';
  const club = await Club.findOne({ _id: body.hostClub, isActive: true });
  if (!club) return 'Select a valid, active club';

  const venue = text(body.venue);
  if (venue.length < 2) return 'Venue is required';
  if (venue.length > 120) return 'Venue must be 120 characters or fewer';

  const date = new Date(text(body.date));
  if (!text(body.date) || Number.isNaN(date.getTime())) return 'Enter a valid date and start time';
  if (date <= new Date()) return 'The event must start in the future';

  const description = text(body.description);
  if (description.length < 10) return 'Description must be at least 10 characters';
  if (description.length > 1000) return 'Description must be 1000 characters or fewer';

  const capacity = number(body.capacity);
  if (!Number.isInteger(capacity) || capacity < 1) return 'Capacity must be a whole number of at least 1';
  if (capacity > 500) return 'Capacity cannot be more than 500';
  if (existing && capacity < existing.seatsTaken) {
    return `Capacity cannot be lower than the ${existing.seatsTaken} seats already taken`;
  }

  const isFree = body.isFree === true;
  const price = isFree ? 0 : number(body.price);
  if (!Number.isFinite(price) || price < 0) return 'Ticket price cannot be negative';
  if (price > 1000) return 'Ticket price cannot be more than 1000 OMR';
  if (!isFree && price <= 0) return 'Enter a ticket price or mark the event as free';

  const durationHours = number(body.durationHours ?? 2);
  if (!Number.isFinite(durationHours) || durationHours < 0.5 || durationHours > 12) {
    return 'Duration must be between 0.5 and 12 hours';
  }

  if (!EVENT_FORMATS.includes(body.format)) return 'Select a valid event format';

  const lat = number(body.location?.lat);
  const lng = number(body.location?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return 'Pin the venue on the map';
  }
  if (!isOnCampus({ lat, lng })) {
    return 'Pin the venue inside the UTAS Muscat campus (Al Khuwair)';
  }

  return {
    data: {
      title,
      description,
      category: body.category,
      hostClub: club._id,
      venue,
      location: { lat, lng },
      date,
      durationHours,
      price,
      isFree,
      requireStudentId: body.requireStudentId === true,
      capacity,
      format: body.format,
    },
  };
};

// GET /api/admin/events?search=
router.get('/', async (req, res) => {
  const { search } = req.query;
  const filter = { date: { $gte: startOfToday() } };

  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: pattern }, { venue: pattern }];
  }

  const events = await populatedEvent(Event.find(filter).sort({ date: 1 }));
  return res.json({ events: events.map(publicEvent) });
});

// GET /api/admin/events/:id
router.get('/:id', async (req, res) => {
  if (!isValidEventId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event id' });
  }

  const event = await populatedEvent(Event.findById(req.params.id));
  if (!event) return res.status(404).json({ message: 'Event not found' });

  return res.json({ event: publicEvent(event) });
});

// POST /api/admin/events
router.post('/', async (req, res) => {
  const result = await validateEvent(req.body ?? {});
  if (typeof result === 'string') return res.status(400).json({ message: result });

  const event = await Event.create({ ...result.data, seatsTaken: 0, status: 'published' });
  await event.populate('hostClub', 'name');
  return res.status(201).json({ message: 'Event published', event: publicEvent(event) });
});

// PUT /api/admin/events/:id
router.put('/:id', async (req, res) => {
  if (!isValidEventId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event id' });
  }

  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.status === 'cancelled') {
    return res.status(409).json({ message: 'A cancelled event cannot be edited' });
  }

  const result = await validateEvent(req.body ?? {}, event);
  if (typeof result === 'string') return res.status(400).json({ message: result });

  event.set(result.data);
  await event.save();
  await event.populate('hostClub', 'name');
  return res.json({ message: 'Event updated', event: publicEvent(event) });
});

// PATCH /api/admin/events/:id/cancel
router.patch('/:id/cancel', async (req, res) => {
  if (!isValidEventId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event id' });
  }

  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.status === 'cancelled') {
    return res.status(409).json({ message: 'This event is already cancelled' });
  }

  event.status = 'cancelled';
  await event.save();

  // Business rule: cancelling an event also cancels every active registration.
  await Registration.updateMany(
    { event: event._id, status: { $in: ['confirmed', 'waitlist'] } },
    { status: 'cancelled', cancelledAt: new Date(), waitlistPosition: null }
  );

  await event.populate('hostClub', 'name');
  return res.json({ message: 'Event cancelled', event: publicEvent(event) });
});

export default router;
