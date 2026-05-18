import nodemailer, { Transporter } from 'nodemailer';
import { BaseEmailProvider } from './baseEmailProvider';
import { EmailOptions, IEmailProvider } from '../interfaces/iEmailProvider';
import { config } from '@config/environment';
import logger from '@shared/utils/logger';

/**
 * SMTP Email Provider
 *
 * Supports:
 * - Local SMTP servers (Ethereal, Mailhog, etc.)
 * - Gmail SMTP
 * - Custom SMTP servers
 *
 * Configuration via environment variables:
 * - EMAIL_PROVIDER=smtp
 * - EMAIL_HOST=smtp.ethereal.email
 * - EMAIL_PORT=587
 * - EMAIL_SECURE=false
 * - EMAIL_USER=your-email
 * - EMAIL_PASSWORD=your-password
 * - EMAIL_FROM=noreply@example.com
 */
export class SMTPEmailProvider extends BaseEmailProvider implements IEmailProvider {
  private transporter: Transporter;
  private connectionVerified: boolean = false;

  constructor() {
    super('SMTP Provider');
    this.transporter = this.createTransporter();
  }

  /**
   * Create Nodemailer transporter with configured SMTP settings
   */
  private createTransporter(): Transporter {
    const transportConfig = {
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.auth.user,
        pass: config.email.auth.pass,
      },
    };

    logger.debug(`[${this.providerName}] Creating transporter with config:`, {
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      user: config.email.auth.user,
    });

    return nodemailer.createTransport(transportConfig);
  }

  /**
   * Send email via SMTP
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      // Ensure from address
      options = this.ensureFromAddress(options);

      // Normalize recipients
      const recipients = this.normalizeRecipients(options.to);
      if (recipients.length === 0) {
        throw new Error('No valid recipients provided');
      }

      this.logEmailAttempt(options);

      const mailOptions = {
        from: options.from!,
        to: recipients.join(','),
        subject: options.subject,
        html: options.html,
        text: options.text,
        cc: options.cc ? (Array.isArray(options.cc) ? options.cc.join(',') : options.cc) : undefined,
        bcc: options.bcc ? (Array.isArray(options.bcc) ? options.bcc.join(',') : options.bcc) : undefined,
        replyTo: options.replyTo,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);

      this.logEmailSuccess(options);

      // For testing providers like Ethereal, log the preview URL
      if ((nodemailer as any).testAccount && (nodemailer as any).testAccount.isTestAccount(options.from!)) {
        logger.info(`[${this.providerName}] Preview URL: ${(nodemailer as any).getTestMessageUrl(info)}`);
      }
    } catch (error: any) {
      this.logEmailError(options, error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  /**
   * Verify SMTP connection
   */
  async verify(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.connectionVerified = true;
      logger.info(`[${this.providerName}] Connection verified successfully`);
      return true;
    } catch (error: any) {
      logger.warn(`[${this.providerName}] Connection verification failed: ${error.message}`);
      this.connectionVerified = false;
      return false;
    }
  }

  /**
   * Get connection status
   */
  public isConnected(): boolean {
    return this.connectionVerified;
  }
}
