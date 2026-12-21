import mongoose from 'mongoose';

export const EVENT_CATEGORIES = [
  'Workshop',
  'Cultural',
  'Career',
  'Tech Talk',
  'Hackathon',
  'Sports',
  'Volunteering',
  'Club',
];

export const EVENT_FORMATS = ['In person', 'Online stream', 'Hybrid'];

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, default: '' },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    hostClub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
    venue: { type: String, required: true, trim: true, maxlength: 120 },

    // Used by the location-based distance and pin shown in the app.
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },

    date: { type: Date, required: true },
    durationHours: { type: Number, min: 0.5, max: 12, default: 2 },
    price: { type: Number, min: 0, max: 1000, default: 0 },
    isFree: { type: Boolean, default: true },
    requireStudentId: { type: Boolean, default: false },
    capacity: { type: Number, min: 1, max: 500, required: true },
    seatsTaken: {
      type: Number,
      min: 0,
      default: 0,
      validate: {
        validator(value) {
          return value <= this.capacity;
        },
        message: 'Seats taken cannot be more than capacity',
      },
    },
    status: {
      type: String,
      enum: ['published', 'cancelled'],
      default: 'published',
    },
    format: { type: String, enum: EVENT_FORMATS, default: 'In person' },
  },
  { timestamps: true }
);

eventSchema.index({ date: 1 });
eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ status: 1, date: 1 });

export default mongoose.model('Event', eventSchema);
