import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productSlug: { type: String, required: true }, // e.g., '12x18-sheet', 'rigid-box', 'uv-dtf-sticker'
  title: { type: String, required: true },
  specs: {
    size: String,         // e.g., '12x18 inch'
    gsm: Number,          // e.g., 300, 350
    lamination: String,   // 'Matte', 'Gloss', 'Velvet', 'None'
    shapeCut: Boolean,
  },
  quantity: { type: Number, required: true, min: 1 },
  unitPriceInPaise: { type: Number, required: true },
  subtotalInPaise: { type: Number, required: true },
  artworkUrl: { type: String },       // Cloudinary URL for PDF/CDR/AI/ZIP
  artworkPublicId: { type: String },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    totalAmountInPaise: { type: Number, required: true },
    walletPaidInPaise: { type: Number, default: 0 },
    gatewayPaidInPaise: { type: Number, default: 0 },
    paymentMethod: {
      type: String,
      enum: ['WALLET', 'ICICI_GATEWAY', 'HYBRID'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    merchantTxnNo: { type: String, unique: true, sparse: true },
    iciciTxnId: { type: String },
    productionStatus: {
      type: String,
      enum: ['ARTWORK_REVIEW', 'PRINTING', 'CUTTING_FINISHING', 'DISPATCHED', 'DELIVERED'],
      default: 'ARTWORK_REVIEW',
    },
    shippingAddress: {
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);