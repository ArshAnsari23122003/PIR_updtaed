import express from 'express';
import {
  getWalletDetails,
  initiateOnlineTopUp,
  confirmOnlineTopUp,
  sandboxTopUp,
} from '../controllers/walletController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getWalletDetails);
router.post('/topup/initiate', protect, initiateOnlineTopUp);
router.post('/topup/confirm', protect, confirmOnlineTopUp);
router.post('/sandbox-topup', protect, sandboxTopUp);

export default router;