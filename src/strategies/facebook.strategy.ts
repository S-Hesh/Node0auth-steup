import passport from 'passport';
import { Strategy as FacebookStrategy, Profile } from 'passport-facebook';
import { FACEBOOK_CLIENT_ID, FACEBOOK_CLIENT_SECRET, FACEBOOK_CALLBACK_URL } from '../utils/env';

if (FACEBOOK_CLIENT_ID && FACEBOOK_CLIENT_SECRET && FACEBOOK_CALLBACK_URL) {
  passport.use(new FacebookStrategy({
    clientID: FACEBOOK_CLIENT_ID,
    clientSecret: FACEBOOK_CLIENT_SECRET,
    callbackURL: FACEBOOK_CALLBACK_URL,
    profileFields: ['id','displayName','emails']
  }, (_accessToken: string, _refreshToken: string, profile: Profile, done) => {
    done(null, {
      provider: 'facebook',
      id: profile.id,
      email: profile.emails?.[0]?.value,
      name: profile.displayName
    });
  }));
}
