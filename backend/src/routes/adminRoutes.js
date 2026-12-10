import express from 'express';
import {
  getAdminOverview,
  getAllUsers,
  updateUserAccess,
  getAllOrdersAdmin,
  updateOrderTrackerAdmin,
  getApprovalRequests,
  decideApprovalRequest,
  getAllQuotesAdmin,
  updateQuoteStatusAdmin,
} from '../controllers/adminController.js';
import { protect, adminOnly, staffOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/overview', protect, staffOrAdmin, getAdminOverview);
router.get('/orders', protect, staffOrAdmin, getAllOrdersAdmin);
router.patch('/orders/:orderId/tracker', protect, staffOrAdmin, updateOrderTrackerAdmin);

router.get('/users', protect, adminOnly, getAllUsers);
router.patch('/users/access', protect, adminOnly, updateUserAccess);

router.get('/approvals', protect, adminOnly, getApprovalRequests);
router.post('/approvals/:id/decide', protect, adminOnly, decideApprovalRequest);
router.get('/quotes', protect, staffOrAdmin, getAllQuotesAdmin);
router.patch('/quotes/:id', protect, staffOrAdmin, updateQuoteStatusAdmin);

export default router;
