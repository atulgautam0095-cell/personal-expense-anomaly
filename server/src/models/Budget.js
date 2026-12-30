import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, default: 'Overall' },
    amount: { type: Number, required: true, min: 0 },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    threshold: { type: Number, default: 80 },
  },
  { timestamps: true }
);

schema.index({ user: 1, year: -1, month: -1 });

export default mongoose.model('Budget', schema);
