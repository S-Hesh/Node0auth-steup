import { APP_URL } from '../utils/env';

export function verifyEmailTemplate(token: string) {
  const url = `${APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  const subject = 'Verify your Learnova email';
  const html = `
    <p>Hello,</p>
    <p>Please verify your Learnova email by clicking the link below:</p>
    <p><a href="${url}">Verify Email</a></p>
    <p>This link expires in 24 hours.</p>
  `;
  return { subject, html, url };
}
