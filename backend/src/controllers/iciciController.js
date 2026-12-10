import axios from 'axios';
import mongoose from 'mongoose';
import Wallet from '../models/Wallet.js';
import WalletTransaction from '../models/WalletTransaction.js';
import Order from '../models/Order.js';
import { generateIciciHash, verifyIciciHash } from '../utils/iciciCrypto.js';

const formatTxnDate = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
};

// 1. Initiate Wallet Top-Up via ICICI REST API
export const initiateWalletTopUp = async (req, res) => {
  try {
    if (!process.env.ICICI_MERCHANT_ID || !process.env.ICICI_SECRET_KEY) {
      return res.status(400).json({ message: 'ICICI gateway not configured yet. Use BHIM UPI, Card, or Wallet top-up.' });
    }
    const { amountInRupees } = req.body;
    const amount = Number(amountInRupees);
    if (!amount || amount < 100) {
      return res.status(400).json({ message: 'Minimum wallet top-up is ₹100' });
    }

    const amountInPaise = Math.round(amount * 100);
    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user._id, balanceInPaise: 0 });
    }
    if (wallet.isFrozen) {
      return res.status(403).json({ message: 'Wallet is frozen. Contact Print It Red support.' });
    }

    const merchantTxnNo = `TOPUP_${Date.now()}_${req.user._id.toString().slice(-5)}`;

    await WalletTransaction.create({
      walletId: wallet._id,
      userId: req.user._id,
      type: 'CREDIT_TOPUP',
      amountInPaise,
      balanceBefore: wallet.balanceInPaise,
      balanceAfter: wallet.balanceInPaise + amountInPaise,
      merchantTxnNo,
      status: 'PENDING',
      remarks: `Wallet top-up of ₹${amount.toFixed(2)}`,
    });

    const payload = {
      merchantId: process.env.ICICI_MERCHANT_ID,
      merchantTxnNo,
      amount: amount.toFixed(2),
      currencyCode: '356', // INR
      payType: '0',
      customerEmailID: req.user.email,
      transactionType: 'SALE',
      txnDate: formatTxnDate(),
      returnURL: `${process.env.SERVER_URL}/api/payments/icici/callback`,
      customerMobileNo: req.user.phone,
      addlParam1: 'WALLET_TOPUP',
    };

    payload.secureHash = generateIciciHash(payload, process.env.ICICI_SECRET_KEY);

    const { data } = await axios.post(process.env.ICICI_INITIATE_URL, payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (data?.redirectURI && data?.tranCtx) {
      return res.json({
        redirectUrl: `${data.redirectURI}?tranCtx=${data.tranCtx}`,
        merchantTxnNo,
      });
    }

    return res.status(502).json({ message: 'ICICI gateway initiation failed', gatewayResponse: data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Server-to-Server Webhook + Browser Return Callback
export const handleIciciCallback = async (req, res) => {
  const payload = { ...req.body, ...req.query };
  const isWebhook = req.path.includes('webhook');

  if (!verifyIciciHash(payload, process.env.ICICI_SECRET_KEY)) {
    return res.status(400).json({ message: 'Invalid ICICI HMAC signature' });
  }

  const { merchantTxnNo, responseCode, txnID, addlParam1 } = payload;
  const isSuccess = responseCode === '0000' || responseCode === '000';

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      if (addlParam1 === 'WALLET_TOPUP' || merchantTxnNo?.startsWith('TOPUP_')) {
        const txn = await WalletTransaction.findOne({ merchantTxnNo }).session(session);
        if (!txn || txn.status === 'SUCCESS') return; // Idempotent guard

        if (isSuccess) {
          const wallet = await Wallet.findById(txn.walletId).session(session);
          txn.balanceBefore = wallet.balanceInPaise;
          wallet.balanceInPaise += txn.amountInPaise;
          txn.balanceAfter = wallet.balanceInPaise;
          txn.status = 'SUCCESS';
          txn.iciciTxnId = txnID;
          await wallet.save({ session });
          await txn.save({ session });
        } else {
          txn.status = 'FAILED';
          await txn.save({ session });
        }
      } else if (merchantTxnNo?.startsWith('ORD_')) {
        const order = await Order.findOne({ merchantTxnNo }).session(session);
        if (!order || order.paymentStatus === 'PAID') return;

        if (isSuccess) {
          order.paymentStatus = 'PAID';
          order.iciciTxnId = txnID;
          await order.save({ session });
        } else {
          order.paymentStatus = 'FAILED';
          // Refund any hybrid wallet portion if gateway leg failed
          if (order.walletPaidInPaise > 0) {
            const wallet = await Wallet.findOne({ userId: order.userId }).session(session);
            const before = wallet.balanceInPaise;
            wallet.balanceInPaise += order.walletPaidInPaise;
            await wallet.save({ session });

            await WalletTransaction.create(
              [
                {
                  walletId: wallet._id,
                  userId: order.userId,
                  type: 'CREDIT_REFUND',
                  amountInPaise: order.walletPaidInPaise,
                  balanceBefore: before,
                  balanceAfter: wallet.balanceInPaise,
                  orderId: order._id,
                  status: 'SUCCESS',
                  remarks: `Auto-refund for failed hybrid order ${order.orderNumber}`,
                },
              ],
              { session }
            );
          }
          await order.save({ session });
        }
      }
    });

    if (isWebhook) {
      return res.status(200).json({ status: 'OK' });
    }
    const redirectTarget = isSuccess
      ? `${process.env.CLIENT_URL}/wallet?status=success&txn=${merchantTxnNo}`
      : `${process.env.CLIENT_URL}/wallet?status=failed&txn=${merchantTxnNo}`;
    return res.redirect(redirectTarget);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  } finally {
    session.endSession();
  }
};