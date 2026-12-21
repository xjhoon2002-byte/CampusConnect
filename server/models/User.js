import mongoose from 'mongoose';

const isStudent = function () {
  return this.role === 'student';
};

const userSchema = new mongoose.Schema(
  {
    uname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },

    // Student-only fields. Admin accounts do not have these.
    studentId: { type: String, trim: true, unique: true, sparse: true, required: isStudent },
    dob: { type: Date, required: isStudent },
    department: { type: String, trim: true, required: isStudent },
    year: { type: Number, min: 1, max: 4, required: isStudent },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
