import mongoose from 'mongoose';
import Wallet from '../models/Wallet.js';
import WalletTransaction from '../models/WalletTransaction.js';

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

// Dev/Sandbox helper to credit test funds without waiting for ICICI sandbox approval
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