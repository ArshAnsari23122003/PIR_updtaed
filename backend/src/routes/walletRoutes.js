import express from 'express';
import { getWalletDetails, sandboxTopUp } from '../controllers/walletController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getWalletDetails);
router.post('/sandbox-topup', protect, sandboxTopUp);

export default router;