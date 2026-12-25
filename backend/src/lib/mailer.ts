import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env";
import { logger } from "./logger";

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/** Mail "sent" while SMTP isn't set up (development and tests), newest last. */
export const devOutbox: Mail[] = [];

let transporter: Transporter | null = null;

/** True when email can really be delivered, or a local stand-in is fine (not production). */
export function canSendMail() {
  return Boolean(env.SMTP_HOST) || !env.isProduction;
}

export async function sendMail(mail: Mail) {
  if (!env.SMTP_HOST) {
    if (env.isProduction) throw new Error("SMTP_HOST is not set");
    devOutbox.push(mail);
    if (devOutbox.length > 50) devOutbox.shift();
    // Development only: lets you finish a reset without a mail server.
    logger.info({ to: mail.to, subject: mail.subject }, `Email (not sent, no SMTP_HOST):\n${mail.text}`);
    return;
  }
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  await transporter.sendMail({ from: env.MAIL_FROM || env.SMTP_USER, ...mail });
}
