import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ['customer', 'printer', 'team', 'admin'],
      default: 'customer',
    },
    designation: { type: String, trim: true, default: 'Customer' },
    securityLevel: { type: Number, default: 0, min: 0, max: 3 }, // 0: Customer, 1: Tracker Only, 2: Tracker + Orders, 3: Full Admin
    businessName: { type: String, trim: true, default: '' },
    gstin: { type: String, uppercase: true, trim: true, default: '' },
    address: {
      line1: { type: String, default: '' },
      city: { type: String, default: 'Indore' },
      state: { type: String, default: 'Madhya Pradesh' },
      pincode: { type: String, default: '' },
    },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifiedAt: { type: Date },
    emailOtpHash: { type: String },
    emailOtpExpiresAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (this.email && this.email.toLowerCase() === 'aa22mae0012@student.nitw.ac.in') {
    this.role = 'admin';
    this.designation = this.designation && this.designation !== 'Customer' ? this.designation : 'Founder & Super Admin';
    this.securityLevel = 3;
    this.isEmailVerified = true;
  }
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);