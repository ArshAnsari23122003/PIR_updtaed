import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    product: { type: String, default: 'Custom Printing' },
    quantity: { type: String, default: '' },
    message: { type: String, default: '' },
    fileName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['NEW', 'REVIEWED', 'QUOTED', 'CLOSED'],
      default: 'NEW',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Quote', quoteSchema);
