import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

type Enquiry = {
  name?: string;
  business?: string;
  email?: string;
  country?: string;
  service?: string;
  message?: string;
  website?: string;
};

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

export async function POST(request: Request) {
  let body: Enquiry;

  try {
    body = (await request.json()) as Enquiry;
  } catch {
    return NextResponse.json({ error: 'Please submit the form again.' }, { status: 400 });
  }

  // Quietly accept honeypot submissions without sending email.
  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 120);
  const business = clean(body.business, 160);
  const email = clean(body.email, 254);
  const country = clean(body.country, 100);
  const service = clean(body.service, 120);
  const message = clean(body.message, 3000);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || !business || !validEmail || !country || !service) {
    return NextResponse.json(
      { error: 'Please complete all required fields with a valid email address.' },
      { status: 400 },
    );
  }

  const sender = process.env.SMTP_USER;
  const password = process.env.SMTP_PASS;
  const recipient = process.env.CONTACT_TO_EMAIL || 'info@limoeaze.com';

  if (!sender || !password) {
    console.error('Contact form email is not configured: SMTP_USER or SMTP_PASS is missing.');
    return NextResponse.json(
      { error: 'Our enquiry form is temporarily unavailable. Please email info@limoeaze.com directly.' },
      { status: 503 },
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.titan.email',
      port: Number(process.env.SMTP_PORT || 465),
      secure: true,
      auth: { user: sender, pass: password },
    });

    await transporter.sendMail({
      from: { name: 'Limo Eaze Website', address: sender },
      to: recipient,
      replyTo: email,
      subject: `New website enquiry — ${name}`,
      text: [
        'A new enquiry was submitted through the Limo Eaze website.',
        '',
        `Name: ${name}`,
        `Business: ${business}`,
        `Work email: ${email}`,
        `Country: ${country}`,
        `Support required: ${service}`,
        '',
        'About the operation:',
        message || 'Not provided',
      ].join('\n'),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact form email delivery failed:', error);
    return NextResponse.json(
      { error: 'We could not send your enquiry just now. Please try again or email info@limoeaze.com.' },
      { status: 502 },
    );
  }
}
