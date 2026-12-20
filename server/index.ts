import crypto from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createDatabase, type PortfolioDB } from './db.js';
import {
  createRateLimiter,
  isValidStatus,
  validateInquiryBody,
  verifyAdminKey,
} from './validation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

export interface ServerOptions {
  dbPath?: string;
  adminKey?: string;
  staticDir?: string;
  rateLimitMax?: number;
}

export function createApp(options: ServerOptions = {}) {
  const dbPath =
    options.dbPath ?? process.env.DB_PATH ?? path.join(ROOT_DIR, 'server', 'data', 'portfolio.db');
  const adminKey =
    options.adminKey ?? process.env.ADMIN_API_KEY ?? crypto.randomBytes(20).toString('hex');
  const staticDir = options.staticDir ?? path.join(ROOT_DIR, 'dist');
  const isEphemeralKey = !options.adminKey && !process.env.ADMIN_API_KEY;

  const db: PortfolioDB = createDatabase(dbPath);
  const inquiryLimiter = createRateLimiter(options.rateLimitMax ?? 8, 10 * 60 * 1000);
  const startedAt = Date.now();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Defensive security headers (AppSec baseline)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Require valid admin key using constant-time comparison
  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const provided = req.header('x-admin-key');
    if (!verifyAdminKey(provided, adminKey)) {
      res.status(401).json({ error: 'Unauthorized: valid x-admin-key header required.' });
      return;
    }
    next();
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'munib-portfolio-api',
      uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
      database: 'sqlite',
    });
  });

  app.get('/api/portfolio', (_req: Request, res: Response) => {
    res.json(db.getPortfolio());
  });

  app.post('/api/metrics/view', (_req: Request, res: Response) => {
    const pageViews = db.incrementPageViews();
    res.json({ pageViews });
  });

  app.post('/api/inquiries', (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'local';
    const rate = inquiryLimiter(clientIp);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many submissions. Please try again in ${rate.retryAfterSec}s.`,
      });
      return;
    }

    const parsed = validateInquiryBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const record = db.createInquiry(parsed.value);
    res.status(201).json({
      id: record.id,
      status: record.status,
      createdAt: record.createdAt,
      message: 'Inquiry stored successfully.',
    });
  });

  app.get('/api/inquiries', requireAdmin, (req: Request, res: Response) => {
    const rawStatus = req.query.status;
    if (rawStatus !== undefined && !isValidStatus(rawStatus)) {
      res.status(400).json({ error: 'Invalid status filter. Use new, read, or archived.' });
      return;
    }
    const items = db.listInquiries(rawStatus);
    res.json({ count: items.length, items });
  });

  app.patch('/api/inquiries/:id', requireAdmin, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const status = (req.body as Record<string, unknown> | undefined)?.status;
    if (!isValidStatus(status)) {
      res.status(400).json({ error: 'Status must be new, read, or archived.' });
      return;
    }
    const updated = db.updateInquiryStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/inquiries/:id', requireAdmin, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const deleted = db.deleteInquiry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.status(204).end();
  });

  // Malformed JSON error handler
  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (err?.status === 400) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    next(err);
  });

  // Static production frontend serving: cache hashed assets, never cache index.html
  if (existsSync(staticDir)) {
    app.use(
      express.static(staticDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  return { app, db, adminKey, isEphemeralKey };
}

// Start server directly when executed as main entry point
const isEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntry) {
  const port = Number(process.env.PORT ?? 4174);
  const { app, adminKey, isEphemeralKey } = createApp();
  app.listen(port, '127.0.0.1', () => {
    console.log(`[munib-api] listening on http://127.0.0.1:${port}`);
    if (isEphemeralKey) {
      console.log(`[munib-api] generated dev ADMIN_API_KEY=${adminKey}`);
    }
  });
}
