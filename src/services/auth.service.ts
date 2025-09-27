import argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';
import { v4 as uuid } from 'uuid';

import { userRepo } from '../repositories/user.repo';
import { sessionRepo } from '../repositories/session.repo';
import { tokenRepo, TokenTypeValues } from '../repositories/token.repo';

import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { REFRESH_TOKEN_TTL_DAYS, DEV_RETURN_TOKENS } from '../utils/env';
import { sendMail } from '../utils/mailer';
import { verifyEmailTemplate } from '../emails/verifyEmail';
import { resetPasswordTemplate } from '../emails/resetPassword';

const prisma = new PrismaClient();

/** Create a new local user (email/password). */
export async function register(email: string, password: string) {
  const existing = await userRepo.findByEmail(email);
  if (existing) throw { status: 409, message: 'Email already registered' };

  const hashed = await argon2.hash(password);
  const user = await userRepo.createLocal(email, hashed);
  return sanitize(user);
}

/** Password login: verifies, creates a refresh session, returns access+refresh tokens. */
export async function login(
  email: string,
  password: string,
  meta?: { ip?: string; ua?: string }
) {
  const user = await userRepo.findByEmail(email);
  if (!user || !user.password) throw { status: 401, message: 'Invalid credentials' };

  const ok = await argon2.verify(user.password, password);
  if (!ok) throw { status: 401, message: 'Invalid credentials' };

  const jti = uuid();
  await sessionRepo.create(user.id, jti, Number(REFRESH_TOKEN_TTL_DAYS), meta);

  const access = signAccessToken({ sub: user.id, role: user.role });
  const refresh = signRefreshToken({ sub: user.id, role: user.role, jti });

  return { user: sanitize(user), tokens: { access, refresh } };
}

/** Revoke a refresh session by JTI. */
export async function logout(jti: string) {
  await sessionRepo.revokeByJti(jti);
}

/* ===========================
   Email verification & reset
   =========================== */

function addMinutes(d: Date, mins: number) {
  return new Date(d.getTime() + mins * 60 * 1000);
}
function addHours(d: Date, hrs: number) {
  return new Date(d.getTime() + hrs * 60 * 60 * 1000);
}

/** Start email verification flow (idempotent). Sends email; returns token in dev if enabled. */
export async function requestEmailVerification(email: string) {
  const user = await userRepo.findByEmail(email);
  if (!user) return { ok: true };            // avoid user enumeration
  if (user.emailVerified) return { ok: true };

  const token = uuid().replace(/-/g, '');
  await tokenRepo.create(
    user.id,
    TokenTypeValues.EMAIL_VERIFY,
    token,
    addHours(new Date(), 24)
  );

  const { subject, html } = verifyEmailTemplate(token);
  try { await sendMail(email, subject, html); } catch (e) { console.error('mail verify error', e); }

  return DEV_RETURN_TOKENS ? { ok: true, token } : { ok: true };
}

/** Complete email verification with token. */
export async function verifyEmailToken(token: string) {
  const row = await tokenRepo.find(TokenTypeValues.EMAIL_VERIFY, token);
  if (!row || row.expiresAt < new Date()) {
    throw { status: 400, message: 'Invalid or expired token' };
  }

  await prisma.user.update({
    where: { id: row.userId! },
    data: { emailVerified: new Date() },
  });

  await tokenRepo.delete(row.id);
  return { ok: true };
}

/** Start password reset flow (idempotent). Sends email; returns token in dev if enabled. */
export async function requestPasswordReset(email: string) {
  const user = await userRepo.findByEmail(email);
  if (!user) return { ok: true };            // avoid user enumeration

  const token = uuid().replace(/-/g, '');
  await tokenRepo.create(
    user.id,
    TokenTypeValues.PASSWORD_RESET,
    token,
    addMinutes(new Date(), 30)
  );

  const { subject, html } = resetPasswordTemplate(token);
  try { await sendMail(email, subject, html); } catch (e) { console.error('mail reset error', e); }

  return DEV_RETURN_TOKENS ? { ok: true, token } : { ok: true };
}

/** Complete password reset with token + new password. */
export async function resetPasswordWithToken(token: string, newPassword: string) {
  const row = await tokenRepo.find(TokenTypeValues.PASSWORD_RESET, token);
  if (!row || row.expiresAt < new Date()) {
    throw { status: 400, message: 'Invalid or expired token' };
  }

  const hashed = await argon2.hash(newPassword);
  await prisma.user.update({
    where: { id: row.userId! },
    data: { password: hashed },
  });

  await tokenRepo.delete(row.id);
  return { ok: true };
}

/* -------- helpers -------- */
function sanitize(u: any) {
  const { password, ...rest } = u;
  return rest;
}
