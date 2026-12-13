import mongoose from 'mongoose';

const ProgressSchema = new mongoose.Schema(
  {
    learnerId: { type: String, required: true, unique: true, trim: true, maxlength: 64 },
    done: { type: Map, of: [String], default: {} },
    bookmarks: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Progress', ProgressSchema);
