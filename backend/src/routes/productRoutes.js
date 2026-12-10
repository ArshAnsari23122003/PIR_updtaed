import express from 'express';
import Product from '../models/Product.js';
import ProductApprovalRequest from '../models/ProductApprovalRequest.js';
import { protect, staffOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

const DEFAULT_SEED_PRODUCTS = [
  {
    productNumber: 'PIR-101',
    slug: 'visiting-cards',
    name: 'Visiting Cards',
    category: 'Business & Stationery',
    badge: 'Best Seller',
    unitPriceRupees: 4.99,
    minQty: 100,
    priceLabel: '₹499 / 100pcs',
    desc: 'Premium textured matte & gloss finishes.',
    sizes: ['3.5" × 2"', 'Square 2.5" × 2.5"'],
    gsms: [300, 350, 400],
    laminations: ['Velvet', 'Matte', 'Gloss'],
    modelKey: 'visiting-card',
  },
  {
    productNumber: 'PIR-102',
    slug: 'stickers',
    name: 'Stickers & Labels',
    category: 'Marketing & Signage',
    badge: 'Best Seller',
    unitPriceRupees: 299,
    minQty: 1,
    priceLabel: '₹299 / sheet',
    desc: 'UV DTF waterproof custom die-cut sheets.',
    sizes: ['12" × 18" Sheet', 'A3+ Bulk Sheet'],
    gsms: [180, 250],
    laminations: ['Gloss', 'Matte'],
    modelKey: 'stickers',
  },
  {
    productNumber: 'PIR-103',
    slug: 'rigid-boxes',
    name: 'Luxury Rigid Gift Boxes',
    category: 'Rigid & Packaging',
    badge: 'Hero',
    unitPriceRupees: 150,
    minQty: 50,
    priceLabel: '₹150 / pc',
    desc: 'Magnetic closure custom foil-stamped boxes.',
    sizes: ['8" × 6" × 3"', '10" × 8" × 4"'],
    gsms: [1200],
    laminations: ['Velvet', 'Matte'],
    modelKey: 'rigid-box',
  },
  {
    productNumber: 'PIR-104',
    slug: 'custom-brochures',
    name: 'Custom Brochures',
    category: 'Marketing & Signage',
    badge: 'Bulk Available',
    unitPriceRupees: 14.99,
    minQty: 100,
    priceLabel: '₹1,499 / 100pcs',
    desc: 'Bi-fold and tri-fold gloss prints.',
    sizes: ['A4 Tri-Fold', 'A4 Bi-Fold'],
    gsms: [170, 250, 300],
    laminations: ['Matte', 'Gloss'],
    modelKey: 'brochure',
  },
  {
    productNumber: 'PIR-105',
    slug: 'wedding-invitations',
    name: 'Wedding Invitations',
    category: 'Cards & Invitations',
    badge: 'Bespoke',
    unitPriceRupees: 45,
    minQty: 50,
    priceLabel: '₹45 / pc',
    desc: 'Laser-cut intricate luxury box invitations.',
    sizes: ['5" × 7" Suite', '6" × 8" Boxed'],
    gsms: [350, 400],
    laminations: ['Velvet', 'None'],
    modelKey: 'invitation',
  },
];

// Public catalog endpoint (auto-seeds starter catalog if empty)
router.get('/', async (_req, res) => {
  try {
    const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
    return res.json({ products });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Create product: Admin executes directly; Team Member submits approval request to Admin
router.post('/', protect, staffOrAdmin, async (req, res) => {
  try {
    let baseSlug = (req.body.slug || req.body.name || `prod-${Date.now()}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!baseSlug) baseSlug = `prod-${Date.now()}`;
    const existingSlug = await Product.findOne({ slug: baseSlug });
    if (existingSlug) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }
    let prodNum = (req.body.productNumber || `PIR-${Date.now().toString().slice(-4)}`).trim().toUpperCase();
    const existingNum = await Product.findOne({ productNumber: prodNum });
    if (existingNum) {
      prodNum = `${prodNum}-${Date.now().toString().slice(-3)}`;
    }

    const payload = {
      productNumber: prodNum,
      slug: baseSlug,
      name: req.body.name,
      category: req.body.category || 'Business & Stationery',
      badge: req.body.badge || 'Custom',
      unitPriceRupees: Number(req.body.unitPriceRupees) || 99,
      minQty: Number(req.body.minQty) || 50,
      priceLabel: req.body.priceLabel || `₹${req.body.unitPriceRupees || 99} / pc`,
      desc: req.body.desc || '',
      image: req.body.image || '',
      inStock: req.body.inStock !== undefined ? Boolean(req.body.inStock) : true,
      modelKey: req.body.modelKey || 'rigid-box',
    };

    if (!payload.name) {
      return res.status(400).json({ message: 'Product name is required' });
    }

    if (req.user.role === 'admin' && req.user.securityLevel >= 3) {
      const product = await Product.create({ ...payload, createdBy: req.user._id });
      return res.status(201).json({ product, message: 'Product added to live catalog' });
    }

    const request = await ProductApprovalRequest.create({
      action: 'CREATE',
      payload,
      requestedBy: req.user._id,
      requestedByEmail: req.user.email,
      requestedByName: req.user.name,
      designation: req.user.designation || 'Team Member',
    });

    return res.status(202).json({
      pendingApproval: true,
      request,
      message: 'Submitted to Admin for approval before publishing to website.',
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Update product
router.put('/:id', protect, staffOrAdmin, async (req, res) => {
  try {
    if (req.user.role === 'admin' && req.user.securityLevel >= 3) {
      const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json({ product, message: 'Product updated' });
    }

    const request = await ProductApprovalRequest.create({
      action: 'UPDATE',
      targetProductId: req.params.id,
      payload: req.body,
      requestedBy: req.user._id,
      requestedByEmail: req.user.email,
      requestedByName: req.user.name,
      designation: req.user.designation || 'Team Member',
    });

    return res.status(202).json({
      pendingApproval: true,
      request,
      message: 'Update submitted to Admin for approval.',
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Delete product
router.delete('/:id', protect, staffOrAdmin, async (req, res) => {
  try {
    if (req.user.role === 'admin' && req.user.securityLevel >= 3) {
      await Product.findByIdAndDelete(req.params.id);
      return res.json({ message: 'Product deleted' });
    }

    const request = await ProductApprovalRequest.create({
      action: 'DELETE',
      targetProductId: req.params.id,
      payload: { reason: 'Team requested removal' },
      requestedBy: req.user._id,
      requestedByEmail: req.user.email,
      requestedByName: req.user.name,
      designation: req.user.designation || 'Team Member',
    });

    return res.status(202).json({
      pendingApproval: true,
      request,
      message: 'Removal request sent to Admin for approval.',
    });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
