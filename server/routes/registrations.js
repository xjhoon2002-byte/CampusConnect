import { Router } from 'express';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { requireAuth, requireStudent } from '../middleware/auth.js';
import {
  findActiveRegistration,
  isValidEventId,
  populatedEvent,
  publicEvent,
  registrationView,
} from '../lib/events.js';

const router = Router();

const allowedModes = (format) => {
  if (format === 'Online stream') return ['online'];
  if (format === 'Hybrid') return ['in-person', 'online'];
  return ['in-person'];
};

const renumberWaitlist = async (eventId) => {
  const waitlisted = await Registration.find({ event: eventId, status: 'waitlist' }).sort({
    registeredAt: 1,
    _id: 1,
  });

  await Promise.all(
    waitlisted.map((registration, index) => {
      if (registration.waitlistPosition === index + 1) return null;
      registration.waitlistPosition = index + 1;
      return registration.save();
    })
  );
};

// Business rule: when seats free up, the earliest waitlisted students are confirmed.
const promoteWaitlist = async (eventId) => {
  const event = await Event.findById(eventId);
  if (!event || event.status !== 'published') return;

  let seatsAvailable = event.capacity - event.seatsTaken;
  if (seatsAvailable <= 0) return;

  const waitlisted = await Registration.find({ event: event._id, status: 'waitlist' }).sort({
    registeredAt: 1,
    _id: 1,
  });

  let promoted = false;
  for (const registration of waitlisted) {
    if (registration.attendees > seatsAvailable) continue;
    registration.status = 'confirmed';
    registration.waitlistPosition = null;
    await registration.save();
    event.seatsTaken += registration.attendees;
    seatsAvailable -= registration.attendees;
    promoted = true;
  }

  if (promoted) await event.save();
  await renumberWaitlist(event._id);
};

router.use(requireAuth, requireStudent);

// POST /api/registrations
router.post('/', async (req, res) => {
  const { eventId, mode = 'in-person', friends = 0 } = req.body ?? {};

  if (!isValidEventId(eventId)) return res.status(400).json({ message: 'Invalid event id' });

  const event = await populatedEvent(Event.findOne({ _id: eventId, status: 'published' }));
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (new Date(event.date) <= new Date()) {
    return res.status(409).json({ message: 'This event has already started' });
  }

  if (!allowedModes(event.format).includes(mode)) {
    return res.status(400).json({ message: 'Choose a valid way to attend this event' });
  }

  const friendCount = Number(friends);
  if (!Number.isInteger(friendCount) || friendCount < 0 || friendCount > 2) {
    return res.status(400).json({ message: 'You can bring up to two friends' });
  }

  const existing = await findActiveRegistration(req.user._id, event._id);
  if (existing) {
    return res.status(409).json({ message: 'You are already registered for this event' });
  }

  const seatsNeeded = friendCount + 1;

  // Atomic check-and-reserve so two students cannot take the same last seat.
  const reserved = await Event.findOneAndUpdate(
    {
      _id: event._id,
      status: 'published',
      $expr: { $lte: [{ $add: ['$seatsTaken', seatsNeeded] }, '$capacity'] },
    },
    { $inc: { seatsTaken: seatsNeeded } },
    { new: true }
  );

  const confirmed = Boolean(reserved);

  let waitlistPosition = null;
  if (!confirmed) {
    const waiting = await Registration.countDocuments({ event: event._id, status: 'waitlist' });
    waitlistPosition = waiting + 1;
  }

  const registration = await Registration.create({
    student: req.user._id,
    event: event._id,
    status: confirmed ? 'confirmed' : 'waitlist',
    attendees: seatsNeeded,
    mode,
    waitlistPosition,
  });

  const fresh = confirmed ? reserved : await Event.findById(event._id);

  return res.status(201).json({
    message: confirmed
      ? 'You are registered for this event'
      : `Event is full. You are number ${waitlistPosition} on the waitlist`,
    registration: registrationView(registration),
    event: publicEvent(fresh),
    confirmed,
  });
});

// GET /api/registrations/mine
router.get('/mine', async (req, res) => {
  const [registrations, attended] = await Promise.all([
    Registration.find({
      student: req.user._id,
      status: { $in: ['confirmed', 'waitlist'] },
    }).populate({ path: 'event', populate: { path: 'hostClub', select: 'name' } }),
    Registration.find({ student: req.user._id, attended: true }).populate('event', 'durationHours'),
  ]);

  const now = new Date();
  const upcoming = registrations
    .filter((item) => item.event && new Date(item.event.date) > now)
    .sort((a, b) => new Date(a.event.date) - new Date(b.event.date));

  const hours = attended.reduce(
    (total, item) => total + (item.event?.durationHours ?? 0),
    0
  );

  return res.json({
    registrations: upcoming.map((registration) => ({
      ...registrationView(registration),
      event: publicEvent(registration.event),
    })),
    stats: {
      upcomingCount: upcoming.length,
      attendedCount: attended.length,
      hours: Math.round(hours * 10) / 10,
    },
  });
});

// PATCH /api/registrations/:id/cancel
router.patch('/:id/cancel', async (req, res) => {
  if (!isValidEventId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid registration id' });
  }

  const registration = await Registration.findOne({
    _id: req.params.id,
    student: req.user._id,
  });
  if (!registration) return res.status(404).json({ message: 'Registration not found' });
  if (!['confirmed', 'waitlist'].includes(registration.status)) {
    return res.status(409).json({ message: 'This registration is already cancelled' });
  }

  const wasConfirmed = registration.status === 'confirmed';
  registration.status = 'cancelled';
  registration.cancelledAt = new Date();
  registration.waitlistPosition = null;
  await registration.save();

  if (wasConfirmed) {
    const event = await Event.findById(registration.event);
    if (event) {
      event.seatsTaken = Math.max(0, event.seatsTaken - registration.attendees);
      await event.save();
      await promoteWaitlist(event._id);
    }
  } else {
    await renumberWaitlist(registration.event);
  }

  return res.json({ message: 'Registration cancelled' });
});

export default router;
