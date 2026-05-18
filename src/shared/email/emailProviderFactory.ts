import { IEmailProvider } from './interfaces/iEmailProvider';
import { SMTPEmailProvider } from './providers/smtpEmailProvider';
import logger from '@shared/utils/logger';

/**
 * Email Provider Factory
 *
 * Creates and returns the appropriate email provider based on configuration
 * Supports:
 * - smtp: SMTP provider (Nodemailer) - for local, Gmail, and custom SMTP servers
 * - aws: AWS SES provider (future implementation)
 * - sendgrid: SendGrid provider (future implementation)
 * - mock: Mock provider for testing
 *
 * Environment variable:
 * EMAIL_PROVIDER=smtp (default), aws, sendgrid, mock
 */
export class EmailProviderFactory {
  private static provider: IEmailProvider | null = null;

  /**
   * Create or get email provider instance (singleton pattern)
   */
  static getProvider(): IEmailProvider {
    if (!this.provider) {
      this.provider = this.createProvider();
    }
    return this.provider;
  }

  /**
   * Create a new provider instance
   */
  private static createProvider(): IEmailProvider {
    // When email is disabled, use mock provider to avoid nodemailer connection attempts
    if (process.env.EMAIL_ENABLED === 'false') {
      logger.info('Email disabled (EMAIL_ENABLED=false) — using mock provider');
      return new MockEmailProvider();
    }

    const providerType = (process.env.EMAIL_PROVIDER || 'smtp').toLowerCase();

    logger.info(`Creating email provider: ${providerType}`);

    switch (providerType) {
      case 'smtp':
        return new SMTPEmailProvider();

      case 'aws':
        // AWS SES provider - to be implemented
        logger.warn('AWS SES provider not yet implemented, falling back to SMTP');
        return new SMTPEmailProvider();

      case 'sendgrid':
        // SendGrid provider - to be implemented
        logger.warn('SendGrid provider not yet implemented, falling back to SMTP');
        return new SMTPEmailProvider();

      case 'mock':
        // Mock provider for testing
        return new MockEmailProvider();

      default:
        logger.warn(`Unknown provider: ${providerType}, using SMTP`);
        return new SMTPEmailProvider();
    }
  }

  /**
   * Reset provider (useful for testing)
   */
  static resetProvider(): void {
    this.provider = null;
  }
}

/**
 * Mock Email Provider (for testing)
 */
class MockEmailProvider implements IEmailProvider {
  private sentEmails: any[] = [];

  async sendEmail(options: any): Promise<void> {
    this.sentEmails.push({
      ...options,
      sentAt: new Date(),
    });
    logger.info(`[MOCK] Email sent to ${options.to} | Subject: ${options.subject}`);
  }

  async verify(): Promise<boolean> {
    logger.info('[MOCK] Provider verified');
    return true;
  }

  getProviderName(): string {
    return 'MOCK Provider';
  }

  getSentEmails(): any[] {
    return this.sentEmails;
  }

  clearSentEmails(): void {
    this.sentEmails = [];
  }
}
