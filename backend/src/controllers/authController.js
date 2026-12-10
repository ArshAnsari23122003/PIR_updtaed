import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import { sendVerificationOtpEmail } from '../utils/emailService.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret_change_me', { expiresIn: '7d' });

const hashOtp = (otp) =>
  crypto.createHash('sha256').update(String(otp)).digest('hex');

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.emailOtpHash;
  delete obj.emailOtpExpiresAt;
  return obj;
};

export const register = async (req, res) => {
  try {
    const { name, email, phone, password, role, businessName, gstin, address } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const otp = generateOtp();
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: role === 'printer' ? 'printer' : 'customer',
      businessName,
      gstin,
      address,
      isEmailVerified: false,
      emailOtpHash: hashOtp(otp),
      emailOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await Wallet.create({ userId: user._id, balanceInPaise: 0 });
    await sendVerificationOtpEmail({ to: user.email, name: user.name, otp });

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
      message: 'Account created. Verification code sent to your email.',
      ...(process.env.NODE_ENV !== 'production' ? { devOtpPreview: otp } : {}),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    let wallet = await Wallet.findOne({ userId: user._id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: user._id, balanceInPaise: 0 });
    }

    const token = signToken(user._id);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const sendEmailOtp = async (req, res) => {
  try {
    const targetEmail = (req.user?.email || req.body?.email || '').toLowerCase().trim();
    if (!targetEmail) {
      return res.status(400).json({ message: 'Email address is required for verification' });
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    const otp = generateOtp();
    user.emailOtpHash = hashOtp(otp);
    user.emailOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendVerificationOtpEmail({ to: user.email, name: user.name, otp });

    return res.json({
      message: `Verification code sent to ${user.email}`,
      ...(process.env.NODE_ENV !== 'production' ? { devOtpPreview: otp } : {}),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const verifyEmailOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const targetEmail = (req.user?.email || email || '').toLowerCase().trim();

    if (!targetEmail || !otp) {
      return res.status(400).json({ message: 'Email and 6-digit OTP are required' });
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user || !user.emailOtpHash || !user.emailOtpExpiresAt) {
      return res.status(400).json({ message: 'No active verification code. Request a new code.' });
    }

    if (user.emailOtpExpiresAt < new Date()) {
      return res.status(400).json({ message: 'Verification code expired. Please request a new code.' });
    }

    if (hashOtp(otp.trim()) !== user.emailOtpHash) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    user.isEmailVerified = true;
    user.emailVerifiedAt = new Date();
    user.emailOtpHash = undefined;
    user.emailOtpExpiresAt = undefined;
    await user.save();

    return res.json({
      message: 'Email verified successfully',
      user: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getMe = async (req, res) => {
  return res.json({ user: req.user });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, businessName, gstin, address } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (businessName !== undefined) user.businessName = businessName;
    if (gstin !== undefined) user.gstin = gstin;
    if (address) {
      user.address = {
        ...user.address?.toObject?.(),
        ...address,
      };
    }

    await user.save();
    return res.json({ user: sanitizeUser(user), message: 'Profile updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};