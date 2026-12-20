import crypto from 'node:crypto';
import type { InquiryStatus } from './db.js';

export interface ValidatedInquiry {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_STATUSES = new Set<InquiryStatus>(['new', 'read', 'archived']);

function cleanText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateInquiryBody(body: unknown):
  | { ok: true; value: ValidatedInquiry }
  | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const obj = body as Record<string, unknown>;
  const name = cleanText(obj.name);
  const email = cleanText(obj.email).toLowerCase();
  const subject = cleanText(obj.subject);
  const message = cleanText(obj.message);

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: 'Name must be between 2 and 100 characters.' };
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (subject.length < 2 || subject.length > 160) {
    return { ok: false, error: 'Subject must be between 2 and 160 characters.' };
  }
  if (message.length < 10 || message.length > 4000) {
    return { ok: false, error: 'Message must be between 10 and 4000 characters.' };
  }

  return { ok: true, value: { name, email, subject, message } };
}

export function isValidStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && VALID_STATUSES.has(value as InquiryStatus);
}

// Constant-time API key comparison to prevent timing side-channel attacks
export function verifyAdminKey(provided: string | undefined, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Lightweight in-memory fixed-window rate limiter keyed by client IP
export function createRateLimiter(limit: number, windowMs: number) {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return (key: string): { allowed: boolean; retryAfterSec: number } => {
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }
    if (existing.count >= limit) {
      return { allowed: false, retryAfterSec: Math.ceil((existing.resetAt - now) / 1000) };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  };
}
