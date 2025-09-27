import { APP_URL } from '../utils/env';

export function resetPasswordTemplate(token: string) {
  const url = `${APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  const subject = 'Reset your Learnova password';
  const html = `
    <p>We received a request to reset your password.</p>
    <p><a href="${url}">Reset Password</a></p>
    <p>This link expires in 30 minutes. If you didn't request this, you can safely ignore this email.</p>
  `;
  return { subject, html, url };
}
