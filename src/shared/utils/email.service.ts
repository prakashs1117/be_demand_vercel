import { config } from '@config/environment';
import { EmailProviderFactory } from '../email/emailProviderFactory';
import emailTemplateManager from '../email/emailTemplateManager';
import logger from './logger';

/**
 * Email Service
 *
 * Business logic layer for sending emails
 * Uses provider abstraction to support multiple email services
 * Manages email templates and content
 *
 * Features:
 * - EMAIL_ENABLED flag to enable/disable email functionality
 * - Fire-and-forget pattern (non-blocking email sending)
 * - Graceful error handling (emails don't block main flow)
 * - Provider abstraction for multi-provider support
 *
 * Usage:
 * - await emailService.sendWelcomeEmail('user@example.com', 'John Doe')
 * - await emailService.sendVerificationEmail('user@example.com', 'John Doe', 'token123')
 * - await emailService.sendPasswordResetEmail('user@example.com', 'John Doe', 'token456')
 *
 * Email is sent asynchronously (fire-and-forget):
 * - Errors are logged but don't affect the main request
 * - EMAIL_ENABLED flag allows disabling email (useful in development)
 */
class EmailService {
  /**
   * Send welcome email (fire-and-forget, non-blocking)
   */
  public async sendWelcomeEmail(to: string, name: string): Promise<void> {
    // Fire-and-forget: send email asynchronously without blocking
    this.sendEmailAsync(async () => {
      const provider = EmailProviderFactory.getProvider();
      const { subject, html } = emailTemplateManager.getWelcomeTemplate(name);

      await provider.sendEmail({
        to,
        subject,
        html,
      });

      logger.info(`Welcome email sent to ${to}`);
    }, `welcome email to ${to}`);
  }

  /**
   * Send email verification (fire-and-forget, non-blocking)
   */
  public async sendVerificationEmail(to: string, name: string, token: string): Promise<void> {
    // Fire-and-forget: send email asynchronously without blocking
    this.sendEmailAsync(async () => {
      const provider = EmailProviderFactory.getProvider();
      const { subject, html } = emailTemplateManager.getVerificationTemplate(name, token);

      await provider.sendEmail({
        to,
        subject,
        html,
      });

      logger.info(`Verification email sent to ${to}`);
    }, `verification email to ${to}`);
  }

  /**
   * Send password reset email (fire-and-forget, non-blocking)
   */
  public async sendPasswordResetEmail(to: string, name: string, token: string): Promise<void> {
    // Fire-and-forget: send email asynchronously without blocking
    this.sendEmailAsync(async () => {
      const provider = EmailProviderFactory.getProvider();
      const { subject, html } = emailTemplateManager.getPasswordResetTemplate(name, token);

      await provider.sendEmail({
        to,
        subject,
        html,
      });

      logger.info(`Password reset email sent to ${to}`);
    }, `password reset email to ${to}`);
  }

  /**
   * Send generic email (can be used for custom emails) - fire-and-forget, non-blocking
   */
  public async sendEmail(to: string, subject: string, html: string): Promise<void> {
    // Fire-and-forget: send email asynchronously without blocking
    this.sendEmailAsync(async () => {
      const provider = EmailProviderFactory.getProvider();

      await provider.sendEmail({
        to,
        subject,
        html,
      });

      logger.info(`Email sent to ${to} with subject: ${subject}`);
    }, `email to ${to} with subject: ${subject}`);
  }

  /**
   * Verify email provider connectivity
   */
  public async verifyConnection(): Promise<boolean> {
    try {
      const provider = EmailProviderFactory.getProvider();
      const isConnected = await provider.verify();

      if (isConnected) {
        logger.info(`✓ Email provider (${provider.getProviderName()}) is ready`);
      } else {
        logger.warn(`✗ Email provider (${provider.getProviderName()}) connection failed`);
      }

      return isConnected;
    } catch (error: any) {
      logger.error('Failed to verify email connection:', error.message);
      return false;
    }
  }

  /**
   * Get current provider name (useful for debugging)
   */
  public getProviderName(): string {
    const provider = EmailProviderFactory.getProvider();
    return provider.getProviderName();
  }

  /**
   * Private helper: Send email asynchronously (fire-and-forget pattern)
   *
   * This method:
   * - Checks EMAIL_ENABLED flag before sending
   * - Sends email without blocking the main request
   * - Logs success and error messages
   * - Gracefully handles errors without throwing
   *
   * @param emailFn - Async function that sends the email
   * @param description - Description of the email being sent (for logging)
   */
  private sendEmailAsync(emailFn: () => Promise<void>, description: string): void {
    // Check if email is enabled
    if (!config.email.enabled) {
      logger.info(`Email disabled - skipping ${description}`);
      return;
    }

    // Send email asynchronously without blocking (fire-and-forget)
    setImmediate(() => {
      emailFn().catch((error: any) => {
        logger.error(`Failed to send ${description}:`, error.message);
        // Don't re-throw - this is fire-and-forget pattern
        // Email errors should not block the main application flow
      });
    });
  }

  /**
   * Check if email functionality is enabled
   * Useful for conditional email features in the application
   */
  public isEmailEnabled(): boolean {
    return config.email.enabled;
  }
}

export default new EmailService();
