// src/strategies/linkedin.strategy.ts
import passport from 'passport';
import { Strategy as LinkedInStrategy } from 'passport-linkedin-oauth2';
import type { Profile as LinkedInProfile, StrategyOption } from 'passport-linkedin-oauth2';
import {
  LINKEDIN_CLIENT_ID,
  LINKEDIN_CLIENT_SECRET,
  LINKEDIN_CALLBACK_URL,
} from '../utils/env';

// Safely pick an email if LinkedIn returns one (requires r_emailaddress scope)
function pickPrimaryEmail(profile: LinkedInProfile): string | undefined {
  const list = (profile as any)?.emails as Array<{ value?: string }> | undefined;
  if (Array.isArray(list)) {
    const found = list.find((e) => !!e?.value);
    return found?.value;
  }
  return undefined;
}

// Prefer displayName; fall back to given + family name if available
function pickDisplayName(profile: LinkedInProfile): string | undefined {
  const fromParts =
    [profile.name?.givenName, profile.name?.familyName].filter(Boolean).join(' ') || undefined;
  return profile.displayName ?? fromParts;
}

if (LINKEDIN_CLIENT_ID && LINKEDIN_CLIENT_SECRET && LINKEDIN_CALLBACK_URL) {
  const clientID: string = LINKEDIN_CLIENT_ID;
  const clientSecret: string = LINKEDIN_CLIENT_SECRET;
  const callbackURL: string = LINKEDIN_CALLBACK_URL;

  const options: StrategyOption = {
    clientID,
    clientSecret,
    callbackURL,
    scope: ['r_emailaddress', 'r_liteprofile'],
    // `state` is optional and missing in some @types versions; omit it to avoid type errors.
  };

  passport.use(
    new LinkedInStrategy(
      options,
      (
        _accessToken: string,
        _refreshToken: string,
        profile: LinkedInProfile,
        done: (error: any, user?: any, info?: any) => void
      ) => {
        const email = pickPrimaryEmail(profile);
        const name = pickDisplayName(profile);

        // Email can be missing depending on app permissions; your unified callback handles that.
        done(null, {
          provider: 'linkedin' as const,
          id: profile.id,
          email,
          name,
        });
      }
    )
  );
}
