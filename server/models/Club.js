import mongoose from 'mongoose';

// Campus clubs and societies. Admins pick one when they create an event.
const clubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true, trim: true },
    memberCount: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true },
    founded: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Club', clubSchema);
