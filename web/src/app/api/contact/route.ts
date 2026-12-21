import { renderContactEmail } from '@/lib/contact-email';

const fallback = 'Versturen lukt nu niet. Mail naar info@briankeetman.nl.';
// Cap memory at 10,000 IPs; new IPs receive 429 while the map is full.
const attempts = new Map<string, { count: number; until: number }>();
const limit = 16_384;

export async function POST(request: Request) {
  const codes: Record<number, string> = { 400: 'invalid', 413: 'too_large', 429: 'rate_limited', 503: 'unavailable', 502: 'delivery_failed' };
  const reply = (status: number, message: string) => Response.json({ message, ...(codes[status] ? { code: codes[status] } : {}) }, { status });
  // Bound memory use, and count unsuccessful attempts as well.
  const now = Date.now();
  attempts.forEach((value, key) => { if (value.until <= now) attempts.delete(key); });
  const ip = (request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown').slice(0, 100);
  const entry = attempts.get(ip) ?? { count: 0, until: now + 600_000 };
  if (entry.count >= 5 || (!attempts.has(ip) && attempts.size >= 10_000)) {
    return reply(429, 'Je hebt te vaak geprobeerd. Probeer het over 10 minuten opnieuw.');
  }
  entry.count++;
  attempts.set(ip, entry);

  let body: Record<string, unknown>;
  try {
    if (Number(request.headers.get('content-length')) > limit) return reply(413, 'Je bericht is te groot.');
    const reader = request.body?.getReader();
    if (!reader) return reply(400, 'Vul alle verplichte velden in.');
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return reply(413, 'Je bericht is te groot.');
      }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid body');
  } catch {
    return reply(400, 'Controleer je bericht en probeer opnieuw.');
  }
  const success = 'Bedankt, ik neem snel contact op.';
  if (typeof body.website === 'string' && body.website.trim()) return reply(200, success);
  const field = (key: string) => typeof body[key] === 'string' ? body[key].trim() : '';
  const name = field('name');
  const email = field('email');
  const topic = field('topic');
  const message = field('message');
  if (!name || name.length > 100 || !email || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 5000 ||
      !['', 'Website', 'App', 'Advies', 'Anders'].includes(topic) || /[\r\n\x00-\x1f\x7f]/.test(name + email + topic) ||
      (body.topic !== undefined && typeof body.topic !== 'string')) {
    return reply(400, 'Vul je naam, een geldig e-mailadres en een bericht van maximaal 5000 tekens in.');
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('Contact: RESEND_API_KEY is not configured.');
    return reply(503, fallback);
  }
  const payload = {
    from: 'Brian Keetman Website <contact@send.briankeetman.nl>', to: ['info@briankeetman.nl'], reply_to: [email],
    ...renderContactEmail({ name, email, topic, message, receivedAt: new Date() }),
  };
  // Local smoke tests only: never send mail or log visitor content.
  if (process.env.NODE_ENV === 'development' && process.env.CONTACT_EMAIL_MOCK === '1') {
    console.info('Contact: mock delivery (no email sent).');
    return reply(200, success);
  }
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'briankeetman-contact/1.0' },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(10_000),
    });
    if (!result.ok) throw new Error('Delivery failed');
    return reply(200, success);
  } catch {
    console.warn('Contact: email delivery failed.');
    return reply(502, fallback);
  }
}
