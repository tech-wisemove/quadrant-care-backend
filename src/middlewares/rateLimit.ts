import rateLimit from 'express-rate-limit';
import type { Request } from 'express';
import { verifyAccessToken } from '../services/tokenService.js';

/** Key API traffic by signed-in user so staff sharing one network (same IP) do not share a bucket. */
function userOrIpKey(req: Request): string {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (token) {
    try {
      return `user:${verifyAccessToken(token).id}`;
    } catch {
      /* invalid or expired token: fall back to IP */
    }
  }
  return `ip:${req.ip ?? 'unknown'}`;
}

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please wait and try again.', code: 'RATE_LIMITED' },
});

export const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many signup attempts. Please wait and try again.', code: 'RATE_LIMITED' },
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  keyGenerator: userOrIpKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down.', code: 'RATE_LIMITED' },
});
