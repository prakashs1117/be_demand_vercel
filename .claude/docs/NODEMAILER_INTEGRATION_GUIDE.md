# Nodemailer Integration Guide

## Overview

This guide explains the new email integration system with provider abstraction. The system is designed to work locally with minimal setup and supports future integration with third-party email services like AWS SES, SendGrid, and others.

## Architecture

### Provider Pattern

The email system uses a **Strategy Pattern** with a factory for creating email providers. This allows seamless switching between different email services without changing business logic.

```
EmailService (Business Logic)
    ↓
EmailProviderFactory (Creates providers)
    ↓
IEmailProvider (Interface)
    ├── SMTPEmailProvider (Local/Gmail/Custom SMTP)
    ├── AWSEmailProvider (AWS SES) - Future
    ├── SendGridEmailProvider (SendGrid) - Future
    └── MockEmailProvider (Testing)
```

### Components

1. **IEmailProvider** (`src/shared/email/interfaces/IEmailProvider.ts`)
   - Defines the contract for all email providers
   - Methods: `sendEmail()`, `verify()`, `getProviderName()`

2. **BaseEmailProvider** (`src/shared/email/providers/BaseEmailProvider.ts`)
   - Abstract base class with common functionality
   - Email validation, logging, recipient normalization

3. **SMTPEmailProvider** (`src/shared/email/providers/SMTPEmailProvider.ts`)
   - Nodemailer-based provider for SMTP servers
   - Supports local, Gmail, and custom SMTP servers
   - Connection verification and preview URLs

4. **EmailTemplateManager** (`src/shared/email/EmailTemplateManager.ts`)
   - Centralized email template management
   - Templates: Welcome, Verification, Password Reset
   - Variable interpolation and caching support

5. **EmailProviderFactory** (`src/shared/email/EmailProviderFactory.ts`)
   - Creates appropriate provider based on `EMAIL_PROVIDER` env variable
   - Singleton pattern for provider instance
   - Fallback to SMTP if provider not available

6. **EmailService** (`src/shared/utils/email.service.ts`)
   - High-level API for sending emails
   - Methods: `sendWelcomeEmail()`, `sendVerificationEmail()`, `sendPasswordResetEmail()`, `sendEmail()`
   - Uses provider abstraction transparently

## Setup Instructions

### 1. Local Development (Ethereal Email)

**Ethereal Email** is a free testing service that requires no credit card or API key.

#### Step 1: Generate Ethereal Credentials

```bash
# Visit https://ethereal.email
# Click "Create Ethereal Account"
# Copy your email and password
```

#### Step 2: Update `.env.dev`

```env
EMAIL_PROVIDER=smtp
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-ethereal-email@ethereal.email
EMAIL_PASSWORD=your-ethereal-password
EMAIL_FROM=noreply@localhost.com
```

#### Step 3: Test Email Sending

```bash
npm run dev

# In another terminal, test with:
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "test@example.com",
    "password": "Password123",
    "confirmPassword": "Password123",
    "firstName": "John",
    "lastName": "Doe"
  }'

# The response will include a preview URL to view the sent email
# Check logs for: "[SMTP Provider] Preview URL: ..."
```

### 2. Gmail SMTP (Alternative)

If you prefer using Gmail:

#### Step 1: Generate App Password

1. Go to https://myaccount.google.com/security
2. Enable 2-step verification
3. Generate "App password" for Mail
4. Copy the 16-character password

#### Step 2: Update `.env.dev`

```env
EMAIL_PROVIDER=smtp
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM=your-email@gmail.com
```

### 3. Production (AWS SES)

For production, use AWS SES for higher reliability and better deliverability.

#### Step 1: Set Up AWS SES

1. Go to AWS SES console
2. Verify your email/domain
3. Create SMTP credentials
4. Get access key and secret key

#### Step 2: Update `.env.prod`

```env
EMAIL_PROVIDER=aws
AWS_SES_REGION=us-east-1
AWS_SES_ACCESS_KEY=your-access-key
AWS_SES_SECRET_KEY=your-secret-key
EMAIL_FROM=noreply@yourdomain.com
```

#### Step 3: Implement AWS Provider (Future)

Create `src/shared/email/providers/AWSEmailProvider.ts`:

```typescript
import { BaseEmailProvider } from './BaseEmailProvider';
import { EmailOptions, IEmailProvider } from '../interfaces/IEmailProvider';
import AWS from 'aws-sdk';

export class AWSEmailProvider extends BaseEmailProvider implements IEmailProvider {
  private ses: AWS.SES;

  constructor() {
    super('AWS SES Provider');
    this.ses = new AWS.SES({
      region: process.env.AWS_SES_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_SES_ACCESS_KEY,
      secretAccessKey: process.env.AWS_SES_SECRET_KEY,
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    // Implementation here
  }

  async verify(): Promise<boolean> {
    // Implementation here
  }
}
```

## Usage

### Sending Emails

The `EmailService` is already integrated with authentication flows:

```typescript
import emailService from '@shared/utils/email.service';

// Send welcome email (automatically called on registration)
await emailService.sendWelcomeEmail('user@example.com', 'John Doe');

// Send verification email (automatically called on registration)
await emailService.sendVerificationEmail(
  'user@example.com',
  'John Doe',
  'verification-token'
);

// Send password reset email
await emailService.sendPasswordResetEmail(
  'user@example.com',
  'John Doe',
  'reset-token'
);

// Send custom email
await emailService.sendEmail(
  'user@example.com',
  'Custom Subject',
  '<h1>Custom HTML Content</h1>'
);
```

### Testing Email Sending

Use the test scripts provided:

```bash
# Test registration and welcome email
bash /tmp/test_new_user_profile.sh

# Test login and profile retrieval
bash /tmp/test_jane_profile.sh

# Test complete user flow
bash /tmp/test_complete_profile.sh
```

## Email Templates

Templates are managed by `EmailTemplateManager` and include:

### 1. Welcome Email
- Sent on successful registration
- Contains welcome message and app features

### 2. Verification Email
- Sent on registration
- Contains verification link (expires in 24 hours)
- Link format: `{FRONTEND_URL}/verify-email?token={token}`

### 3. Password Reset Email
- Sent on password reset request
- Contains reset link (expires in 1 hour)
- Link format: `{FRONTEND_URL}/reset-password?token={token}`

### Customizing Templates

Edit `src/shared/email/EmailTemplateManager.ts`:

```typescript
getWelcomeTemplate(name: string): { subject: string; html: string } {
  const subject = `Welcome to ${config.appName}`;
  const html = `
    <!-- Your custom HTML here -->
    <h1>Hello ${name}!</h1>
  `;
  return { subject, html };
}
```

## Configuration Reference

### Environment Variables

```
EMAIL_PROVIDER          # Provider type: smtp, aws, sendgrid, mock (default: smtp)
EMAIL_SERVICE           # Service name (default: gmail)
EMAIL_HOST              # SMTP host (required)
EMAIL_PORT              # SMTP port (default: 587)
EMAIL_SECURE            # Use TLS (default: false)
EMAIL_USER              # SMTP username (required)
EMAIL_PASSWORD          # SMTP password (required)
EMAIL_FROM              # From email address (required)

# Optional - For future AWS integration
AWS_SES_REGION          # AWS region (default: us-east-1)
AWS_SES_ACCESS_KEY      # AWS access key
AWS_SES_SECRET_KEY      # AWS secret key

# Optional - For future SendGrid integration
SENDGRID_API_KEY        # SendGrid API key

# Frontend URL (for email links)
FRONTEND_URL            # Frontend base URL (default: http://localhost:3000)
```

## Adding New Email Providers

### Step 1: Create Provider Class

Create `src/shared/email/providers/NewProviderName.ts`:

```typescript
import { BaseEmailProvider } from './BaseEmailProvider';
import { EmailOptions, IEmailProvider } from '../interfaces/IEmailProvider';

export class NewEmailProvider extends BaseEmailProvider implements IEmailProvider {
  constructor() {
    super('New Provider Name');
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      this.logEmailAttempt(options);

      // Your provider-specific implementation here
      // options: { to, subject, html, cc, bcc, attachments, etc. }

      this.logEmailSuccess(options);
    } catch (error: any) {
      this.logEmailError(options, error);
      throw error;
    }
  }

  async verify(): Promise<boolean> {
    // Verify connection to provider
    return true;
  }
}
```

### Step 2: Update Factory

Edit `src/shared/email/EmailProviderFactory.ts`:

```typescript
case 'newprovider':
  return new NewEmailProvider();
```

### Step 3: Update Environment Config

Edit `src/config/environment.ts`:

```typescript
EMAIL_PROVIDER: Joi.string()
  .valid('smtp', 'aws', 'sendgrid', 'newprovider', 'mock')
  .default('smtp'),
```

### Step 4: Configure Environment Variables

Add to `.env.dev` and `.env.prod`:

```env
EMAIL_PROVIDER=newprovider
# Provider-specific configuration
NEWPROVIDER_API_KEY=your-key
```

## Testing

### Unit Tests

Create `src/shared/email/__tests__/email.service.test.ts`:

```typescript
describe('Email Service', () => {
  it('should send email using provider abstraction', async () => {
    EmailProviderFactory.provider = new MockEmailProvider();
    await emailService.sendWelcomeEmail('test@example.com', 'John');
    // Assertions
  });
});
```

### Integration Tests

```bash
npm test

# Run specific email tests
npm test -- --testPathPattern=email
```

### Manual Testing

1. **Test with Ethereal**
   - Register new user
   - Check Ethereal dashboard for sent email

2. **Test with Gmail**
   - Register new user
   - Check Gmail inbox

3. **Test with Mock Provider**
   - Set `EMAIL_PROVIDER=mock`
   - Emails are logged but not actually sent

## Troubleshooting

### Connection Fails

**Problem**: ECONNREFUSED on SMTP host

**Solution**:
1. Verify SMTP credentials are correct
2. Check firewall/port access
3. For Ethereal: ensure you signed up at https://ethereal.email

### Emails Not Sending

**Problem**: No error but email doesn't arrive

**Solution**:
1. Check logs for email service output
2. Verify FROM address is valid for the provider
3. Check spam folder
4. For Ethereal: check Ethereal dashboard directly

### Certificate/TLS Errors

**Problem**: SSL certificate validation failed

**Solution**:
1. For development, set `EMAIL_SECURE=false`
2. For production, set `EMAIL_SECURE=true`
3. Ensure port matches security setting (587 with secure=false, 465 with secure=true)

## Monitoring

### Email Sending Logs

Emails are logged to `logs/combined.log`:

```
[INFO] [SMTP Provider] Sending email to user@example.com | Subject: Welcome
[INFO] [SMTP Provider] Email sent successfully to user@example.com
[INFO] [SMTP Provider] Preview URL: https://ethereal.email/message/...
```

### Provider Status

Check provider status at startup:

```bash
# In logs:
[INFO] Creating email provider: smtp
[INFO] ✓ Email provider (SMTP Provider) is ready
```

## Best Practices

1. **Never hardcode credentials** - Use environment variables
2. **Use environment-specific settings** - Different providers for dev/prod
3. **Test before production** - Use Ethereal or SendGrid sandbox first
4. **Handle errors gracefully** - Catch email failures in try-catch blocks
5. **Log all attempts** - For debugging and compliance
6. **Set appropriate expirations** - Verification (24h), Reset (1h)
7. **Verify templates** - Test emails across clients (Gmail, Outlook, mobile)

## Future Enhancements

- [ ] SendGrid integration
- [ ] AWS SES integration
- [ ] File-based templates (HTML files)
- [ ] Template variables with defaults
- [ ] Email rate limiting
- [ ] Email delivery tracking
- [ ] Bounce/complaint handling
- [ ] A/B testing support
- [ ] Multi-language templates
- [ ] Email scheduling

## Resources

- **Ethereal Email**: https://ethereal.email
- **Nodemailer**: https://nodemailer.com
- **AWS SES**: https://aws.amazon.com/ses
- **SendGrid**: https://sendgrid.com
- **Email Templates**: https://www.dyspatch.io/blog/email-template-standards/
