import { config } from '@config/environment';
import logger from '@shared/utils/logger';

/**
 * Email Template Manager
 *
 * Centralized management of email templates with support for:
 * - Template rendering with variable substitution
 * - Multiple template types (welcome, verification, password-reset, etc.)
 * - Future support for file-based templates
 * - Template caching for performance
 */
export class EmailTemplateManager {
  private templateCache: Map<string, string> = new Map();

  /**
   * Get welcome email template
   */
  getWelcomeTemplate(name: string): { subject: string; html: string } {
    const subject = `Welcome to ${config.appName}`;
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 30px 20px; text-align: center; border-radius: 4px 4px 0 0; }
            .header h1 { margin: 0; font-size: 28px; }
            .content { padding: 30px; background-color: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 0 0 4px 4px; }
            .content h2 { color: #4CAF50; margin-top: 0; }
            .content p { margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
            .button { background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 20px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to ${config.appName}</h1>
            </div>
            <div class="content">
              <h2>Hello ${name}!</h2>
              <p>Thank you for registering with <strong>${config.appName}</strong>. We're excited to have you on board!</p>
              <p>You can now access all features of our platform:</p>
              <ul>
                <li>Secure authentication and authorization</li>
                <li>Complete user profile management</li>
                <li>Customizable preferences and localization</li>
              </ul>
              <p>If you have any questions, feel free to reach out to our support team.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} ${config.appName}. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    return { subject, html };
  }

  /**
   * Get email verification template
   */
  getVerificationTemplate(name: string, token: string): { subject: string; html: string } {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const verificationUrl = `${frontendUrl}/verify-email?token=${token}`;

    const subject = 'Verify Your Email Address';
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2196F3; color: white; padding: 30px 20px; text-align: center; border-radius: 4px 4px 0 0; }
            .header h1 { margin: 0; font-size: 28px; }
            .content { padding: 30px; background-color: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 0 0 4px 4px; }
            .content h2 { color: #2196F3; margin-top: 0; }
            .content p { margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
            .button { background-color: #2196F3; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 20px; font-weight: bold; }
            .warning { color: #FF9800; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Email Verification</h1>
            </div>
            <div class="content">
              <h2>Hello ${name}!</h2>
              <p>Thank you for creating an account with <strong>${config.appName}</strong>. To complete your registration, please verify your email address by clicking the button below:</p>
              <div style="text-align: center;">
                <a href="${verificationUrl}" class="button">Verify Email Address</a>
              </div>
              <p class="warning">This link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
              <p>Or copy and paste this link in your browser:</p>
              <p style="word-break: break-all; font-size: 12px; background-color: #fff; padding: 10px; border: 1px solid #e0e0e0; border-radius: 4px;">
                ${verificationUrl}
              </p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} ${config.appName}. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    return { subject, html };
  }

  /**
   * Get password reset template
   */
  getPasswordResetTemplate(name: string, token: string): { subject: string; html: string } {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

    const subject = 'Reset Your Password';
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #FF9800; color: white; padding: 30px 20px; text-align: center; border-radius: 4px 4px 0 0; }
            .header h1 { margin: 0; font-size: 28px; }
            .content { padding: 30px; background-color: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 0 0 4px 4px; }
            .content h2 { color: #FF9800; margin-top: 0; }
            .content p { margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
            .button { background-color: #FF9800; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 20px; font-weight: bold; }
            .warning { color: #d32f2f; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hello ${name}!</h2>
              <p>You requested to reset your password for your <strong>${config.appName}</strong> account. Click the button below to proceed:</p>
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset Password</a>
              </div>
              <p class="warning">This link will expire in 1 hour. If you didn't request a password reset, please ignore this email or contact support immediately.</p>
              <p>Or copy and paste this link in your browser:</p>
              <p style="word-break: break-all; font-size: 12px; background-color: #fff; padding: 10px; border: 1px solid #e0e0e0; border-radius: 4px;">
                ${resetUrl}
              </p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} ${config.appName}. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    return { subject, html };
  }

  /**
   * Render a template with variable substitution
   */
  renderTemplate(template: string, variables: Record<string, any>): string {
    let rendered = template;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      rendered = rendered.replace(regex, String(value));
    }
    return rendered;
  }

  /**
   * Cache a template for reuse
   */
  cacheTemplate(name: string, template: string): void {
    this.templateCache.set(name, template);
  }

  /**
   * Get cached template
   */
  getCachedTemplate(name: string): string | undefined {
    return this.templateCache.get(name);
  }

  /**
   * Clear template cache
   */
  clearCache(): void {
    this.templateCache.clear();
    logger.debug('Email template cache cleared');
  }
}

export default new EmailTemplateManager();
