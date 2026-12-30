import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    description: String,
    paymentMethod: { type: String, default: 'UPI' },
    isAnomaly: { type: Boolean, default: false },
    anomalyScore: { type: Number, default: 0 },
    anomalyExplanation: String,
    anomalyReason: String,
    anomalyFactors: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound indexes for user-isolated queries and performance
schema.index({ user: 1, date: -1 });
schema.index({ user: 1, category: 1 });
schema.index({ user: 1, isAnomaly: 1 });

export default mongoose.model('Expense', schema);
