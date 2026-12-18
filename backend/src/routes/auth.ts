import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import type {} from '../types/express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Pool } from 'pg';
import { z } from 'zod';
import type { Config } from '../config';
import { AppError, badRequest, conflict, fromZod, unauthorized } from '../errors';
import { getAppUrl, sendEmail } from '../lib/mailer';
import { requireAuth } from '../middleware/auth';

const BCRYPT_COST = 10;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

// Compared against when the email is unknown, so "no such user" and
// "wrong password" take about the same time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')
  .max(254);

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  // bcrypt only uses the first 72 bytes, so reject longer passwords
  .refine((p) => Buffer.byteLength(p) <= 72, 'Password must be at most 72 bytes');

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email,
  password: passwordSchema,
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

const tokenSchema = z.object({
  token: z.string().trim().min(1, 'Verification token is required'),
});

const emailOnlySchema = z.object({ email });

const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required'),
  newPassword: passwordSchema,
});

function createOpaqueToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
}

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

async function sendVerificationEmail(to: string, name: string, rawToken: string): Promise<void> {
  const link = `${getAppUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  await sendEmail({
    to,
    subject: 'Verify your Spotted email address',
    text: `Hi ${name},\n\nVerify your Spotted email address by opening this link (valid for 24 hours):\n${link}\n`,
    html: `<p>Hi ${name},</p><p>Verify your Spotted email address by clicking the link below (valid for 24 hours):</p><p><a href="${link}">${link}</a></p>`,
  });
}

async function sendResetEmail(to: string, name: string, rawToken: string): Promise<void> {
  const link = `${getAppUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
  await sendEmail({
    to,
    subject: 'Reset your Spotted password',
    text: `Hi ${name},\n\nReset your Spotted password using this link (valid for 1 hour):\n${link}\n\nIf you did not request this, you can ignore this email.\n`,
    html: `<p>Hi ${name},</p><p>Reset your Spotted password by clicking the link below (valid for 1 hour):</p><p><a href="${link}">${link}</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
}

/** Only what the client needs (the contract's User). Never includes the password hash. */
function publicUser(row: { id: number; name: string; email: string }) {
  return { id: row.id, name: row.name, email: row.email };
}

export function authRouter(pool: Pool, config: Config) {
  const router = Router();
  const authGuard = requireAuth(config.jwtSecret);

  /** Same token for register and login, so registering logs the user in at once. */
  const signToken = (userId: number) =>
    jwt.sign({}, config.jwtSecret, {
      subject: String(userId),
      expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
    });

  // POST /auth/register -> 201 { token, user } | 400 | 409
  router.post('/register', async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) throw fromZod(parsed.error);
    const { name, email: userEmail, password } = parsed.data;

    const hash = await bcrypt.hash(password, BCRYPT_COST);
    const verification = createOpaqueToken();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    try {
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password_hash, email_verified, verification_token_hash, verification_expires_at)
         VALUES ($1, $2, $3, FALSE, $4, $5)
         RETURNING id, name, email`,
        [name, userEmail, hash, verification.hash, expiresAt],
      );
      await sendVerificationEmail(userEmail, name, verification.raw).catch((err) => {
        console.error('Failed to send verification email:', err);
      });
      res.status(201).json({ token: signToken(rows[0].id), user: publicUser(rows[0]) });
    } catch (err) {
      // 23505 = unique_violation (email already registered, also covers races)
      if ((err as { code?: string }).code === '23505') {
        throw conflict('An account with this email already exists');
      }
      throw err;
    }
  });

  // POST /auth/login -> 200 { token, user } | 400 | 401
  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) throw fromZod(parsed.error);
    const { email: userEmail, password } = parsed.data;

    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [userEmail],
    );
    const user = rows[0];
    const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) throw unauthorized('Incorrect email or password');

    res.json({ token: signToken(user.id), user: publicUser(user) });
  });

  // GET /auth/verification-status -> 200 { emailVerified }
  router.get('/verification-status', authGuard, async (req, res) => {
    const userId = req.user!.id;
    const { rows } = await pool.query('SELECT email_verified FROM users WHERE id = $1', [userId]);
    if (rows.length === 0) {
      throw new AppError(404, 'NOT_FOUND', 'User not found.');
    }
    res.json({ emailVerified: Boolean(rows[0].email_verified) });
  });

  // POST /auth/verify-email -> 200 { verified: true } | 400
  router.post('/verify-email', async (req, res) => {
    const parsed = tokenSchema.safeParse(req.body);
    if (!parsed.success) throw fromZod(parsed.error);
    const tokenHash = hashToken(parsed.data.token);

    const { rows } = await pool.query(
      `UPDATE users
       SET email_verified = TRUE,
           verification_token_hash = NULL,
           verification_expires_at = NULL
       WHERE verification_token_hash = $1
         AND verification_expires_at > now()
       RETURNING id`,
      [tokenHash],
    );
    if (rows.length === 0) {
      throw badRequest('This verification link is invalid or has expired.');
    }
    res.json({ verified: true });
  });

  // POST /auth/resend-verification -> 200 { sent: true }
  router.post('/resend-verification', async (req, res) => {
    const parsed = emailOnlySchema.safeParse(req.body);
    if (!parsed.success) throw fromZod(parsed.error);
    const { email: userEmail } = parsed.data;

    const verification = createOpaqueToken();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    const { rows } = await pool.query(
      `UPDATE users
       SET verification_token_hash = $2,
           verification_expires_at = $3
       WHERE email = $1
         AND email_verified = FALSE
       RETURNING name, email`,
      [userEmail, verification.hash, expiresAt],
    );
    if (rows.length > 0) {
      await sendVerificationEmail(rows[0].email as string, rows[0].name as string, verification.raw).catch((err) => {
        console.error('Failed to resend verification email:', err);
      });
    }
    res.json({ sent: true });
  });

  // POST /auth/forgot-password -> 200 { message } (only sends to verified emails)
  router.post('/forgot-password', async (req, res) => {
    const parsed = emailOnlySchema.safeParse(req.body);
    if (!parsed.success) throw fromZod(parsed.error);
    const { email: userEmail } = parsed.data;

    const reset = createOpaqueToken();
    const expiresAt = new Date(Date.now() + RESET_TTL_MS);

    const { rows } = await pool.query(
      `UPDATE users
       SET reset_token_hash = $2,
           reset_expires_at = $3
       WHERE email = $1
         AND email_verified = TRUE
       RETURNING name, email`,
      [userEmail, reset.hash, expiresAt],
    );
    if (rows.length > 0) {
      await sendResetEmail(rows[0].email as string, rows[0].name as string, reset.raw).catch((err) => {
        console.error('Failed to send reset email:', err);
      });
    }
    res.json({
      message: 'If that email is registered and verified, a password reset link has been sent.',
    });
  });

  // POST /auth/reset-password -> 200 { reset: true } | 400
  router.post('/reset-password', async (req, res) => {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) throw fromZod(parsed.error);
    const { token, newPassword } = parsed.data;

    const tokenHash = hashToken(token);
    const hash = await bcrypt.hash(newPassword, BCRYPT_COST);

    const { rows } = await pool.query(
      `UPDATE users
       SET password_hash = $2,
           reset_token_hash = NULL,
           reset_expires_at = NULL
       WHERE reset_token_hash = $1
         AND reset_expires_at > now()
       RETURNING id`,
      [tokenHash, hash],
    );
    if (rows.length === 0) {
      throw badRequest('This password reset link is invalid or has expired.');
    }
    res.json({ reset: true });
  });

  return router;
}
