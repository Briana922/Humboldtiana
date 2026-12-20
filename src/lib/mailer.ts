import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { site } from "@/lib/site";

export type MailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export type MailResult = {
  mode: "smtp" | "resend" | "outbox";
  delivered: boolean;
  outboxFile?: string;
};

export function mailConfigStatus() {
  if (process.env.SMTP_HOST) return { configured: true, provider: "SMTP" as const, host: process.env.SMTP_HOST };
  if (process.env.RESEND_API_KEY) return { configured: true, provider: "Resend" as const, host: "api.resend.com" };
  return { configured: false, provider: "Buzón local (storage/outbox)" as const, host: null };
}

/**
 * Envía correo editorial mediante SMTP (nodemailer) o API de Resend.
 * Si no hay credenciales configuradas en desarrollo, guarda el mensaje en `storage/outbox/`.
 */
export async function sendMail(input: MailInput): Promise<MailResult> {
  const from = process.env.SMTP_FROM || `${site.name} <${site.contactEmail}>`;

  if (process.env.SMTP_HOST) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true" || Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transporter.sendMail({ from, to: input.to, subject: input.subject, text: input.text, html: input.html });
    return { mode: "smtp", delivered: true };
  }

  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text, html: input.html }),
    });
    if (!res.ok) throw new Error(`Resend API error ${res.status}`);
    return { mode: "resend", delivered: true };
  }

  // Modo desarrollo: archiva en storage/outbox/
  const dir = path.join(process.cwd(), "storage", "outbox");
  await fs.mkdir(dir, { recursive: true });
  const file = `${Date.now()}-${input.to.replace(/[^a-z0-9]/gi, "_").slice(0, 32)}.json`;
  await fs.writeFile(
    path.join(dir, file),
    JSON.stringify({ timestamp: new Date().toISOString(), from, ...input }, null, 2),
    "utf8",
  );
  return { mode: "outbox", delivered: false, outboxFile: `storage/outbox/${file}` };
}
