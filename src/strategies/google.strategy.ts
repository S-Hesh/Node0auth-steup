import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
} from '../utils/env';

// Helpers to safely extract fields that may be missing
function pickPrimaryEmail(profile: Profile): string | undefined {
  if (Array.isArray(profile.emails)) {
    const found = profile.emails.find((e) => !!e?.value);
    return found?.value;
  }
  return undefined;
}

function pickDisplayName(profile: Profile): string | undefined {
  const nameFromParts = [profile.name?.givenName, profile.name?.familyName]
    .filter(Boolean)
    .join(' ');
  return profile.displayName ?? (nameFromParts || undefined);
}

/**
 * Only register the strategy when all env vars exist.
 * Within this block we "narrow" them to string via local consts,
 * so TypeScript stops complaining about "possibly undefined".
 */
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_CALLBACK_URL) {
  const clientID: string = GOOGLE_CLIENT_ID;
  const clientSecret: string = GOOGLE_CLIENT_SECRET;
  const callbackURL: string = GOOGLE_CALLBACK_URL;

  passport.use(
    new GoogleStrategy(
      { clientID, clientSecret, callbackURL },
      (_accessToken, _refreshToken, profile, done) => {
        const email = pickPrimaryEmail(profile); // string | undefined
        const name = pickDisplayName(profile);   // string | undefined

        // We allow email to be undefined here; the callback handler checks it and redirects if missing.
        done(null, {
          provider: 'google' as const,
          id: profile.id,
          email,
          name,
        });
      }
    )
  );
}


