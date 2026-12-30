import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    source: { type: String, required: true },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

schema.index({ user: 1, date: -1 });

export default mongoose.model('Income', schema);
