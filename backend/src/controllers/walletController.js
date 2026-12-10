import mongoose from 'mongoose';
import Wallet from '../models/Wallet.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { sendEmail } from '../utils/emailService.js';

export const getWalletDetails = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user._id, balanceInPaise: 0 });
    }

    const transactions = await WalletTransaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.json({ wallet, transactions });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const initiateOnlineTopUp = async (req, res) => {
  try {
    const amountInRupees = Number(req.body.amountInRupees);
    const paymentChannel = req.body.paymentChannel || 'BHIM_UPI';

    if (!amountInRupees || amountInRupees < 100) {
      return res.status(400).json({ message: 'Minimum wallet top-up is ₹100' });
    }

    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user._id, balanceInPaise: 0 });
    }
    if (wallet.isFrozen) {
      return res.status(403).json({ message: 'Wallet is frozen. Contact print it red support.' });
    }

    const amountInPaise = Math.round(amountInRupees * 100);
    const merchantTxnNo = `TOPUP_${Date.now()}_${req.user._id.toString().slice(-5)}`;

    const txn = await WalletTransaction.create({
      walletId: wallet._id,
      userId: req.user._id,
      type: 'CREDIT_TOPUP',
      paymentChannel,
      amountInPaise,
      balanceBefore: wallet.balanceInPaise,
      balanceAfter: wallet.balanceInPaise + amountInPaise,
      merchantTxnNo,
      status: 'PENDING',
      remarks: `Wallet top-up of ₹${amountInRupees.toFixed(2)} via ${paymentChannel}`,
    });

    const vpa = encodeURIComponent(process.env.UPI_VPA || 'printitred@icici');
    const pn = encodeURIComponent(process.env.UPI_PAYEE_NAME || 'print it red');
    const tn = encodeURIComponent(`Wallet TopUp ${merchantTxnNo}`);
    const upiIntentUri = `upi://pay?pa=${vpa}&pn=${pn}&am=${amountInRupees.toFixed(2)}&cu=INR&tn=${tn}`;

    return res.status(201).json({
      transaction: txn,
      merchantTxnNo,
      upiId: process.env.UPI_VPA || 'printitred@icici',
      upiIntentUri,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const confirmOnlineTopUp = async (req, res) => {
  const { merchantTxnNo, utrOrRef } = req.body;
  if (!merchantTxnNo || !utrOrRef || String(utrOrRef).trim().length < 6) {
    return res.status(400).json({ message: 'Transaction reference / UTR (min 6 characters) is required' });
  }

  const session = await mongoose.startSession();
  try {
    let updatedWallet;
    let updatedTxn;

    await session.withTransaction(async () => {
      const txn = await WalletTransaction.findOne({
        merchantTxnNo,
        userId: req.user._id,
      }).session(session);

      if (!txn) {
        throw new Error('Top-up transaction not found');
      }
      if (txn.status === 'SUCCESS') {
        updatedTxn = txn;
        updatedWallet = await Wallet.findById(txn.walletId).session(session);
        return;
      }

      const wallet = await Wallet.findById(txn.walletId).session(session);
      txn.balanceBefore = wallet.balanceInPaise;
      wallet.balanceInPaise += txn.amountInPaise;
      txn.balanceAfter = wallet.balanceInPaise;
      txn.status = 'SUCCESS';
      txn.utrOrRef = String(utrOrRef).trim();

      await wallet.save({ session });
      await txn.save({ session });

      updatedWallet = wallet;
      updatedTxn = txn;
    });

    await sendEmail({
      to: req.user.email,
      subject: `Wallet Credited ₹${(updatedTxn.amountInPaise / 100).toFixed(2)} — print it red`,
      text: `Hi ${req.user.name}, ₹${(updatedTxn.amountInPaise / 100).toFixed(2)} has been added to your print it red wallet (Ref: ${updatedTxn.utrOrRef}).`,
      html: `<p>Hi ${req.user.name}, <strong>₹${(updatedTxn.amountInPaise / 100).toFixed(2)}</strong> has been added to your <strong>print it red</strong> wallet. Reference: ${updatedTxn.utrOrRef}.</p>`,
    });

    return res.json({
      wallet: updatedWallet,
      transaction: updatedTxn,
      message: `₹${(updatedTxn.amountInPaise / 100).toFixed(2)} added to wallet! Confirmation emailed to ${req.user.email}.`,
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  } finally {
    session.endSession();
  }
};

export const sandboxTopUp = async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Disabled in production' });
  }

  const amountInRupees = Number(req.body.amountInRupees);
  if (!amountInRupees || amountInRupees <= 0) {
    return res.status(400).json({ message: 'Enter a valid positive amount' });
  }

  const amountInPaise = Math.round(amountInRupees * 100);
  const session = await mongoose.startSession();

  try {
    let updatedWallet;
    await session.withTransaction(async () => {
      const wallet = await Wallet.findOne({ userId: req.user._id }).session(session);
      const before = wallet.balanceInPaise;
      wallet.balanceInPaise += amountInPaise;
      await wallet.save({ session });
      updatedWallet = wallet;

      await WalletTransaction.create(
        [
          {
            walletId: wallet._id,
            userId: req.user._id,
            type: 'CREDIT_TOPUP',
            paymentChannel: 'SANDBOX',
            amountInPaise,
            balanceBefore: before,
            balanceAfter: wallet.balanceInPaise,
            merchantTxnNo: `SANDBOX_${Date.now()}`,
            status: 'SUCCESS',
            remarks: `Sandbox test credit of ₹${amountInRupees.toFixed(2)}`,
          },
        ],
        { session }
      );
    });

    return res.json({ wallet: updatedWallet });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  } finally {
    session.endSession();
  }
};