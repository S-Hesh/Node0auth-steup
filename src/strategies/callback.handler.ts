import { Request, Response } from 'express';
import { oauthLoginOrCreate } from '../services/oauth.service';
import { FRONTEND_ORIGIN } from '../utils/env';
import { setAuthCookies } from '../utils/cookies';

function buildMeta(req: Request): { ip?: string; ua?: string } {
  const meta: { ip?: string; ua?: string } = {};
  if (req.ip) meta.ip = req.ip;
  const ua = req.get('user-agent');
  if (ua) meta.ua = ua;
  return meta;
}

export default async function oauthCallback(req: Request, res: Response) {
  const oauthUser = req.user as any; // { provider, id, email, name }
  if (!oauthUser?.email) {
    return res.redirect(`${FRONTEND_ORIGIN}/auth?error=no_email_from_provider`);
  }

  const { user, tokens } = await oauthLoginOrCreate(
    oauthUser.provider,
    oauthUser.id,
    oauthUser.email,
    oauthUser.name,
    buildMeta(req)
  );

  setAuthCookies(res, tokens.access, tokens.refresh);
  return res.redirect(`${FRONTEND_ORIGIN}/auth/callback`);
}
