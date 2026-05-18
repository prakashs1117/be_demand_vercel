# Email Integration - Quick Reference

**Quick access for developers working with the email system**

---

## TL;DR - Email System Works Locally

### Quick Start (Development - Emails Disabled)

```bash
# 1. Default setup (emails disabled in dev to avoid credential issues)
# 2. Run: npm run dev
# 3. Done! Application works without email errors
```

### Enable Email in Development (2 minutes)

```bash
# 1. Go to https://ethereal.email → Create Account
# 2. Update .env.dev with your Ethereal credentials AND set EMAIL_ENABLED=true
# 3. Run: npm run dev
# 4. Done! Emails now work locally
```

### Test It

```bash
# Register a user (sends welcome + verification emails)
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "test@example.com",
    "password": "Pass123!",
    "confirmPassword": "Pass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'

# View sent emails: https://ethereal.email → Messages
```

---

## Architecture (30 seconds)

```
Your Code
    ↓
EmailService (what you use)
    ↓
EmailProviderFactory (picks provider)
    ↓
SMTPEmailProvider ← Currently active (Nodemailer)
↓ Can add:
AWSEmailProvider
SendGridEmailProvider
```

**Key Idea**: Switch providers by changing `EMAIL_PROVIDER` env var. No code changes.

---

## Files at a Glance

| File | Purpose | Location |
|------|---------|----------|
| EmailService | High-level API | `src/shared/utils/email.service.ts` |
| IEmailProvider | Interface | `src/shared/email/interfaces/IEmailProvider.ts` |
| SMTPEmailProvider | Nodemailer | `src/shared/email/providers/SMTPEmailProvider.ts` |
| EmailTemplateManager | Templates | `src/shared/email/EmailTemplateManager.ts` |
| EmailProviderFactory | Provider selection | `src/shared/email/EmailProviderFactory.ts` |
| Full Guide | Documentation | `.claude/docs/EMAIL_NODEMAILER_INTEGRATION.md` |

---

## Usage Patterns

### Pattern 1: Emails Work Automatically

```typescript
// User registration automatically sends:
// 1. Welcome email
// 2. Verification email
// You don't need to do anything!
```

### Pattern 2: Send Custom Email

```typescript
import emailService from '@shared/utils/email.service';

await emailService.sendEmail(
  'user@example.com',
  'Subject',
  '<h1>Content</h1>'
);
```

### Pattern 3: Check Provider Status

```typescript
import emailService from '@shared/utils/email.service';

const providerName = emailService.getProviderName();
const isReady = await emailService.verifyConnection();

console.log(`Provider: ${providerName}, Ready: ${isReady}`);
```

---

## Configuration Cheat Sheet

### Ethereal (Testing - Recommended)

```env
EMAIL_PROVIDER=smtp
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=xxx@ethereal.email
EMAIL_PASSWORD=your-ethereal-password
EMAIL_FROM=noreply@localhost.com
```

**Get credentials**: https://ethereal.email → Create Account

### Gmail (Testing/Light Load)

```env
EMAIL_PROVIDER=smtp
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=your-email@gmail.com
```

**Get app password**: https://myaccount.google.com/apppasswords

### AWS SES (Production - Future)

```env
EMAIL_PROVIDER=aws
AWS_SES_REGION=us-east-1
AWS_SES_ACCESS_KEY=your-key
AWS_SES_SECRET_KEY=your-secret
EMAIL_FROM=noreply@yourdomain.com
```

**Setup**: AWS Console → SES → Verify domain

---

## Common Tasks

### Change Email Provider

```bash
# Edit .env.dev or .env.prod
EMAIL_PROVIDER=smtp           # Change to: aws, sendgrid, mock
EMAIL_HOST=...               # Update provider-specific config
EMAIL_USER=...
EMAIL_PASSWORD=...

# Restart server
npm run dev
```

### View Sent Emails (Ethereal)

```bash
# Option 1: Web Dashboard
# Go to https://ethereal.email → Log in → Messages

# Option 2: Check Logs
grep 'Preview URL' logs/combined.log

# Option 3: Run in Browser
curl http://localhost:4000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '...'

# Check logs for preview URL
```

### Customize Email Templates

Edit `src/shared/email/EmailTemplateManager.ts`:

```typescript
getWelcomeTemplate(name: string) {
  const subject = `Welcome to ${config.appName}`;
  const html = `
    <!-- Edit HTML here -->
    <h1>Hello ${name}!</h1>
  `;
  return { subject, html };
}
```

### Test Email Without Registration

```typescript
// In a test file or terminal
import emailService from '@shared/utils/email.service';

await emailService.sendEmail(
  'your-email@example.com',
  'Test Subject',
  '<h1>Test Email</h1>'
);

// Check Ethereal dashboard or your email
```

### Add AWS SES Support (30 min)

1. Create `src/shared/email/providers/AWSEmailProvider.ts`
2. Import AWS SDK: `npm install aws-sdk`
3. Implement `sendEmail()` and `verify()` methods
4. Update `EmailProviderFactory.ts` case 'aws'
5. Done! Everything else works automatically

See [Full Guide](./EMAIL_NODEMAILER_INTEGRATION.md#adding-new-providers) for details.

---

## Debugging

### Problem: Emails not sending

```bash
# 1. Check email configuration
grep EMAIL .env.dev

# 2. Check logs
tail -50 logs/combined.log | grep -i email

# 3. Check for errors
tail -50 logs/error.log | grep -i email

# 4. Test connection
npm run dev

# 5. Check Ethereal dashboard
# https://ethereal.email → Messages
```

### Problem: Authentication failed

```bash
# Check credentials
grep "EMAIL_USER\|EMAIL_PASSWORD" .env.dev

# For Gmail: Generate new app password
# https://myaccount.google.com/apppasswords

# For Ethereal: Create new account
# https://ethereal.email

# Update .env.dev and restart
npm run dev
```

### Problem: Provider not found

```bash
# Check environment variable
grep EMAIL_PROVIDER .env.dev

# Ensure it's one of: smtp, aws, sendgrid, mock
# Default is: smtp

# Check logs
grep 'Creating email provider' logs/combined.log
```

### Problem: Email is disabled

```bash
# Check if EMAIL_ENABLED is set to false
grep EMAIL_ENABLED .env.dev

# If you want emails to work, set it to true AND configure valid credentials:
EMAIL_ENABLED=true
EMAIL_HOST=smtp.ethereal.email
EMAIL_USER=your-ethereal-email@ethereal.email
EMAIL_PASSWORD=your-ethereal-password

# Then restart the application
npm run dev
```

### Problem: Want to disable emails temporarily

```bash
# Edit .env.dev and set:
EMAIL_ENABLED=false

# Restart application - no email errors will occur
npm run dev

# Registration and other features will work normally without email
```

---

## Email Templates

### 1. Welcome Email
- **When**: User registration
- **Theme**: Green
- **Content**: Welcome message, app features

### 2. Verification Email
- **When**: User registration, resend verification
- **Theme**: Blue
- **Content**: Verification link (expires 24h)

### 3. Password Reset Email
- **When**: Forgot password request
- **Theme**: Orange
- **Content**: Reset link (expires 1h)

All templates in: `src/shared/email/EmailTemplateManager.ts`

---

## Endpoints That Send Emails

| Endpoint | Method | Emails Sent |
|----------|--------|------------|
| `/auth/register` | POST | Welcome + Verification |
| `/auth/forgot-password` | POST | Password Reset |
| `/auth/resend-verification` | POST | Verification |

---

## Testing

### Automated Test

```bash
bash /tmp/test_nodemailer_integration.sh
```

Tests all email flows and shows results.

### Manual Test - Registration

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "confirmPassword": "Password123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Manual Test - Forgot Password

```bash
curl -X POST http://localhost:4000/api/v1/auth/forgot-password \
  -H 'Content-Type: application/json' \
  -d '{"email": "test@example.com"}'
```

### Check Logs

```bash
tail -100 logs/combined.log | grep -i email
```

---

## Provider Comparison

| Feature | Ethereal | Gmail | AWS SES | SendGrid |
|---------|----------|-------|---------|----------|
| Setup | 1 min | 5 min | 30 min | 10 min |
| Cost | Free | Free | Cheap | Moderate |
| Use Case | Testing | Light | Production | High Volume |
| Emails/Day | ∞ (test) | 100 | Unlimited | Unlimited |
| Status | ✅ Ready | ✅ Ready | 🔄 Framework | 🔄 Framework |

---

## Environment Variables Reference

```env
# Email Feature Toggle (default: true in production, false in development)
EMAIL_ENABLED=false

# Current Provider
EMAIL_PROVIDER=smtp

# SMTP Settings
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=xxx@ethereal.email
EMAIL_PASSWORD=password
EMAIL_FROM=noreply@localhost.com

# Frontend (for email links)
FRONTEND_URL=http://localhost:3000

# Future: AWS
AWS_SES_REGION=us-east-1
AWS_SES_ACCESS_KEY=key
AWS_SES_SECRET_KEY=secret

# Future: SendGrid
SENDGRID_API_KEY=key
```

---

## Key Classes

### EmailService
```typescript
import emailService from '@shared/utils/email.service';

// Methods:
emailService.sendWelcomeEmail(to, name)
emailService.sendVerificationEmail(to, name, token)
emailService.sendPasswordResetEmail(to, name, token)
emailService.sendEmail(to, subject, html)
emailService.verifyConnection(): Promise<boolean>
emailService.getProviderName(): string
```

### EmailProviderFactory
```typescript
import { EmailProviderFactory } from '@shared/email/EmailProviderFactory';

// Get current provider
const provider = EmailProviderFactory.getProvider();

// Reset provider (testing)
EmailProviderFactory.resetProvider();
```

### EmailTemplateManager
```typescript
import emailTemplateManager from '@shared/email/EmailTemplateManager';

// Get templates
emailTemplateManager.getWelcomeTemplate(name)
emailTemplateManager.getVerificationTemplate(name, token)
emailTemplateManager.getPasswordResetTemplate(name, token)

// Utilities
emailTemplateManager.renderTemplate(template, variables)
emailTemplateManager.cacheTemplate(name, template)
emailTemplateManager.clearCache()
```

---

## Related Documentation

- **Full Guide**: `.claude/docs/EMAIL_NODEMAILER_INTEGRATION.md`
- **Summary**: `.claude/docs/EMAIL_INTEGRATION_SUMMARY.md`
- **Quickstart**: `/tmp/EMAIL_QUICKSTART.md`
- **Tests**: `/tmp/test_nodemailer_integration.sh`

---

## Need Help?

1. **Quick Question**: Check this file (Quick Reference)
2. **How-to**: Check Full Guide (EMAIL_NODEMAILER_INTEGRATION.md)
3. **Troubleshooting**: See "Debugging" section or Full Guide's Troubleshooting
4. **Adding Provider**: See "Add AWS SES Support" or Full Guide's "Adding New Providers"

---

**Last Updated**: 2026-05-06
**Status**: Production Ready ✅
