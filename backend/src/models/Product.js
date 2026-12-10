import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    productNumber: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    badge: { type: String, default: 'Custom' },
    unitPriceRupees: { type: Number, required: true, min: 1 },
    minQty: { type: Number, default: 50, min: 1 },
    priceLabel: { type: String, default: '' },
    desc: { type: String, default: '' },
    sizes: [{ type: String }],
    gsms: [{ type: Number }],
    laminations: [{ type: String }],
    modelKey: { type: String, default: 'rigid-box' },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
