import { IEmailProvider, EmailOptions } from '../interfaces/iEmailProvider';
import logger from '@shared/utils/logger';
import { config } from '@config/environment';

/**
 * Abstract base class for all email providers
 *
 * Provides common functionality for all email providers:
 * - Email address validation
 * - Error handling
 * - Logging
 * - From address management
 */
export abstract class BaseEmailProvider implements IEmailProvider {
  protected providerName: string;

  constructor(providerName: string) {
    this.providerName = providerName;
  }

  /**
   * Validate email address format
   */
  protected validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Ensure from address is set
   */
  protected ensureFromAddress(options: EmailOptions): EmailOptions {
    if (!options.from) {
      options.from = config.email.from;
    }
    return options;
  }

  /**
   * Normalize recipient email(s)
   */
  protected normalizeRecipients(recipient: string | string[]): string[] {
    if (Array.isArray(recipient)) {
      return recipient.filter((email) => this.validateEmail(email));
    }
    return this.validateEmail(recipient) ? [recipient] : [];
  }

  /**
   * Log email sending attempt
   */
  protected logEmailAttempt(options: EmailOptions): void {
    logger.info(`[${this.providerName}] Sending email to ${options.to} | Subject: ${options.subject}`);
  }

  /**
   * Log email sending success
   */
  protected logEmailSuccess(options: EmailOptions): void {
    logger.info(`[${this.providerName}] Email sent successfully to ${options.to}`);
  }

  /**
   * Log email sending failure
   */
  protected logEmailError(options: EmailOptions, error: any): void {
    logger.error(`[${this.providerName}] Failed to send email to ${options.to}: ${error.message}`);
  }

  /**
   * Get provider name (can be overridden)
   */
  public getProviderName(): string {
    return this.providerName;
  }

  /**
   * Abstract methods that must be implemented by subclasses
   */
  abstract sendEmail(options: EmailOptions): Promise<void>;
  abstract verify(): Promise<boolean>;
}
