import express from 'express';
import {
  createOrder,
  confirmOrderPayment,
  getMyOrders,
  getOrderByNumber,
  advanceOrderStatus,
} from '../controllers/orderController.js';
import { protect, staffOrAdmin } from '../middleware/authMiddleware.js';
import { uploadArtwork } from '../middleware/uploadArtwork.js';

const router = express.Router();

router.post('/upload-artwork', protect, uploadArtwork.single('artwork'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No artwork file uploaded' });
  }
  return res.json({
    artworkUrl: req.file.path,
    artworkPublicId: req.file.filename,
    originalName: req.file.originalname,
  });
});

router.post('/', protect, createOrder);
router.post('/:orderId/confirm-payment', protect, confirmOrderPayment);
router.get('/my-orders', protect, getMyOrders);
router.get('/track/:orderNumber', getOrderByNumber);
router.patch('/:orderId/advance-status', protect, staffOrAdmin, advanceOrderStatus);

export default router;