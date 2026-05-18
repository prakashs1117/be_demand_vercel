# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [1.1.0] - 2026-05-01

### 🎉 Major Changes

#### MongoDB Atlas Cloud Integration
- Integrated MongoDB Atlas cloud database
- Connection URL: `mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park@cluster0.u3q5tl2.mongodb.net/`
- Separate databases for each environment (dev, qa, prod)
- Automatic password replacement in connection string
- URL encoding for special characters in passwords

#### Environment-Based Configuration System
- Created environment-specific configuration files:
  - `.env.dev` - Development environment (Port 4000)
  - `.env.qa` - QA/Staging environment (Port 4000)
  - `.env.prod` - Production environment (Port 4000)
  - `.env.example` - Template for new team members
- Automatic environment file loading based on `NODE_ENV`
- Fallback to `.env` if environment-specific file doesn't exist

### 🐛 Critical Bug Fixes

#### 1. Nodemailer API Breaking Change (CRITICAL)
**Issue**: Server crashed silently on startup
- **Error**: `nodemailer_1.default.createTransporter is not a function`
- **Root Cause**: Breaking API change in nodemailer 8.x
- **Location**: `src/shared/utils/email.service.ts:9`
- **Fix**: Changed `createTransporter` to `createTransport`
- **Impact**: Server now starts successfully

```typescript
// Before (nodemailer 6.x)
nodemailer.createTransporter({...})

// After (nodemailer 8.x)
nodemailer.createTransport({...})
```

#### 2. Port Conflict with AirTunes (macOS)
**Issue**: Server failed to start with `EADDRINUSE: address already in use :::4000`
- **Root Cause**: Port 4000 occupied by Apple's AirTunes service on macOS
- **Location**: `.env.dev`
- **Fix**: Changed development port from 5000 to 4000
- **Impact**: Development server now starts without port conflicts

### 📝 Added Files

#### Configuration Files
- `.env.dev` - Development configuration with MongoDB Atlas credentials
- `.env.qa` - QA environment template
- `.env.prod` - Production environment template
- `.env.example` - Shareable template without sensitive data

#### Documentation
- `ENVIRONMENT_SETUP.md` - Complete environment configuration guide (60+ sections)
- `MONGODB_INTEGRATION.md` - MongoDB Atlas integration summary
- `CHANGELOG.md` - This file - comprehensive change history
- `TROUBLESHOOTING.md` - Common issues and solutions

### 🔧 Modified Files

#### src/config/environment.ts
**Changes**:
1. Added environment-specific file loading logic
2. Added `MONGODB_PASSWORD` to validation schema
3. Created `buildMongoDBUri()` function for password replacement
4. URL encoding for MongoDB passwords

**Before**:
```typescript
dotenv.config();

mongodb: {
  uri: envVars.MONGODB_URI,
  defaultDb: envVars.MONGODB_DEFAULT_DB,
}
```

**After**:
```typescript
const envFile = process.env.NODE_ENV
  ? `.env.${process.env.NODE_ENV === 'production' ? 'prod' : process.env.NODE_ENV}`
  : '.env.dev';
  
const result = dotenv.config({ path: envPath });
if (result.error) { dotenv.config(); }

const buildMongoDBUri = (): string => {
  return uri.replace('<db_password>', encodeURIComponent(password));
};

mongodb: {
  uri: buildMongoDBUri(),
  defaultDb: envVars.MONGODB_DEFAULT_DB,
}
```

#### src/shared/utils/email.service.ts
**Line 9**: Fixed nodemailer API call
```typescript
// Changed from:
this.transporter = nodemailer.createTransporter({...});

// To:
this.transporter = nodemailer.createTransport({...});
```

#### package.json
**Added Scripts**:
```json
{
  "dev": "NODE_ENV=development nodemon src/server.ts",
  "dev:qa": "NODE_ENV=qa nodemon src/server.ts",
  "start": "NODE_ENV=development node dist/server.js",
  "start:qa": "NODE_ENV=qa node dist/server.js",
  "start:prod": "NODE_ENV=production node dist/server.js"
}
```

#### .gitignore
**Added**:
```
.env.dev
.env.qa
.env.prod
```

**Kept**:
```
.env.example  # Template for team
```

### 🔒 Security Improvements

1. **Password Separation**: MongoDB password stored separately from connection URI
2. **Environment Isolation**: Different secrets required for each environment
3. **Git Protection**: All environment files excluded from version control
4. **Template Provided**: `.env.example` for safe sharing

### 📊 Environment Comparison

| Feature | Development | QA | Production |
|---------|------------|-----|------------|
| Port | 4000 | 5000 | 5000 |
| Database | `enterprise_api_dev` | `enterprise_api_qa` | `enterprise_api_prod` |
| Tenant Prefix | `tenant_dev_` | `tenant_qa_` | `tenant_` |
| Log Level | `debug` | `info` | `warn` |
| Rate Limit | 1000/15min | 200/15min | 100/15min |
| HTTPS Cookies | No | Yes | Yes |
| Auto-Provision | Enabled | Enabled | Disabled |
| bcrypt Rounds | 10 | 12 | 12 |

### 🚀 Usage Changes

#### Before
```bash
npm run dev  # Used .env file on port 4000
```

#### After
```bash
npm run dev       # Uses .env.dev on port 4000
npm run dev:qa    # Uses .env.qa
npm run start:prod # Uses .env.prod
```

### 📋 Migration Guide

#### For Existing Developers

1. **Copy environment template**:
```bash
cp .env.example .env.dev
```

2. **Update MongoDB password** in `.env.dev`:
```env
MONGODB_PASSWORD=Wehv0Nq8uEwqU2qz
```

3. **Start development server**:
```bash
npm run dev
```

4. **Server now runs on port 4000** instead of 5000
   - Update any frontend API endpoints from `:4000` to `:4000`

### ⚠️ Breaking Changes

1. **Development Port Changed**: 5000 → 4000
   - **Action Required**: Update frontend API base URL
   - **Reason**: Port 4000 conflicts with macOS AirTunes

2. **Environment Variable Format Changed**:
   ```env
   # Old (.env)
   MONGODB_URI=mongodb+srv://user:password@cluster...
   
   # New (.env.dev)
   MONGODB_URI=mongodb+srv://user:<db_password>@cluster...
   MONGODB_PASSWORD=actual-password-here
   ```

3. **Environment Files Required**:
   - Development now requires `.env.dev`
   - Production requires `.env.prod`
   - QA requires `.env.qa`

### 🔄 Dependencies

No dependency version changes in this release. All package versions remain the same as documented in `PACKAGE_UPDATES.md`.

### 📚 Documentation Updates

1. **NEW**: `ENVIRONMENT_SETUP.md` - Complete environment configuration guide
2. **NEW**: `MONGODB_INTEGRATION.md` - MongoDB Atlas setup walkthrough
3. **NEW**: `TROUBLESHOOTING.md` - Common issues and solutions
4. **NEW**: `CHANGELOG.md` - This comprehensive changelog
5. **UPDATED**: `README.md` - Added environment setup instructions
6. **UPDATED**: `.gitignore` - Added environment files

### 🧪 Testing

#### Verified Functionality
- ✅ Server starts on port 4000
- ✅ MongoDB Atlas connection successful
- ✅ Environment file loading (dev, qa, prod)
- ✅ Password replacement in MongoDB URI
- ✅ Email service initialization
- ✅ Redis optional connection
- ✅ Middleware configuration
- ✅ Route registration
- ✅ Error handlers

#### Known Issues
- None at this time

### 🎯 Next Steps

#### Before QA Deployment
- [ ] Update `.env.qa` with QA MongoDB password
- [ ] Generate strong JWT secrets
- [ ] Configure QA email credentials
- [ ] Set up QA Redis instance
- [ ] Update CORS origins for QA frontend

#### Before Production Deployment
- [ ] Generate production secrets: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
- [ ] Update `.env.prod` with production MongoDB password
- [ ] Configure production email service
- [ ] Set up production Redis cluster
- [ ] Configure AWS S3 (if using file uploads)
- [ ] Update CORS to production domains only
- [ ] Enable HTTPS cookies
- [ ] Review and update rate limits
- [ ] Set up monitoring and alerting
- [ ] Configure log retention
- [ ] Perform security audit

### 📞 Support

For issues or questions:
1. Check `TROUBLESHOOTING.md`
2. Review `ENVIRONMENT_SETUP.md`
3. Check MongoDB Atlas Dashboard
4. Review server logs in `./logs/` directory

---

## [1.0.0] - 2026-04-30

### Initial Release

- ✅ Complete Node.js + Express + TypeScript setup
- ✅ MongoDB integration with Mongoose 9.6.1
- ✅ JWT authentication with refresh tokens
- ✅ HTTP-only cookie-based token storage
- ✅ Multi-tenant architecture (separate database per tenant)
- ✅ Rate limiting with Redis support
- ✅ Email service with Nodemailer 8.0.7
- ✅ File upload with Multer 2.1.1 and AWS S3 support
- ✅ Comprehensive logging with Winston 3.19.0
- ✅ Swagger API documentation
- ✅ Security middleware (Helmet, CORS, HPP, etc.)
- ✅ Input validation with Joi 18.1.2
- ✅ All packages updated to latest stable versions

See `PACKAGE_UPDATES.md` for detailed package information.

---

**Legend**:
- 🎉 Major Changes
- 🐛 Bug Fixes
- 📝 Documentation
- 🔧 Configuration
- 🔒 Security
- 🚀 Features
- ⚠️ Breaking Changes
- 🧪 Testing
