// src/utils/jwt.ts
import * as jwt from 'jsonwebtoken';
import type { JwtPayload } from 'jsonwebtoken';
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  ACCESS_TOKEN_TTL_MIN,
  REFRESH_TOKEN_TTL_DAYS,
} from './env';

export type UserRole = 'USER' | 'ADMIN';

export interface AccessClaims extends JwtPayload {
  sub: string;
  role: UserRole;
}

export interface RefreshClaims extends JwtPayload {
  sub: string;
  role: UserRole;
  jti: string;
}

// TTLs as numbers (seconds)
const ACCESS_TTL_SECONDS = Math.max(1, Number(ACCESS_TOKEN_TTL_MIN) || 15) * 60;
const REFRESH_TTL_SECONDS = Math.max(1, Number(REFRESH_TOKEN_TTL_DAYS) || 30) * 24 * 60 * 60;

export function signAccessToken(payload: { sub: string; role: UserRole }): string {
  return jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL_SECONDS });
}

export function signRefreshToken(payload: { sub: string; role: UserRole; jti: string }): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL_SECONDS });
}

export function verifyAccess(token: string): AccessClaims {
  const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
  if (typeof decoded === 'string') throw new Error('Invalid JWT');
  return decoded as AccessClaims;
}

export function verifyRefresh(token: string): RefreshClaims {
  const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
  if (typeof decoded === 'string') throw new Error('Invalid JWT');
  return decoded as RefreshClaims;
}

export const refreshExpiryDate = () =>
  new Date(Date.now() + REFRESH_TTL_SECONDS * 1000);
