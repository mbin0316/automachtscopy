import { escapeHtml } from './html';
import type { ContactPayload } from './contactSchema';

// Runtime-neutral contact helpers shared by the Express server and the Cloudflare Worker.

export const CONTACT_TO = 'foundryops@protonmail.com';
export const CONTACT_SUBJECT = 'New FoundryOps project enquiry';

function normaliseOrigin(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

export function isOriginAllowed(
  origin: string | undefined | null,
  configuredOrigins: string[],
  isProduction: boolean,
): boolean {
  if (!origin) return true;

  const originUrl = normaliseOrigin(origin);
  if (!originUrl) return false;

  const allowed = configuredOrigins
    .map(normaliseOrigin)
    .filter((url): url is URL => Boolean(url))
    .some((url) => url.origin === originUrl.origin);
  if (allowed) return true;

  if (!isProduction) {
    return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(originUrl.hostname);
  }

  return false;
}

export function buildEmail(contact: ContactPayload): { text: string; html: string } {
  const company = contact.business || 'Not provided';
  const text = [
    CONTACT_SUBJECT,
    '',
    `Name: ${contact.name}`,
    `Company: ${company}`,
    `Email: ${contact.email}`,
    `Project type: ${contact.projectType}`,
    '',
    'Message:',
    contact.message,
  ].join('\n');

  const rows = [
    ['Name', contact.name],
    ['Company', company],
    ['Email', contact.email],
    ['Project type', contact.projectType],
  ].map(([label, value]) => `
    <tr>
      <th style="padding:10px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #e5e7eb;color:#68707c;font-size:13px;">${escapeHtml(label)}</th>
      <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#20242a;font-size:14px;">${escapeHtml(value)}</td>
    </tr>`).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#20242a;">
      <div style="padding:22px 26px;background:#ec172c;color:#fff;">
        <h1 style="margin:0;font-size:22px;">New project enquiry</h1>
      </div>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;">${rows}</table>
      <div style="padding:22px 26px;border:1px solid #e5e7eb;border-top:0;">
        <h2 style="margin:0 0 10px;font-size:15px;">Message</h2>
        <p style="margin:0;white-space:pre-wrap;line-height:1.65;font-size:14px;">${escapeHtml(contact.message)}</p>
      </div>
    </div>`;

  return { text, html };
}
