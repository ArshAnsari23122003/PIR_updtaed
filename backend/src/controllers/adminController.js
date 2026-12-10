import User from '../models/User.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import ProductApprovalRequest from '../models/ProductApprovalRequest.js';
import Wallet from '../models/Wallet.js';
import Quote from '../models/Quote.js';

const PRODUCTION_STAGES = [
  'ARTWORK_REVIEW',
  'PRINTING',
  'CUTTING_FINISHING',
  'DISPATCHED',
  'DELIVERED',
];

export const getAdminOverview = async (_req, res) => {
  try {
    const [orders, usersCount, productsCount, pendingApprovals] = await Promise.all([
      Order.find().populate('userId', 'name email phone').sort({ createdAt: -1 }),
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      ProductApprovalRequest.countDocuments({ status: 'PENDING' }),
    ]);

    const totalRevenueInPaise = orders
      .filter((o) => o.paymentStatus === 'PAID' || o.paymentMethod === 'COD')
      .reduce((sum, o) => sum + (o.totalAmountInPaise || 0), 0);

    const paidOrders = orders.filter((o) => o.paymentStatus === 'PAID').length;
    const pendingOrders = orders.filter((o) => o.paymentStatus === 'PENDING').length;
    const failedOrders = orders.filter((o) => o.paymentStatus === 'FAILED').length;
    const deliveredOrders = orders.filter((o) => o.productionStatus === 'DELIVERED').length;

    const itemTally = {};
    for (const order of orders) {
      for (const it of order.items || []) {
        const key = it.title || it.productSlug;
        itemTally[key] = (itemTally[key] || 0) + (it.quantity || 1);
      }
    }
    const topSellers = Object.entries(itemTally)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const currentStart = now - 30 * dayMs;
    const prevStart = now - 60 * dayMs;

    const currentPeriodRevenueInPaise = orders
      .filter((o) => (o.paymentStatus === 'PAID' || o.paymentMethod === 'COD') && new Date(o.createdAt).getTime() >= currentStart)
      .reduce((sum, o) => sum + (o.totalAmountInPaise || 0), 0);

    const previousPeriodRevenueInPaise = orders
      .filter((o) => {
        const ts = new Date(o.createdAt).getTime();
        return (o.paymentStatus === 'PAID' || o.paymentMethod === 'COD') && ts >= prevStart && ts < currentStart;
      })
      .reduce((sum, o) => sum + (o.totalAmountInPaise || 0), 0);

    const revenueDiffInPaise = currentPeriodRevenueInPaise - previousPeriodRevenueInPaise;
    const revenueDeltaPercent =
      previousPeriodRevenueInPaise > 0
        ? Math.round((revenueDiffInPaise / previousPeriodRevenueInPaise) * 100)
        : currentPeriodRevenueInPaise > 0
        ? 100
        : 0;

    // 14-day daily sales series for graph
    const dailySales = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now - i * dayMs);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const dayTotal = orders
        .filter((o) => o.createdAt && new Date(o.createdAt).toISOString().slice(0, 10) === key)
        .reduce((sum, o) => sum + (o.totalAmountInPaise || 0), 0);
      dailySales.push({ date: key, label, amountInRupees: Math.round(dayTotal / 100) });
    }

    return res.json({
      stats: {
        totalOrders: orders.length,
        totalRevenueInPaise,
        currentPeriodRevenueInPaise,
        previousPeriodRevenueInPaise,
        revenueDiffInPaise,
        revenueDeltaPercent,
        averageOrderInPaise: orders.length ? Math.round(totalRevenueInPaise / orders.length) : 0,
        paidOrders,
        pendingOrders,
        failedOrders,
        deliveredOrders,
        usersCount,
        productsCount,
        pendingApprovals,
      },
      dailySales,
      topSellers,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find().select('-password -emailOtpHash -emailOtpExpiresAt').sort({ createdAt: -1 });
    const wallets = await Wallet.find();
    const walletMap = new Map(wallets.map((w) => [String(w.userId), w.balanceInPaise]));

    const enriched = users.map((u) => ({
      ...u.toObject(),
      walletBalanceInPaise: walletMap.get(String(u._id)) || 0,
    }));
    return res.json({ users: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const updateUserAccess = async (req, res) => {
  try {
    const { email, role, designation, securityLevel } = req.body;
    const targetEmail = (email || '').toLowerCase().trim();
    if (!targetEmail) {
      return res.status(400).json({ message: 'Email address is required' });
    }

    let user = await User.findOne({ email: targetEmail });
    if (!user) {
      user = await User.create({
        name: req.body.name || targetEmail.split('@')[0],
        email: targetEmail,
        phone: req.body.phone || '0000000000',
        password: req.body.password || 'PrintItRed@123',
        role: role && ['customer', 'printer', 'team', 'admin'].includes(role) ? role : 'team',
        designation: designation || 'Team Member',
        securityLevel: securityLevel !== undefined ? Number(securityLevel) : 1,
        isEmailVerified: true,
      });
      await Wallet.create({ userId: user._id, balanceInPaise: 0 });
    }

    if (user.email === 'aa22mae0012@student.nitw.ac.in' && role !== 'admin') {
      return res.status(400).json({ message: 'Primary founder admin cannot be downgraded' });
    }

    if (role && ['customer', 'printer', 'team', 'admin'].includes(role)) {
      user.role = role;
    }
    if (designation !== undefined) {
      user.designation = String(designation).trim() || (user.role === 'admin' ? 'Admin' : 'Team Member');
    }
    if (securityLevel !== undefined) {
      user.securityLevel = Math.min(3, Math.max(0, Number(securityLevel)));
    } else if (user.role === 'admin') {
      user.securityLevel = 3;
    } else if (user.role === 'team') {
      user.securityLevel = 1;
    } else {
      user.securityLevel = 0;
    }

    await user.save();
    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.emailOtpHash;
    delete safeUser.emailOtpExpiresAt;

    return res.json({
      user: safeUser,
      message: `${safeUser.email} updated to ${safeUser.role.toUpperCase()} (${safeUser.designation}, Level ${safeUser.securityLevel})`,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getAllOrdersAdmin = async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone businessName')
      .sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const updateOrderTrackerAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { productionStatus, paymentStatus } = req.body;

    const order = await Order.findById(orderId).populate('userId', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (productionStatus && PRODUCTION_STAGES.includes(productionStatus)) {
      order.productionStatus = productionStatus;
      if (productionStatus === 'DELIVERED' && order.paymentMethod === 'COD') {
        order.paymentStatus = 'PAID';
      }
    }

    if (paymentStatus && ['PENDING', 'PAID', 'FAILED', 'REFUNDED'].includes(paymentStatus)) {
      if (req.user.role !== 'admin' && req.user.securityLevel < 2) {
        return res.status(403).json({ message: 'Team Level 1 can only update production tracker stages' });
      }
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    return res.json({ order, message: `Tracker updated to ${order.productionStatus}` });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getApprovalRequests = async (_req, res) => {
  try {
    const requests = await ProductApprovalRequest.find().sort({ createdAt: -1 });
    return res.json({ requests });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const decideApprovalRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, reviewNote = '' } = req.body; // 'APPROVED' | 'REJECTED'

    if (!['APPROVED', 'REJECTED'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be APPROVED or REJECTED' });
    }

    const reqDoc = await ProductApprovalRequest.findById(id);
    if (!reqDoc) return res.status(404).json({ message: 'Approval request not found' });
    if (reqDoc.status !== 'PENDING') {
      return res.status(400).json({ message: `Request already ${reqDoc.status}` });
    }

    if (decision === 'APPROVED') {
      const p = reqDoc.payload || {};
      if (reqDoc.action === 'CREATE') {
        await Product.create({ ...p, createdBy: reqDoc.requestedBy });
      } else if (reqDoc.action === 'UPDATE' && reqDoc.targetProductId) {
        await Product.findByIdAndUpdate(reqDoc.targetProductId, p, { new: true });
      } else if (reqDoc.action === 'DELETE' && reqDoc.targetProductId) {
        await Product.findByIdAndDelete(reqDoc.targetProductId);
      }
    }

    reqDoc.status = decision;
    reqDoc.reviewedBy = req.user._id;
    reqDoc.reviewNote = reviewNote;
    await reqDoc.save();

    return res.json({ request: reqDoc, message: `Request ${decision.toLowerCase()}` });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getAllQuotesAdmin = async (_req, res) => {
  try {
    const quotes = await Quote.find().sort({ createdAt: -1 });
    return res.json({ quotes });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const updateQuoteStatusAdmin = async (req, res) => {
  try {
    const quote = await Quote.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!quote) return res.status(404).json({ message: 'Quote not found' });
    return res.json({ quote, message: `Quote marked ${quote.status}` });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
