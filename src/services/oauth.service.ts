import { userRepo } from '../repositories/user.repo';
import { sessionRepo } from '../repositories/session.repo';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { REFRESH_TOKEN_TTL_DAYS } from '../utils/env';
import { v4 as uuid } from 'uuid';

export async function oauthLoginOrCreate(provider: string, providerAccountId: string, email: string, name?: string, meta?: { ip?: string; ua?: string }) {
  const user = await userRepo.upsertOAuthUser(provider, providerAccountId, email, name);
  const jti = uuid();
  await sessionRepo.create(user.id, jti, Number(REFRESH_TOKEN_TTL_DAYS), meta);

  const access = signAccessToken({ sub: user.id, role: user.role });
  const refresh = signRefreshToken({ sub: user.id, role: user.role, jti });
  return { user: { id: user.id, email: user.email, name: user.name, role: user.role }, tokens: { access, refresh } };
}
