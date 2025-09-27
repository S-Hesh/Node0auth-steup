import { Request, Response, NextFunction } from 'express';
import {
  register,
  login,
  logout,
  requestEmailVerification,
  verifyEmailToken,
  requestPasswordReset,
  resetPasswordWithToken,
} from '../services/auth.service';
import { clearAuthCookies, setAuthCookies } from '../utils/cookies';
import { verifyRefresh, signAccessToken } from '../utils/jwt';
import { sessionRepo } from '../repositories/session.repo';

function buildMeta(req: Request): { ip?: string; ua?: string } {
  const meta: { ip?: string; ua?: string } = {};
  if (req.ip) meta.ip = req.ip;
  const ua = req.get('user-agent');
  if (ua) meta.ua = ua;
  return meta;
}

/* -------- basic auth -------- */

export async function registerCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await register(req.body.email, req.body.password);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function loginCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, tokens } = await login(
      req.body.email,
      req.body.password,
      buildMeta(req)
    );
    setAuthCookies(res, tokens.access, tokens.refresh);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function meCtrl(req: Request, res: Response) {
  res.json({ user: req.user });
}

export async function refreshCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies['learnova_refresh'];
    if (!token) throw { status: 401, message: 'No refresh token' };

    const payload = verifyRefresh(token);
    const active = await sessionRepo.isActive(payload.jti!);
    if (!active) throw { status: 401, message: 'Session expired' };

    const access = signAccessToken({ sub: payload.sub, role: payload.role });
    res.cookie('learnova_access', access, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      domain: process.env.COOKIE_DOMAIN,
      path: '/',
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function logoutCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies['learnova_refresh'];
    if (token) {
      const { jti } = verifyRefresh(token);
      await logout(jti!);
    }
    clearAuthCookies(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/* -------- email verify & password reset -------- */

export async function requestVerifyCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const out = await requestEmailVerification(req.body.email);
    res.json(out); // in dev includes { token }
  } catch (err) {
    next(err);
  }
}

export async function verifyEmailCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const token = (req.query?.token as string | undefined) ?? '';
    if (!token) throw { status: 400, message: 'Missing token' };
    const out = await verifyEmailToken(token);
    res.json(out);
  } catch (err) {
    next(err);
  }
}

export async function forgotPasswordCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const out = await requestPasswordReset(req.body.email);
    res.json(out); // in dev includes { token }
  } catch (err) {
    next(err);
  }
}

export async function resetPasswordCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const { token, newPassword } = req.body as { token?: string; newPassword?: string };
    if (!token || !newPassword) throw { status: 400, message: 'Missing token or password' };
    const out = await resetPasswordWithToken(token, newPassword);
    res.json(out);
  } catch (err) {
    next(err);
  }
}
