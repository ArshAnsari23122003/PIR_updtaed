import crypto from 'crypto';

/**
 * Generates HMAC-SHA256 secureHash required by ICICI PayPhi REST API.
 * Sorts keys alphabetically, concatenates non-empty values, and signs with Secret Key.
 */
export function generateIciciHash(payload, secretKey) {
  const sortedKeys = Object.keys(payload)
    .filter((k) => k !== 'secureHash' && payload[k] !== undefined && payload[k] !== null && payload[k] !== '')
    .sort();

  const hashText = sortedKeys.map((k) => String(payload[k])).join('');
  return crypto.createHmac('sha256', secretKey).update(hashText).digest('hex');
}

/**
 * Timing-safe verification of incoming ICICI Webhook / Return URL payload.
 */
export function verifyIciciHash(payload, secretKey) {
  if (!payload || !payload.secureHash) return false;
  const expected = generateIciciHash(payload, secretKey);
  const received = String(payload.secureHash);
  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(received, 'utf8'));
}