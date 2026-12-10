import express from 'express';
import Quote from '../models/Quote.js';
import { sendEmail } from '../utils/emailService.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, product, quantity, message, fileName } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and phone are required' });
    }

    const quote = await Quote.create({
      name,
      email,
      phone,
      product: product || 'Custom Printing',
      quantity: quantity || '',
      message: message || '',
      fileName: fileName || '',
    });

    // Notify Admin & Customer via email
    await Promise.all([
      sendEmail({
        to: 'aa22mae0012@student.nitw.ac.in',
        subject: `New Quote Request from ${name} — print it red`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nProduct: ${quote.product}\nQty: ${quote.quantity}\nMessage: ${quote.message}\nFile: ${quote.fileName || 'None'}`,
        html: `<div style="font-family:Arial,sans-serif;padding:20px;background:#0a0a0a;color:#fff;border-radius:12px;"><h2 style="color:#D4020B;">New Quote Inquiry</h2><p><strong>From:</strong> ${name} (${email}, ${phone})</p><p><strong>Product:</strong> ${quote.product} (${quote.quantity || 'N/A'})</p><p><strong>Message:</strong> ${quote.message || '-'}</p></div>`,
      }),
      sendEmail({
        to: email,
        subject: 'We received your quote request — print it red',
        text: `Hi ${name},\n\nThank you for contacting print it red regarding ${quote.product}. Our team will respond shortly.\n\n— print it red`,
        html: `<p>Hi ${name}, we received your quote request for <strong>${quote.product}</strong> and our team will respond shortly.</p>`,
      }),
    ]);

    return res.status(201).json({
      quote,
      message: 'Quote sent directly to print it red admin team!',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
