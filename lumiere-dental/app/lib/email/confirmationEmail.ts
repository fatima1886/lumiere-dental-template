import { clinic, formatAddress } from "@/config/clinic";

/**
 * Builds the appointment confirmation email (HTML + plain text).
 * It has no secrets and does no sending, so it is safe to preview or test.
 *
 * The HTML uses tables and inline styles on purpose: that is what works in
 * Gmail, Outlook and Apple Mail. The small <style> block makes it fit phones.
 */

export type ConfirmationEmailInput = {
  patientName: string;
  treatmentName: string;
  dentistName: string | null;
  dentistTitle: string | null;
  durationMinutes: number | null;
  dateText: string; // e.g. "Monday, December 14, 2026"
  timeText: string; // e.g. "10:30 AM CST"
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Only real http(s) links are allowed in the email. */
function safeUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : "";
}

/** "(555) 010-2030" -> "5550102030" for a tap-to-call link. */
function phoneDigits(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export function buildConfirmationEmail(input: ConfirmationEmailInput) {
  const { brand } = clinic;
  const firstName = input.patientName.trim().split(/\s+/)[0] || "there";
  const dentist = input.dentistName
    ? input.dentistTitle
      ? `${input.dentistName}, ${input.dentistTitle}`
      : input.dentistName
    : null;
  const address = formatAddress();
  const site = safeUrl(clinic.siteUrl);
  const logo = safeUrl(clinic.outgoingEmail.logoUrl);
  const social = [
    { label: "Facebook", url: safeUrl(clinic.social.facebook) },
    { label: "Instagram", url: safeUrl(clinic.social.instagram) },
  ].filter((item) => item.url);

  const subject = `Appointment confirmed: ${input.treatmentName}, ${input.dateText}`;
  const preheader = `Your ${input.treatmentName} appointment on ${input.dateText} at ${input.timeText} is confirmed.`;

  /* ---------- Plain-text version ---------- */

  const textLines = [
    `${clinic.name}`,
    "",
    `Hi ${firstName},`,
    "",
    "Good news! Your appointment is confirmed.",
    "",
    `Treatment: ${input.treatmentName}`,
    `Date:      ${input.dateText}`,
    `Time:      ${input.timeText}`,
    ...(dentist ? [`Dentist:   ${dentist}`] : []),
    ...(input.durationMinutes ? [`Duration:  about ${input.durationMinutes} minutes`] : []),
    "",
    `Where: ${clinic.name}, ${address}`,
    "",
    `Need to change or cancel? Please call us on ${clinic.phone}`,
    `or email ${clinic.email}.`,
    "",
    "We look forward to seeing you.",
    "",
    `${clinic.name}`,
    `${clinic.phone}  |  ${clinic.email}`,
    ...(site ? [site] : []),
    ...social.map((item) => `${item.label}: ${item.url}`),
  ];
  const text = textLines.join("\n");

  /* ---------- HTML version ---------- */

  const detailRow = (label: string, value: string, last = false) => `
    <tr>
      <td style="padding:12px 0;${last ? "" : `border-bottom:1px solid ${brand.line};`}font-size:13px;color:${brand.muted};width:36%;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:12px 0;${last ? "" : `border-bottom:1px solid ${brand.line};`}font-size:15px;font-weight:600;color:${brand.ink};vertical-align:top;">${escapeHtml(value)}</td>
    </tr>`;

  const details: [string, string][] = [
    ["Treatment", input.treatmentName],
    ["Date", input.dateText],
    ["Time", input.timeText],
  ];
  if (dentist) details.push(["Dentist", dentist]);
  if (input.durationMinutes) details.push(["Duration", `About ${input.durationMinutes} minutes`]);

  const detailsHtml = details
    .map(([label, value], index) => detailRow(label, value, index === details.length - 1))
    .join("");

  const header = logo
    ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(clinic.name)}" height="40" style="display:block;height:40px;width:auto;border:0;">`
    : `<span style="font-size:22px;font-weight:700;letter-spacing:0.5px;color:#ffffff;">${escapeHtml(clinic.name)}</span>`;

  const socialHtml = social.length
    ? `<p style="margin:12px 0 0;font-size:13px;">${social
        .map(
          (item) =>
            `<a href="${escapeHtml(item.url)}" style="color:${brand.primaryDark};text-decoration:underline;">${escapeHtml(item.label)}</a>`,
        )
        .join(" &nbsp;·&nbsp; ")}</p>`
    : "";

  const siteHtml = site
    ? `<a href="${escapeHtml(site)}" style="color:${brand.primaryDark};text-decoration:underline;">${escapeHtml(site.replace(/^https?:\/\//i, ""))}</a>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>${escapeHtml(subject)}</title>
<style>
  @media only screen and (max-width: 620px) {
    .container { width: 100% !important; }
    .pad { padding-left: 20px !important; padding-right: 20px !important; }
    .h1 { font-size: 24px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${brand.surface};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${brand.surface};">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${brand.surface};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${brand.line};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">

          <tr>
            <td class="pad" style="background:${brand.primary};padding:24px 36px;">${header}</td>
          </tr>

          <tr>
            <td class="pad" style="padding:36px 36px 8px;">
              <p style="margin:0 0 8px;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${brand.primary};">Appointment confirmed</p>
              <h1 class="h1" style="margin:0;font-size:28px;line-height:1.25;font-weight:700;color:${brand.ink};">See you soon, ${escapeHtml(firstName)}!</h1>
              <p style="margin:16px 0 0;font-size:16px;line-height:1.6;color:${brand.muted};">Thank you for booking with ${escapeHtml(clinic.name)}. We are happy to confirm your appointment. Here are your details:</p>
            </td>
          </tr>

          <tr>
            <td class="pad" style="padding:20px 36px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${brand.soft};border-radius:12px;">
                <tr>
                  <td style="padding:8px 24px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detailsHtml}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="pad" style="padding:20px 36px 0;">
              <p style="margin:0;font-size:13px;font-weight:700;color:${brand.ink};">Where to find us</p>
              <p style="margin:4px 0 0;font-size:15px;line-height:1.5;color:${brand.muted};">${escapeHtml(clinic.name)}<br>${escapeHtml(address)}</p>
            </td>
          </tr>

          <tr>
            <td class="pad" style="padding:24px 36px 8px;">
              <p style="margin:0;font-size:15px;line-height:1.6;color:${brand.muted};">Need to change or cancel? Please call us as soon as you can, so someone else can use your time.</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px;">
                <tr>
                  <td style="background:${brand.primary};border-radius:999px;">
                    <a href="tel:${escapeHtml(phoneDigits(clinic.phone))}" style="display:inline-block;padding:13px 28px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">Call ${escapeHtml(clinic.phone)}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="pad" style="padding:32px 36px 36px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${brand.line};">
                <tr>
                  <td style="padding-top:20px;font-size:13px;line-height:1.6;color:${brand.muted};">
                    <strong style="color:${brand.ink};">${escapeHtml(clinic.name)}</strong><br>
                    ${escapeHtml(clinic.phone)} &nbsp;·&nbsp; <a href="mailto:${escapeHtml(clinic.email)}" style="color:${brand.primaryDark};text-decoration:underline;">${escapeHtml(clinic.email)}</a>${siteHtml ? `<br>${siteHtml}` : ""}
                    ${socialHtml}
                    <p style="margin:16px 0 0;font-size:12px;color:${brand.muted};">You are receiving this email because an appointment was booked with ${escapeHtml(clinic.name)} using this email address.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}