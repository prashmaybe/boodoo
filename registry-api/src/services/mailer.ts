import nodemailer, { type Transporter } from 'nodemailer';
import { renderPasswordResetEmail } from '../templates/mail/password-reset';

const SMTP_HOST = process.env.SMTP_HOST || 'mail.pebblebenders.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE === 'true'
  : SMTP_PORT === 465;
const SMTP_USER = process.env.SMTP_USER || 'boodoo@pebblebenders.com';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || `Boodoo Registry <${SMTP_USER}>`;

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendPasswordResetEmail(to: string, resetToken: string) {
  if (!SMTP_PASS) {
    throw new Error('SMTP_PASS is not configured in environment.');
  }

  const { subject, text, html } = renderPasswordResetEmail({ resetToken });

  await getTransporter().sendMail({
    from: SMTP_FROM,
    to,
    subject,
    text,
    html,
  });
}
