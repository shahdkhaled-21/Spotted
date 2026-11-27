import bcrypt from 'bcryptjs';
import { Router } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Pool } from 'pg';
import { z } from 'zod';
import type { Config } from '../config';
import { conflict, fromZod, unauthorized } from '../errors';

const BCRYPT_COST = 10;
// Compared against when the email is unknown, so "no such user" and
// "wrong password" take about the same time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address').max(254));

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    // bcrypt only uses the first 72 bytes, so reject longer passwords
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password must be at most 72 bytes'),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

/** Only what the client needs (the contract's User). Never includes the password hash. */
function publicUser(row: { id: number; name: string; email: string }) {
  return { id: row.id, name: row.name, email: row.email };
}

export function authRouter(pool: Pool, config: Config) {
  const router = Router();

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
    const { name, email, password } = parsed.data;

    const hash = await bcrypt.hash(password, BCRYPT_COST);
    try {
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email`,
        [name, email, hash],
      );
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
    const { email, password } = parsed.data;

    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [email],
    );
    const user = rows[0];
    const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) throw unauthorized('Incorrect email or password');

    res.json({ token: signToken(user.id), user: publicUser(user) });
  });

  return router;
}