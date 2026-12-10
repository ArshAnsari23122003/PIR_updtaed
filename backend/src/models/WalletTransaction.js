import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema(
  {
    walletId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['CREDIT_TOPUP', 'DEBIT_ORDER', 'CREDIT_REFUND'],
      required: true,
    },
    paymentChannel: {
      type: String,
      enum: ['BHIM_UPI', 'CARD', 'NETBANKING', 'ICICI_GATEWAY', 'WALLET', 'SANDBOX'],
      default: 'BHIM_UPI',
    },
    amountInPaise: { type: Number, required: true, min: 1 },
    balanceBefore: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    merchantTxnNo: { type: String, unique: true, sparse: true },
    iciciTxnId: { type: String },
    utrOrRef: { type: String },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    status: {
      type: String,
      enum: ['PENDING', 'SUCCESS', 'FAILED'],
      default: 'PENDING',
    },
    remarks: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('WalletTransaction', walletTransactionSchema);