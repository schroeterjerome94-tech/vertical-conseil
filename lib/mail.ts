import "server-only";

import { INFO_EMAIL } from "./constants";
import { saveDevMail } from "./dev-mailbox";

export { INFO_EMAIL };

export async function sendMail(input: {
  to?: string;
  subject: string;
  text: string;
  html?: string;
  cc?: string | string[];
  replyTo?: string;
  href?: string;
}) {
  const url = input.href
    ? `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}${input.href}`
    : "";
  if (input.to) {
    saveDevMail({
      to: input.to,
      subject: input.subject,
      url,
      body: input.text,
      replyTo: input.replyTo,
    });
  }

  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    if (!input.to) {
      throw new Error("SMTP_NOT_CONFIGURED");
    }
    return;
  }

  try {
    const nodemailer = await import("nodemailer");
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === "true" || port === 465,
      requireTLS: port === 587,
      auth: { user, pass },
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM?.trim() || INFO_EMAIL,
      to: input.to?.trim() || process.env.CONTACT_TO?.trim() || INFO_EMAIL,
      cc: input.cc,
      subject: input.subject,
      text: input.text,
      html: input.html,
      replyTo: input.replyTo,
    });
  } catch (error) {
    if (!input.to) throw error;
    console.error("[e-mail] envoi impossible", error);
  }
}
