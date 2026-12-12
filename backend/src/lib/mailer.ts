import nodemailer from 'nodemailer';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT ?? 587);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export function getAppUrl(): string {
  return (process.env.APP_URL ?? process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
}

/**
 * Sends an email via SMTP when configured; otherwise logs the message in non-production
 * so local development and automated tests work without SMTP credentials.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  const transporter = process.env.NODE_ENV === 'test' ? null : getTransporter();
  if (!transporter) {
    if (process.env.NODE_ENV !== 'test') {
      console.info(`[mailer] SMTP not configured. Email to ${message.to} — ${message.subject}\n${message.text}`);
    }
    return;
  }

  const from = process.env.EMAIL_FROM ?? process.env.SMTP_USER ?? 'no-reply@spotted.local';
  await transporter.sendMail({
    from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}
