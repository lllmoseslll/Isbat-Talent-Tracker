import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  context: Record<string, string>;
}

function buildEmailHtml(template: string, context: Record<string, string>): string {
  const templates: Record<string, (ctx: Record<string, string>) => string> = {
    welcome: (ctx) => `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb;">
        <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 36px 32px 28px;">
          <p style="margin: 0 0 6px; color: rgba(255,255,255,0.75); font-size: 13px; letter-spacing: 1px; text-transform: uppercase;">TalentTracker</p>
          <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 700; line-height: 1.3;">You're in, ${ctx.name}.</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #374151; font-size: 16px; line-height: 1.7; margin: 0 0 24px;">${ctx.aiMessage}</p>
          <div style="background: #f0f7ff; border-left: 4px solid #2563eb; border-radius: 4px; padding: 16px 20px; margin-bottom: 28px;">
            <p style="margin: 0 0 8px; color: #1e40af; font-weight: 600; font-size: 14px;">What's next</p>
            <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.6;">${ctx.nextStep}</p>
          </div>
          <p style="color: #9ca3af; font-size: 13px; margin: 0;">Need help? Just reply to this email and someone from the team will get back to you.</p>
        </div>
        <div style="background: #f9fafb; padding: 20px 32px; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; color: #9ca3af; font-size: 12px;">You're receiving this because you created a TalentTracker account. If this wasn't you, you can safely ignore this email.</p>
        </div>
      </div>
    `,
    'password-reset': (ctx) => `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Reset Your Password</h2>
        <p>Hello ${ctx.name},</p>
        <p>We received a request to reset your password. Click the button below to create a new password.</p>
        <a href="${ctx.resetUrl}" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
          Reset Password
        </a>
        <p style="color: #6b7280; font-size: 14px;">This link expires in 1 hour. If you did not request a password reset, please ignore this email.</p>
      </div>
    `,
  };

  const builder = templates[template];
  return builder ? builder(context) : `<p>${context.message ?? 'No content'}</p>`;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_USER) {
    logger.warn(`Email not configured. Would send to: ${options.to} — Subject: ${options.subject}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: parseInt(env.SMTP_PORT ?? '587'),
    secure: false,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: `"TalentTracker" <${env.EMAIL_FROM ?? env.SMTP_USER}>`,
    to: options.to,
    subject: options.subject,
    html: buildEmailHtml(options.template, options.context),
  });
}
