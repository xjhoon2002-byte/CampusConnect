import mongoose from 'mongoose';

export const REGISTRATION_STATUSES = ['confirmed', 'waitlist', 'cancelled'];
export const ATTENDANCE_MODES = ['in-person', 'online'];

// One document per student per event. Cancelled rows are kept for history.
const registrationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    status: { type: String, enum: REGISTRATION_STATUSES, default: 'confirmed' },
    attendees: {
      type: Number,
      min: 1,
      max: 3, // The student plus up to two friends.
      default: 1,
    },
    mode: { type: String, enum: ATTENDANCE_MODES, default: 'in-person' },
    attended: { type: Boolean, default: false },
    waitlistPosition: { type: Number, default: null },
    registeredAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

registrationSchema.index({ student: 1, event: 1 });
registrationSchema.index({ event: 1, status: 1 });

export default mongoose.model('Registration', registrationSchema);
