type ContactEmail = { name: string; email: string; topic: string; message: string; receivedAt: Date };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

/** Pure renderer: callers supply the receipt time for deterministic previews/tests. */
export function renderContactEmail({ name, email, topic, message, receivedAt }: ContactEmail) {
  const subject = `Nieuw bericht van ${name} — ${topic || 'Contactformulier'}`.replace(/[\x00-\x1f\x7f-\x9f]/g, '');
  const timestamp = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam', dateStyle: 'long', timeStyle: 'short',
  }).format(receivedAt);
  const mailto = `mailto:${encodeURIComponent(email)}`;
  const replyHref = escapeHtml(`${mailto}?subject=${encodeURIComponent(`Re: ${topic || 'Contactformulier'}`)}`);
  const text = `Nieuw bericht via het contactformulier\n\nNaam: ${name}\nE-mail: ${email}\nOnderwerp: ${topic || 'Contactformulier'}\n\n${message}\n\nOntvangen: ${timestamp} (Europe/Amsterdam)\nAntwoorden gaat naar de bezoeker: ${email}`;
  const html = `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nieuw contactbericht</title></head>
<body style="margin:0;padding:0;background-color:#f2eff2;color:#292329;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f2eff2;"><tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;table-layout:fixed;background-color:#ffffff;">
<tr><td style="padding:28px 24px;background-color:#1a1919;border-top:6px solid #c42f7a;">
<p style="margin:0 0 20px;font-size:13px;font-weight:bold;letter-spacing:2px;color:#efa2c8;">BRIANKEETMAN.NL</p>
<h1 style="margin:0;font-family:'Bebas Neue',Impact,'Arial Narrow Bold',sans-serif;font-size:34px;line-height:1.15;font-weight:normal;color:#fdf2ff;">Nieuw bericht via<br>het contactformulier</h1>
</td></tr>
<tr><td style="padding:28px 24px 20px;overflow-wrap:anywhere;word-break:break-word;">
<p style="margin:0 0 8px;font-size:12px;letter-spacing:2px;font-weight:bold;color:#756775;">VAN</p>
<p style="margin:0 0 8px;font-size:24px;line-height:1.3;font-weight:bold;">${escapeHtml(name)}</p>
<p style="margin:0 0 20px;font-size:16px;line-height:1.6;"><a href="${escapeHtml(mailto)}" style="color:#a62365;text-decoration:underline;">${escapeHtml(email)}</a></p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:6px 12px;background-color:#f9e8f0;color:#93255b;border-radius:20px;font-size:13px;font-weight:bold;">${escapeHtml(topic || 'Contactformulier')}</td></tr></table>
</td></tr>
<tr><td style="padding:0 24px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="table-layout:fixed;"><tr><td style="padding:20px;border-left:3px solid #c42f7a;background-color:#f7f4f6;font-size:16px;line-height:1.75;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>')}</td></tr></table>
</td></tr>
<tr><td style="padding:28px 24px 32px;">
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${replyHref}" style="height:52px;v-text-anchor:middle;width:200px;" arcsize="50%" stroke="f" fillcolor="#c42f7a"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">Beantwoord</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="${replyHref}" style="display:inline-block;background-color:#c42f7a;border:1px solid #c42f7a;border-radius:26px;padding:15px 32px;color:#ffffff;font-size:16px;line-height:20px;font-weight:bold;text-align:center;text-decoration:none;mso-hide:all;">Beantwoord</a><!--<![endif]-->
</td></tr>
<tr><td style="padding:24px;border-top:1px solid #e6dfe4;background-color:#fcfafb;font-size:13px;line-height:1.7;color:#6b5c68;">
<p style="margin:0 0 8px;">Ontvangen op ${escapeHtml(timestamp)}<br>Europe/Amsterdam</p>
<p style="margin:0;">Als je deze e-mail beantwoordt, gaat je antwoord rechtstreeks naar de bezoeker.</p>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return { subject, html, text };
}
