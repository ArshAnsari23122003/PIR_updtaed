import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Wallet from '../models/Wallet.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { sendOrderConfirmationEmail } from '../utils/emailService.js';

const buildUpiIntentUri = ({ amountInRupees, orderNumber }) => {
  const vpa = encodeURIComponent(process.env.UPI_VPA || 'printitred@icici');
  const pn = encodeURIComponent(process.env.UPI_PAYEE_NAME || 'print it red');
  const am = Number(amountInRupees).toFixed(2);
  const tn = encodeURIComponent(`Order ${orderNumber} - print it red`);
  return `upi://pay?pa=${vpa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
};

export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { items, paymentMethod = 'BHIM_UPI', shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must include at least one item' });
    }

    if (!req.user.isEmailVerified) {
      return res.status(403).json({
        message: 'Please verify your email address first. Order confirmations are sent via email only.',
        requiresEmailVerification: true,
      });
    }

    const normalizedItems = items.map((item) => {
      const artworkMode = item.artworkMode || (item.artworkUrl || item.artworkFileName ? 'UPLOAD' : '');
      if (!['UPLOAD', 'STUDIO_APPROVED', 'HIRE_DESIGNER'].includes(artworkMode)) {
        throw new Error(`Item "${item.title || 'Product'}" requires an uploaded file, approved PIR Studio design, or Hire Designer selection.`);
      }
      if (artworkMode === 'UPLOAD' && !item.artworkUrl && !item.artworkFileName) {
        throw new Error(`Please upload your print file for "${item.title || 'Product'}".`);
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const unitPriceInPaise = Math.max(1, Math.round(Number(item.unitPriceInPaise) || 0));
      const subtotalInPaise = Math.round(unitPriceInPaise * quantity);
      return {
        productSlug: item.productSlug || item.id || 'custom-print',
        productNumber: item.productNumber || item.specs?.productNumber || '',
        title: item.title || item.name || 'Custom Print Job',
        specs: item.specs || {},
        quantity,
        unitPriceInPaise,
        subtotalInPaise,
        artworkUrl: item.artworkUrl || '',
        artworkPublicId: item.artworkPublicId || '',
        artworkFileName: item.artworkFileName || '',
        artworkMode,
        designerNotes: item.designerNotes || '',
      };
    });

    const totalAmountInPaise = normalizedItems.reduce((sum, i) => sum + i.subtotalInPaise, 0);
    const orderNumber = `PIR-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const merchantTxnNo = `ORD_${Date.now()}_${req.user._id.toString().slice(-4)}`;

    let createdOrder;

    await session.withTransaction(async () => {
      let walletPaidInPaise = 0;
      let gatewayPaidInPaise = totalAmountInPaise;
      let paymentStatus = 'PENDING';
      let upiIntentUri = '';

      if (paymentMethod === 'WALLET') {
        const wallet = await Wallet.findOne({ userId: req.user._id }).session(session);
        if (!wallet || wallet.isFrozen) {
          throw new Error('Wallet is unavailable or frozen');
        }
        if (wallet.balanceInPaise < totalAmountInPaise) {
          throw new Error('Insufficient wallet balance. Top up via BHIM UPI or Card first.');
        }

        const before = wallet.balanceInPaise;
        wallet.balanceInPaise -= totalAmountInPaise;
        await wallet.save({ session });

        walletPaidInPaise = totalAmountInPaise;
        gatewayPaidInPaise = 0;
        paymentStatus = 'PAID';

        const [orderDoc] = await Order.create(
          [
            {
              orderNumber,
              userId: req.user._id,
              items: normalizedItems,
              totalAmountInPaise,
              walletPaidInPaise,
              gatewayPaidInPaise,
              paymentMethod,
              paymentStatus,
              merchantTxnNo,
              shippingAddress: shippingAddress || req.user.address,
              emailConfirmationSentAt: new Date(),
            },
          ],
          { session }
        );

        await WalletTransaction.create(
          [
            {
              walletId: wallet._id,
              userId: req.user._id,
              type: 'DEBIT_ORDER',
              paymentChannel: 'WALLET',
              amountInPaise: totalAmountInPaise,
              balanceBefore: before,
              balanceAfter: wallet.balanceInPaise,
              merchantTxnNo,
              orderId: orderDoc._id,
              status: 'SUCCESS',
              remarks: `Order ${orderNumber} paid via wallet`,
            },
          ],
          { session }
        );

        createdOrder = orderDoc;
      } else {
        if (paymentMethod === 'HYBRID') {
          const wallet = await Wallet.findOne({ userId: req.user._id }).session(session);
          if (wallet && !wallet.isFrozen && wallet.balanceInPaise > 0) {
            const deduct = Math.min(wallet.balanceInPaise, totalAmountInPaise);
            const before = wallet.balanceInPaise;
            wallet.balanceInPaise -= deduct;
            await wallet.save({ session });
            walletPaidInPaise = deduct;
            gatewayPaidInPaise = totalAmountInPaise - deduct;

            await WalletTransaction.create(
              [
                {
                  walletId: wallet._id,
                  userId: req.user._id,
                  type: 'DEBIT_ORDER',
                  paymentChannel: 'WALLET',
                  amountInPaise: deduct,
                  balanceBefore: before,
                  balanceAfter: wallet.balanceInPaise,
                  merchantTxnNo: `${merchantTxnNo}_W`,
                  status: 'SUCCESS',
                  remarks: `Partial wallet debit for order ${orderNumber}`,
                },
              ],
              { session }
            );
          }
        }

        if (gatewayPaidInPaise === 0) {
          paymentStatus = 'PAID';
        } else if (paymentMethod === 'BHIM_UPI' || paymentMethod === 'HYBRID') {
          upiIntentUri = buildUpiIntentUri({
            amountInRupees: gatewayPaidInPaise / 100,
            orderNumber,
          });
        }

        const [orderDoc] = await Order.create(
          [
            {
              orderNumber,
              userId: req.user._id,
              items: normalizedItems,
              totalAmountInPaise,
              walletPaidInPaise,
              gatewayPaidInPaise,
              paymentMethod,
              paymentStatus,
              upiIntentUri,
              merchantTxnNo,
              shippingAddress: shippingAddress || req.user.address,
              ...(paymentStatus === 'PAID' ? { emailConfirmationSentAt: new Date() } : {}),
            },
          ],
          { session }
        );

        createdOrder = orderDoc;
      }
    });

    if (createdOrder.paymentStatus === 'PAID' || createdOrder.paymentMethod === 'COD') {
      await sendOrderConfirmationEmail({
        to: req.user.email,
        name: req.user.name,
        order: createdOrder,
      });
    }

    return res.status(201).json({
      order: createdOrder,
      upiIntentUri: createdOrder.upiIntentUri,
      upiId: process.env.UPI_VPA || 'printitred@icici',
      message:
        createdOrder.paymentStatus === 'PAID'
          ? `Order ${createdOrder.orderNumber} confirmed! Confirmation sent to ${req.user.email}.`
          : `Order ${createdOrder.orderNumber} created. Complete ${createdOrder.paymentMethod} payment to confirm.`,
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  } finally {
    session.endSession();
  }
};

export const confirmOrderPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentReference, paymentMethod } = req.body;

    const order = await Order.findOne({ _id: orderId, userId: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.paymentStatus === 'PAID') {
      return res.json({ order, message: 'Order already paid and confirmed' });
    }

    if (!paymentReference || String(paymentReference).trim().length < 6) {
      return res.status(400).json({
        message: 'Valid UPI UTR or Card/Transaction reference (min 6 characters) is required',
      });
    }

    order.paymentStatus = 'PAID';
    order.paymentReference = String(paymentReference).trim();
    if (paymentMethod) order.paymentMethod = paymentMethod;
    order.emailConfirmationSentAt = new Date();
    await order.save();

    await sendOrderConfirmationEmail({
      to: req.user.email,
      name: req.user.name,
      order,
    });

    return res.json({
      order,
      message: `Payment verified! Order confirmation sent to ${req.user.email}.`,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getOrderByNumber = async (req, res) => {
  try {
    const cleanId = decodeURIComponent(req.params.orderNumber || '').replace(/^[#\s]+|\s+$/g, '').toUpperCase();
    const escaped = cleanId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let order = await Order.findOne({ orderNumber: cleanId })
      .select('orderNumber items totalAmountInPaise paymentMethod paymentStatus productionStatus createdAt updatedAt');
    if (!order && cleanId.length >= 3) {
      order = await Order.findOne({ orderNumber: { $regex: escaped, $options: 'i' } })
        .select('orderNumber items totalAmountInPaise paymentMethod paymentStatus productionStatus createdAt updatedAt');
    }
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return res.json({ order });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const STAGES = ['ARTWORK_REVIEW', 'PRINTING', 'CUTTING_FINISHING', 'DISPATCHED', 'DELIVERED'];

export const advanceOrderStatus = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, userId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const idx = STAGES.indexOf(order.productionStatus);
    if (idx < STAGES.length - 1) {
      order.productionStatus = STAGES[idx + 1];
      if (order.productionStatus === 'DELIVERED' && order.paymentMethod === 'COD') {
        order.paymentStatus = 'PAID';
      }
      await order.save();
    }
    return res.json({ order, message: `Order moved to ${order.productionStatus}` });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
