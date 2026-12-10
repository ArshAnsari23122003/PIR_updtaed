import axios from 'axios';

/**
 * Email-only delivery service for verification OTPs and order/wallet confirmations.
 * Uses Resend HTTP API when RESEND_API_KEY is configured, otherwise logs cleanly
 * in development mode without failing requests.
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'print it red <noreply@printitred.com>';

  if (process.env.RESEND_API_KEY) {
    try {
      const response = await axios.post(
        'https://api.resend.com/emails',
        { from, to: [to], subject, html, text },
        {
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          timeout: 8000,
        }
      );
      return { delivered: true, provider: 'resend', id: response.data?.id };
    } catch (err) {
      console.error('Email delivery error:', err.message);
      return { delivered: false, provider: 'resend', error: err.message };
    }
  }

  console.info(`[EMAIL-ONLY DISPATCH] To: ${to} | Subject: ${subject}\n${text || ''}`);
  return { delivered: true, provider: 'dev-console' };
};

export const sendVerificationOtpEmail = async ({ to, name, otp }) => {
  const subject = `${otp} is your print it red email verification code`;
  const text = `Hi ${name || 'there'},\n\nYour print it red email verification code is ${otp}. It expires in 10 minutes.\n\n— print it red`;
  const html = `
    <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#ffffff;padding:32px;border-radius:16px;max-width:520px;margin:auto;border:1px solid #27272a;">
      <p style="font-size:12px;letter-spacing:0.25em;text-transform:uppercase;color:#d4020b;margin:0 0 8px;">print it red</p>
      <h2 style="margin:0 0 16px;font-size:22px;color:#ffffff;">verify your email address</h2>
      <p style="color:#d4d4d8;font-size:14px;line-height:1.6;">Hi ${name || 'there'}, use the 6-digit code below to verify your email for orders and wallet confirmations:</p>
      <div style="margin:24px 0;padding:18px;background:#18181b;border:1px solid #d4020b;border-radius:12px;text-align:center;font-size:30px;font-weight:900;letter-spacing:0.35em;color:#ffffff;">
        ${otp}
      </div>
      <p style="color:#a1a1aa;font-size:12px;">This code is valid for 10 minutes. All verifications and order confirmations are sent exclusively to your registered email.</p>
    </div>
  `;
  return sendEmail({ to, subject, html, text });
};

export const sendOrderConfirmationEmail = async ({ to, name, order }) => {
  const totalRupees = (order.totalAmountInPaise / 100).toFixed(2);
  const subject = `Order Confirmed: ${order.orderNumber} — print it red`;
  const itemLines = order.items
    .map((item) => `• ${item.title} × ${item.quantity} (₹${(item.subtotalInPaise / 100).toFixed(2)})`)
    .join('\n');
  const text = `Hi ${name || 'there'},\n\nYour order ${order.orderNumber} is confirmed!\nPayment Method: ${order.paymentMethod}\nTotal Paid: ₹${totalRupees}\n\nItems:\n${itemLines}\n\nTrack your order anytime in your print it red profile.\n\n— print it red`;
  const html = `
    <div style="font-family:Arial,sans-serif;background:#0a0a0a;color:#ffffff;padding:32px;border-radius:16px;max-width:560px;margin:auto;border:1px solid #27272a;">
      <p style="font-size:12px;letter-spacing:0.25em;text-transform:uppercase;color:#d4020b;margin:0 0 8px;">print it red</p>
      <h2 style="margin:0 0 12px;font-size:22px;color:#ffffff;">order confirmed • ${order.orderNumber}</h2>
      <p style="color:#d4d4d8;font-size:14px;">Hi ${name || 'there'}, thank you for printing with <strong>print it red</strong>.</p>
      <div style="margin:20px 0;padding:16px;background:#18181b;border-radius:12px;border:1px solid #27272a;">
        <p style="margin:0 0 6px;font-size:13px;color:#a1a1aa;">Payment Method: <strong style="color:#ffffff;">${order.paymentMethod}</strong></p>
        <p style="margin:0 0 6px;font-size:13px;color:#a1a1aa;">Total Paid: <strong style="color:#d4020b;">₹${totalRupees}</strong></p>
        <p style="margin:0;font-size:13px;color:#a1a1aa;">Stage: <strong style="color:#ffffff;">${order.productionStatus}</strong></p>
      </div>
      <div style="font-size:13px;color:#e4e4e7;line-height:1.8;">
        ${order.items.map((item) => `<div>• ${item.title} × ${item.quantity} — ₹${(item.subtotalInPaise / 100).toFixed(2)}</div>`).join('')}
      </div>
    </div>
  `;
  return sendEmail({ to, subject, html, text });
};
