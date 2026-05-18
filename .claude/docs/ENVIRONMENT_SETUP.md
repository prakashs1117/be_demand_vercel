# Environment Configuration Guide

This project uses environment-specific configuration files to manage different deployment environments.

## Environment Files

The project supports three different environments:

- **Development** (`.env.dev`) - For local development
- **QA/Staging** (`.env.qa`) - For testing and QA environment
- **Production** (`.env.prod`) - For production deployment

## File Structure

```
├── .env.example       # Template with all available variables
├── .env.dev          # Development environment
├── .env.qa           # QA/Staging environment
└── .env.prod         # Production environment
```

## MongoDB Configuration

The MongoDB connection uses a placeholder pattern for the password:

```env
MONGODB_URI=mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:<db_password>@cluster0.u3q5tl2.mongodb.net/?appName=Cluster0
MONGODB_PASSWORD=your-actual-password-here
```

The application will automatically replace `<db_password>` in the URI with the value from `MONGODB_PASSWORD`.

## Setup Instructions

### 1. Initial Setup

Copy the example file to create your environment files:

```bash
# For development
cp .env.example .env.dev

# For QA
cp .env.example .env.qa

# For production
cp .env.example .env.prod
```

### 2. Configure MongoDB Password

Edit each environment file and set the `MONGODB_PASSWORD`:

**.env.dev**
```env
MONGODB_PASSWORD=Wehv0Nq8uEwqU2qz
```

**.env.qa**
```env
MONGODB_PASSWORD=your-qa-password
```

**.env.prod**
```env
MONGODB_PASSWORD=your-production-password
```

### 3. Configure Other Secrets

**IMPORTANT**: Generate strong secrets for production!

```bash
# Generate strong secrets using Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Update these variables in each environment:
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `COOKIE_SECRET`

### 4. Configure Environment-Specific Settings

Each environment has different configurations:

#### Development (.env.dev)
- Debug logging enabled
- Less strict rate limiting
- HTTP cookies (not HTTPS)
- Separate tenant database prefix

#### QA (.env.qa)
- Production-like settings
- Moderate rate limiting
- HTTPS cookies
- Separate database

#### Production (.env.prod)
- Minimal logging
- Strict rate limiting
- HTTPS cookies required
- Auto-provisioning disabled

## Running Different Environments

### Development

```bash
# Start development server
npm run dev

# This will load .env.dev automatically
```

### QA/Staging

```bash
# Start QA server
npm run dev:qa

# Or build and run
npm run build
npm run start:qa
```

### Production

```bash
# Build the application
npm run build

# Start production server
npm run start:prod

# This will load .env.prod automatically
```

## Environment Variable Loading

The application loads environment files in this order:

1. **Automatic Detection**: Based on `NODE_ENV`
   - `development` → `.env.dev`
   - `qa` → `.env.qa`
   - `production` → `.env.prod`

2. **Fallback**: If environment-specific file doesn't exist, it falls back to `.env`

## MongoDB Atlas Setup

### 1. Create Database User

1. Go to MongoDB Atlas Dashboard
2. Navigate to **Database Access**
3. Click **Add New Database User**
4. Set username: `Vercel-Admin-demand-atlas-chestnut-park`
5. Set password (save this in your .env files)
6. Grant permissions: `Atlas Admin` or `Read and write to any database`

### 2. Whitelist IP Address

1. Go to **Network Access**
2. Click **Add IP Address**
3. For development: Click **Allow Access from Anywhere** (0.0.0.0/0)
4. For production: Add specific server IP addresses

### 3. Get Connection String

1. Go to **Database** → **Connect**
2. Choose **Connect your application**
3. Copy the connection string
4. It should look like:
   ```
   mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:<password>@cluster0.u3q5tl2.mongodb.net/?appName=Cluster0
   ```

### 4. Configure in Application

The connection string is already configured in the `.env.*` files. Just update the password:

```env
MONGODB_URI=mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:<db_password>@cluster0.u3q5tl2.mongodb.net/?appName=Cluster0
MONGODB_PASSWORD=Wehv0Nq8uEwqU2qz
```

## Security Best Practices

### ✅ DO

- ✅ Use different passwords for each environment
- ✅ Generate cryptographically strong secrets for production
- ✅ Never commit actual `.env.*` files to git
- ✅ Use separate MongoDB databases for each environment
- ✅ Enable HTTPS in QA and production
- ✅ Rotate secrets regularly

### ❌ DON'T

- ❌ Don't use the same secrets across environments
- ❌ Don't commit `.env.*` files (they're in .gitignore)
- ❌ Don't share production credentials
- ❌ Don't use weak passwords
- ❌ Don't expose sensitive data in logs

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment name | `development`, `production` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://...` |
| `MONGODB_PASSWORD` | MongoDB password | Strong password |
| `JWT_ACCESS_SECRET` | JWT access token secret | Random 64-byte hex |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | Random 64-byte hex |
| `COOKIE_SECRET` | Cookie signing secret | Random 64-byte hex |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `REDIS_HOST` | Redis host | `localhost` |
| `EMAIL_HOST` | Email SMTP host | `smtp.gmail.com` |
| `USE_S3` | Enable S3 uploads | `false` |

## Troubleshooting

### MongoDB Connection Failed

```
Error: Could not connect to any servers in your MongoDB Atlas cluster
```

**Solution**: Whitelist your IP address in MongoDB Atlas Network Access

### Environment File Not Loading

```
Error: Config validation error: "MONGODB_PASSWORD" is required
```

**Solution**: 
1. Check if `.env.{environment}` file exists
2. Verify `NODE_ENV` matches the file name
3. Ensure all required variables are set

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::4000
```

**Solution**:
```bash
# Kill process on port 4000
lsof -ti:4000 | xargs kill -9

# Or change PORT in .env file
PORT=4000
```

## Testing Configuration

Test your environment configuration:

```bash
# Test development config
NODE_ENV=development node -e "require('./src/config/environment'); console.log('✓ Development config loaded')"

# Test QA config
NODE_ENV=qa node -e "require('./src/config/environment'); console.log('✓ QA config loaded')"

# Test production config
NODE_ENV=production node -e "require('./src/config/environment'); console.log('✓ Production config loaded')"
```

## Deployment Checklist

### Before Deploying to Production

- [ ] Strong secrets generated for production
- [ ] MongoDB production password updated
- [ ] IP whitelist configured for production servers
- [ ] CORS_ORIGIN set to production frontend URLs
- [ ] COOKIE_SECURE set to `true`
- [ ] COOKIE_DOMAIN set to production domain
- [ ] Email credentials configured
- [ ] AWS S3 credentials configured (if using S3)
- [ ] Redis configured and accessible
- [ ] Log directory exists and writable
- [ ] All secrets rotated from dev/qa values

---

**Last Updated**: 2026-05-01
