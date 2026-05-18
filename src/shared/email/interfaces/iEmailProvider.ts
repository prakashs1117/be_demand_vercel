/**
 * Email Provider Interface
 *
 * Defines the contract for all email providers (SMTP, AWS SES, SendGrid, etc.)
 * This allows seamless switching between different email services without changing business logic
 */
export interface IEmailProvider {
  /**
   * Send an email with the specified parameters
   */
  sendEmail(options: EmailOptions): Promise<void>;

  /**
   * Verify that the provider is properly configured and can send emails
   */
  verify(): Promise<boolean>;

  /**
   * Get the provider name (for logging and debugging)
   */
  getProviderName(): string;
}

/**
 * Email options for sending emails
 */
export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: EmailAttachment[];
}

/**
 * Email attachment
 */
export interface EmailAttachment {
  filename: string;
  content?: Buffer | string;
  path?: string;
  contentType?: string;
  encoding?: string;
}

/**
 * Template rendering options
 */
export interface TemplateRenderOptions {
  [key: string]: any;
}
