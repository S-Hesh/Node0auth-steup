import { Router } from 'express';
import passport from 'passport';

import validate from '../middlewares/validate.middleware';
import authMiddleware from '../middlewares/auth.middleware';
import oauthCallback from '../strategies/callback.handler';

import {registerSchema,loginSchema,verifyRequestSchema,forgotPasswordSchema,resetPasswordSchema,
} from '../schemas/auth.schema';

import {
  registerCtrl,
  loginCtrl,
  logoutCtrl,
  refreshCtrl,
  meCtrl,
  requestVerifyCtrl,
  verifyEmailCtrl,
  forgotPasswordCtrl,
  resetPasswordCtrl,
} from '../controllers/auth.controller';

import { FRONTEND_ORIGIN } from '../utils/env';

const r = Router();

/* ------- Local auth ------- */
r.post('/register', validate(registerSchema), registerCtrl);
r.post('/login', validate(loginSchema), loginCtrl);
r.post('/logout', logoutCtrl);
r.post('/refresh', refreshCtrl);
r.get('/me', authMiddleware, meCtrl);

/* ------- Email verification ------- */
r.post('/verify/request', validate(verifyRequestSchema), requestVerifyCtrl); // body: { email }
r.get('/verify', verifyEmailCtrl);                                           // query: ?token=...

/* ------- Password reset ------- */
r.post('/password/forgot', validate(forgotPasswordSchema), forgotPasswordCtrl); // body: { email }
r.post('/password/reset', validate(resetPasswordSchema), resetPasswordCtrl);    // body: { token, newPassword, confirmPassword }

/* ------- OAuth ------- */
r.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);
r.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${FRONTEND_ORIGIN}/auth?error=google`,
  }),
  oauthCallback
);

r.get(
  '/linkedin',
  passport.authenticate('linkedin', { scope: ['r_emailaddress', 'r_liteprofile'], session: false })
);
r.get(
  '/linkedin/callback',
  passport.authenticate('linkedin', {
    session: false,
    failureRedirect: `${FRONTEND_ORIGIN}/auth?error=linkedin`,
  }),
  oauthCallback
);

r.get(
  '/facebook',
  passport.authenticate('facebook', { scope: ['email'], session: false })
);
r.get(
  '/facebook/callback',
  passport.authenticate('facebook', {
    session: false,
    failureRedirect: `${FRONTEND_ORIGIN}/auth?error=facebook`,
  }),
  oauthCallback
);

export default r;
