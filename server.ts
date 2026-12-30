import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Basic in-memory sliding window rate limit for /api/contact (per IP)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Minimal security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Optional email forwarding relay for contact inquiries
  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ sent: false, error: 'Too many requests. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown> | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const discipline = typeof body?.discipline === 'string' ? body.discipline.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (
      name.length < 2 ||
      name.length > 120 ||
      !EMAIL_RE.test(email) ||
      email.length > 254 ||
      discipline.length < 2 ||
      discipline.length > 120 ||
      message.length < 12 ||
      message.length > 4000
    ) {
      res.status(400).json({ sent: false, error: 'Invalid inquiry payload.' });
      return;
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'Azibapusuccess@gmail.com';
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

    if (!apiKey) {
      res.status(200).json({ sent: false, configured: false });
      return;
    }

    try {
      const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0B1933; line-height: 1.5;">
          <h2 style="margin: 0 0 12px;">New Portfolio Inquiry</h2>
          <p style="margin: 4px 0;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
          <p style="margin: 4px 0;"><strong>Focus:</strong> ${escapeHtml(discipline)}</p>
          <hr style="border: 0; border-top: 1px solid #d4dde9; margin: 16px 0;" />
          <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(message)}</p>
        </div>
      `;

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio] ${discipline} — ${name}`,
          html,
        }),
      });

      if (!resendRes.ok) {
        console.error('Email relay rejected request:', resendRes.status);
        res.status(200).json({ sent: false, configured: true });
        return;
      }

      res.status(200).json({ sent: true, configured: true });
    } catch (error) {
      console.error('Email relay failed:', error);
      res.status(200).json({ sent: false, configured: true });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    // SPA fallback so direct visits to any route (including the hidden admin URL) resolve cleanly
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
