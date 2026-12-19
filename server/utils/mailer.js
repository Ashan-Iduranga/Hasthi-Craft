const { Resend } = require('resend');

// Sends email through Resend (https://resend.com, free plan).
// Without RESEND_API_KEY (e.g. while developing) nothing is sent: the email is
// printed in the server console instead, so the reset flow can still be tried.
const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

// onboarding@resend.dev works without your own domain, but then Resend only
// delivers to the email address of your Resend account.
const FROM = process.env.MAIL_FROM || 'Hasthi Crafts <onboarding@resend.dev>';

// attachments: optional [{ filename, content: Buffer }] (e.g. the PDF invoice)
async function sendEmail({ to, subject, html, text, attachments }) {
  if (!resend) {
    // On a live site the logs are kept by the host: never write codes or addresses there
    if (process.env.NODE_ENV === 'production') {
      console.warn(`[email not sent: RESEND_API_KEY is not set] "${subject}"`);
      return;
    }
    const files = attachments?.length ? `\nAttachments: ${attachments.map((a) => a.filename).join(', ')}` : '';
    console.log(`\n[email not sent: RESEND_API_KEY is not set]\nTo: ${to}\nSubject: ${subject}${files}\n${text}\n`);
    return;
  }
  const { error } = await resend.emails.send({ from: FROM, to: [to], subject, html, text, attachments });
  if (error) throw new Error(`Resend: ${error.message}`);
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// The "Forgot password" email: plain, readable in any mail app
function resetCodeEmail({ name, code, minutes }) {
  const firstName = name.split(' ')[0];
  const text = [
    `Hi ${firstName},`,
    '',
    `Your Hasthi Crafts password reset code is: ${code}`,
    '',
    `It works for ${minutes} minutes. If you didn't ask to reset your password, you can ignore this email: your password stays the same.`,
  ].join('\n');

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#2b2118;max-width:480px;margin:0 auto;padding:24px">
    <p style="font-size:20px;font-weight:bold;margin:0 0 16px">Hasthi Crafts</p>
    <p style="font-size:16px;margin:0 0 16px">Hi ${escapeHtml(firstName)},</p>
    <p style="font-size:16px;margin:0 0 12px">Your password reset code is:</p>
    <p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:0 0 16px;padding:12px 16px;background:#f5ede3;border-radius:8px;text-align:center">${code}</p>
    <p style="font-size:14px;color:#5c4f44;margin:0">It works for ${minutes} minutes. If you didn't ask to reset your password, you can ignore this email: your password stays the same.</p>
  </div>`;

  return { subject: 'Your Hasthi Crafts password reset code', html, text };
}

module.exports = { sendEmail, resetCodeEmail, escapeHtml };
