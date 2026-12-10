import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productSlug: { type: String, required: true },
  productNumber: { type: String, default: '' },
  title: { type: String, required: true },
  specs: {
    size: String,
    gsm: Number,
    lamination: String,
    shapeCut: Boolean,
  },
  quantity: { type: Number, required: true, min: 1 },
  unitPriceInPaise: { type: Number, required: true },
  subtotalInPaise: { type: Number, required: true },
  artworkUrl: { type: String },
  artworkPublicId: { type: String },
  artworkFileName: { type: String },
  artworkMode: { type: String, enum: ['UPLOAD', 'STUDIO_APPROVED', 'HIRE_DESIGNER'], default: 'UPLOAD' },
  designerNotes: { type: String, default: '' },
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
      enum: ['WALLET', 'BHIM_UPI', 'CARD', 'NETBANKING', 'ICICI_GATEWAY', 'HYBRID', 'COD'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    paymentReference: { type: String },
    upiIntentUri: { type: String },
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
    emailConfirmationSentAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);