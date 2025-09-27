import { Response } from 'express';
import { NODE_ENV, COOKIE_DOMAIN } from './env';

const base = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: NODE_ENV === 'production',
  domain: COOKIE_DOMAIN,
  path: '/'
};

export const setAuthCookies = (res: Response, access: string, refresh: string) => {
  res.cookie('learnova_access', access, { ...base, maxAge: 1000 * 60 * 60 }); // 1h – access JWT expires earlier
  res.cookie('learnova_refresh', refresh, { ...base, maxAge: 1000 * 60 * 60 * 24 * 60 }); // 60d
};
export const clearAuthCookies = (res: Response) => {
  res.clearCookie('learnova_access', { ...base });
  res.clearCookie('learnova_refresh', { ...base });
};
