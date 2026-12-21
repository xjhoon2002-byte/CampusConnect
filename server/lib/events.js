import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

export const startOfToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

// Adds the values the event cards need without exposing database-only fields.
export const publicEvent = (event) => {
  const seatsTaken = event.seatsTaken ?? 0;
  const seatsLeft = Math.max(0, event.capacity - seatsTaken);
  const host = event.hostClub;

  return {
    id: event._id,
    title: event.title,
    description: event.description,
    category: event.category,
    hostClub: host && typeof host === 'object' ? host.name : '',
    hostClubId: host && typeof host === 'object' ? host._id : host,
    venue: event.venue,
    location: event.location,
    date: event.date,
    durationHours: event.durationHours,
    price: event.price,
    isFree: event.isFree,
    requireStudentId: event.requireStudentId,
    capacity: event.capacity,
    seatsTaken,
    seatsLeft,
    isFull: seatsLeft === 0,
    format: event.format,
    status: event.status,
  };
};

export const registrationView = (registration) => ({
  id: registration._id,
  status: registration.status,
  attendees: registration.attendees,
  mode: registration.mode,
  attended: registration.attended,
  waitlistPosition: registration.waitlistPosition,
  registeredAt: registration.registeredAt,
});

export const findActiveRegistration = async (userId, eventId) =>
  Registration.findOne({
    student: userId,
    event: eventId,
    status: { $in: ['confirmed', 'waitlist'] },
  });

export const populatedEvent = (query) => query.populate('hostClub', 'name');

export const isValidEventId = (id) => mongoose.isValidObjectId(id);
