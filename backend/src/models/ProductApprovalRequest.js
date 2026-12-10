import mongoose from 'mongoose';

const productApprovalRequestSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['CREATE', 'UPDATE', 'DELETE'],
      required: true,
    },
    targetProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    requestedByEmail: { type: String, required: true },
    requestedByName: { type: String, required: true },
    designation: { type: String, default: 'Team Member' },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('ProductApprovalRequest', productApprovalRequestSchema);
