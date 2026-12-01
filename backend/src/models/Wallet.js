// backend/src/models/Wallet.js
import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balanceInPaise: { type: Number, required: true, default: 0, min: 0 },
    currency: { type: String, default: 'INR' },
    isFrozen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Wallet', walletSchema);