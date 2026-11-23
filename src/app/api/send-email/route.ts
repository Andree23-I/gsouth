import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { to, subject, message, companyName } = body;

    if (!to || !subject || !message) {
      return NextResponse.json(
        { error: 'Destinatario, oggetto e messaggio sono obbligatori.' },
        { status: 400 }
      );
    }

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT) || 465;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.EMAIL_FROM || user || 'postmaster@southdvstudio.eu';

    // If SMTP is not yet configured in env variables
    if (!host || !user || !pass) {
      return NextResponse.json(
        {
          success: false,
          code: 'SMTP_NOT_CONFIGURED',
          message:
            'Parametri SMTP non configurati (SMTP_HOST, SMTP_USER, SMTP_PASS in .env.local o Vercel). Puoi comunque usare i tasti "Apri in Gmail" o "Client Email predefinito".',
        },
        { status: 200 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
      tls: {
        // Compatibilità handshake per server Aruba
        rejectUnauthorized: false,
      },
    });

    const htmlContent = `
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #0f172a; }
    .container { max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
    .header { background: #090a0c; color: #ffffff; padding: 24px; border-bottom: 3px solid #1c9cf0; }
    .brand { font-size: 18px; font-weight: 900; letter-spacing: -0.5px; }
    .brand span { color: #1c9cf0; }
    .content { padding: 28px; font-size: 15px; line-height: 1.6; color: #334155; white-space: pre-wrap; }
    .footer { padding: 20px; font-size: 12px; color: #64748b; background: #f8fafc; text-align: center; border-top: 1px solid #e2e8f0; }
    .btn { display: inline-block; background: #1c9cf0; color: #ffffff !important; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 700; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">southdv<span>.studio</span></div>
    </div>
    <div class="content">${message}</div>
    <div class="footer">
      <p style="margin: 0 0 6px 0;"><strong>southdv.studio</strong> — Web Design & Sviluppo Moderno ad Alte Prestazioni</p>
      <p style="margin: 0;">Salerno • <a href="https://southdvstudio.eu" style="color: #1c9cf0; text-decoration: none;">southdvstudio.eu</a></p>
    </div>
  </div>
</body>
</html>
    `;

    await transporter.sendMail({
      from: `"southdv.studio" <${from}>`,
      to,
      subject,
      text: message,
      html: htmlContent,
    });

    return NextResponse.json({
      success: true,
      message: `Email inviata con successo a ${to}!`,
    });
  } catch (error: any) {
    console.error('Email API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Errore durante l\'invio dell\'email',
      },
      { status: 500 }
    );
  }
}
