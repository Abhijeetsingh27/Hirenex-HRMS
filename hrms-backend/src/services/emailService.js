const nodemailer = require('nodemailer');

let transporter = null;

const PLACEHOLDER_PASSES = new Set(['', 'your-app-password', 'your_app_password', 'changeme']);

function isSmtpConfigured() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  return Boolean(process.env.SMTP_HOST && user && pass && !PLACEHOLDER_PASSES.has(pass));
}

function getTransporter() {
  if (transporter) return transporter;
  if (!isSmtpConfigured()) return null;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

async function sendEmail({ to, subject, html, text }) {
  const from = process.env.SMTP_FROM || 'Hirenex HR <noreply@hirenex.com>';
  const transport = getTransporter();

  if (!transport) {
    console.log('\n📧 [Email — dev mode, SMTP not configured]');
    console.log(`   To: ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Body: ${text || html?.slice(0, 200)}...\n`);
    return { success: true, mode: 'console' };
  }

  try {
    await transport.sendMail({ from, to, subject, html, text });
    return { success: true, mode: 'smtp' };
  } catch (err) {
    const msg = String(err?.message || err);
    if (msg.includes('535') || msg.includes('BadCredentials') || msg.includes('Username and Password not accepted')) {
      const hint = 'Gmail rejected SMTP login. Use a Google App Password (not your normal Gmail password) in SMTP_PASS, with 2-Step Verification enabled on the account.';
      console.error(`[Email] ${hint}`);
      throw new Error(hint);
    }
    throw err;
  }
}

function stageEmailContent({ name, jobTitle, stage, applicationRef, clientUrl }) {
  const statusUrl = `${clientUrl}/application-status`;

  const templates = {
    Shortlisted: {
      subject: `Great news — You're shortlisted for ${jobTitle}`,
      html: `<p>Hi ${name},</p><p>Congratulations! You have been <strong>shortlisted</strong> for <strong>${jobTitle}</strong> at Hirenex.</p><p>Our team will contact you soon regarding next steps.</p><p>Application ID: <strong>${applicationRef}</strong></p><p><a href="${statusUrl}">Check application status</a></p>`,
    },
    Rejected: {
      subject: `Update on your application — ${jobTitle}`,
      html: `<p>Hi ${name},</p><p>Thank you for applying for <strong>${jobTitle}</strong>. After careful review, we will not be moving forward at this time.</p><p>We encourage you to apply for future openings.</p><p>Application ID: <strong>${applicationRef}</strong></p><p><a href="${statusUrl}">Check application status</a></p>`,
    },
    'AI Screened': {
      subject: `Application received — ${jobTitle}`,
      html: `<p>Hi ${name},</p><p>Your application for <strong>${jobTitle}</strong> has been received and reviewed by our AI screening system.</p><p>Application ID: <strong>${applicationRef}</strong></p><p><a href="${statusUrl}">Check application status</a></p>`,
    },
    'Offer Sent': {
      subject: `Offer extended — ${jobTitle}`,
      html: `<p>Hi ${name},</p><p>We are pleased to extend an offer for <strong>${jobTitle}</strong>. Our HR team will share details shortly.</p><p>Application ID: <strong>${applicationRef}</strong></p>`,
    },
    Hired: {
      subject: `Welcome to Hirenex — ${jobTitle}`,
      html: `<p>Hi ${name},</p><p>Welcome aboard! You have been <strong>hired</strong> for <strong>${jobTitle}</strong>.</p><p>HR will send onboarding instructions soon.</p>`,
    },
  };

  return templates[stage] || {
    subject: `Application update — ${jobTitle}`,
    html: `<p>Hi ${name},</p><p>Your application status for <strong>${jobTitle}</strong> is now: <strong>${stage}</strong>.</p><p>Application ID: <strong>${applicationRef}</strong></p><p><a href="${statusUrl}">Check application status</a></p>`,
  };
}

async function sendStageChangeEmail(candidate, job, newStage) {
  if (!candidate?.email) return;
  const notifyStages = ['Shortlisted', 'Rejected', 'AI Screened', 'Offer Sent', 'Hired', 'Interviewed'];
  if (!notifyStages.includes(newStage)) return;

  const ref = candidate.applicationRef || candidate._id.toString().slice(-8).toUpperCase();
  const { subject, html } = stageEmailContent({
    name: candidate.name,
    jobTitle: job?.title || 'the position',
    stage: newStage,
    applicationRef: ref,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  });

  return sendEmail({ to: candidate.email, subject, html, text: html.replace(/<[^>]+>/g, '') });
}

async function sendApplicationReceivedEmail(candidate, job) {
  if (!candidate?.email) return;
  const ref = candidate.applicationRef;
  const { subject, html } = stageEmailContent({
    name: candidate.name,
    jobTitle: job.title,
    stage: 'Applied',
    applicationRef: ref,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  });

  return sendEmail({
    to: candidate.email,
    subject: `Application received — ${job.title} (Ref: ${ref})`,
    html: `<p>Hi ${candidate.name},</p><p>We received your application for <strong>${job.title}</strong>.</p><p>Your Application ID: <strong>${ref}</strong></p><p>Track status: <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/application-status">${process.env.CLIENT_URL || 'http://localhost:5173'}/application-status</a></p>`,
    text: `Application received. Ref: ${ref}`,
  });
}

module.exports = { sendEmail, sendStageChangeEmail, sendApplicationReceivedEmail };
