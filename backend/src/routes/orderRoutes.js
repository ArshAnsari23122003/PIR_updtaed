import express from 'express';
import { createOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadArtwork } from '../middleware/uploadArtwork.js';
import Order from '../models/Order.js';

const router = express.Router();

// Upload print-ready PDF/CDR/AI/ZIP artwork to Cloudinary before checkout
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

router.get('/my-orders', protect, async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

export default router;