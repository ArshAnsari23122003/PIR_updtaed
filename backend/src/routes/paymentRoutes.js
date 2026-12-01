import express from 'express';
import { initiateWalletTopUp, handleIciciCallback } from '../controllers/iciciController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/icici/wallet-topup', protect, initiateWalletTopUp);
router.all('/icici/callback', handleIciciCallback);
router.post('/icici/webhook', handleIciciCallback);

export default router;