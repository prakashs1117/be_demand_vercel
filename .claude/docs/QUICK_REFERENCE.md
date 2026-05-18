# Quick Reference Card

Fast lookup for common tasks and important information.

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Server starts at: http://localhost:4000
```

## 📦 Environment Files

| File | Purpose | Port | Database |
|------|---------|------|----------|
| `.env.dev` | Development | 4000 | `enterprise_api_dev` |
| `.env.qa` | QA/Staging | 5000 | `enterprise_api_qa` |
| `.env.prod` | Production | 5000 | `enterprise_api_prod` |
| `.env.example` | Template | - | - |

## 🎯 Common Commands

```bash
# Development
npm run dev              # Start dev server (port 4000)
npm run dev:qa           # Start QA server (port 4000)

# Production
npm run build            # Build TypeScript
npm run start:prod       # Start production server

# Testing
npm test                 # Run tests
npm run test:watch       # Watch mode

# Code Quality
npm run lint             # Check linting
npm run lint:fix         # Fix linting issues
npm run format           # Format code with Prettier
```

## 🔧 Troubleshooting Commands

```bash
# Check server health
curl http://localhost:4000/health

# View error logs
tail -50 logs/error-$(date +%Y-%m-%d).log

# Kill all node processes
pkill -f "node|nodemon|ts-node"

# Test environment loading
NODE_ENV=dev node -e "require('./src/config/environment')"

# Find process on port
lsof -i:4000
```

## 🗄️ MongoDB Atlas

**Connection**: Already configured in `.env.dev`
```
URI: mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park@cluster0.u3q5tl2.mongodb.net/
Database: enterprise_api_dev
User: Vercel-Admin-demand-atlas-chestnut-park
Password: (in .env.dev)
```

**Dashboard**: https://cloud.mongodb.com/

**Common Issues**:
- IP not whitelisted → Network Access → Add IP (0.0.0.0/0)
- Wrong password → Update `MONGODB_PASSWORD` in `.env.dev`

## 🔐 Environment Variables

### Required
```env
MONGODB_URI=mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:<db_password>@cluster0.u3q5tl2.mongodb.net/?appName=Cluster0
MONGODB_PASSWORD=Wehv0Nq8uEwqU2qz
JWT_ACCESS_SECRET=<generate-strong-secret>
JWT_REFRESH_SECRET=<generate-strong-secret>
COOKIE_SECRET=<generate-strong-secret>
```

### Generate Strong Secrets
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🌐 API Endpoints

### Base URLs
- **Development**: http://localhost:4000/api/v1
- **QA**: http://localhost:4000/api/v1
- **Production**: https://your-domain.com/api/v1

### Documentation
- **Swagger UI**: http://localhost:4000/api/v1/docs
- **Swagger JSON**: http://localhost:4000/api/v1/docs.json

### Health Checks
- **Health**: `GET /health`
- **Ready**: `GET /health/ready`
- **Live**: `GET /health/live`

### Authentication
```bash
# Register
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe"
}

# Login
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "SecurePass123"
}

# Use token
GET /api/v1/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## 📂 Project Structure

```
src/
├── config/              # Configuration files
│   ├── environment.ts   # Environment variables
│   ├── database.ts      # MongoDB connection
│   ├── redis.ts         # Redis connection
│   └── swagger.ts       # API docs config
├── modules/             # Feature modules
│   └── auth/            # Authentication
│       ├── controllers/
│       ├── services/
│       ├── models/
│       └── routes.ts
├── shared/              # Shared utilities
│   ├── middlewares/
│   ├── utils/
│   └── errors/
├── app.ts               # Express setup
└── server.ts            # Entry point
```

## 🐛 Common Errors

| Error | Quick Fix |
|-------|-----------|
| `EADDRINUSE` | `lsof -ti:4000 \| xargs kill -9` |
| `Config validation error` | Check `.env.dev` exists |
| `MongoServerSelectionError` | Whitelist IP in Atlas |
| `createTransporter is not a function` | Already fixed in code |
| Server crashes silently | Check `logs/error-*.log` |

## 📝 File Changes Summary

### Critical Fixes
- `src/shared/utils/email.service.ts:9` - Fixed nodemailer API
- `.env.dev` - Changed PORT from 5000 to 4000
- `src/config/environment.ts` - Added env file loading

### New Files
- `.env.dev` - Development config (MongoDB password included)
- `.env.qa` - QA config template
- `.env.prod` - Production config template
- `CHANGELOG.md` - Complete change history
- `TROUBLESHOOTING.md` - Problem-solving guide
- `ENVIRONMENT_SETUP.md` - Detailed setup instructions
- `MONGODB_INTEGRATION.md` - MongoDB Atlas guide

## ⚠️ Breaking Changes

| Change | Before | After |
|--------|--------|-------|
| Dev Port | 5000 | 4000 |
| Env Files | `.env` | `.env.dev`, `.env.qa`, `.env.prod` |
| MongoDB URI | Inline password | Separate `MONGODB_PASSWORD` |

## 🔒 Security Checklist

### Development
- [x] MongoDB Atlas configured
- [x] HTTPS not required (localhost)
- [x] Debug logging enabled
- [x] Rate limiting lenient (1000/15min)

### Production
- [ ] Generate strong secrets (64-byte hex)
- [ ] Update MongoDB password
- [ ] Configure production email
- [ ] Enable HTTPS cookies (`COOKIE_SECURE=true`)
- [ ] Update CORS origins
- [ ] Set `LOG_LEVEL=warn`
- [ ] Configure AWS S3
- [ ] Set up Redis cluster
- [ ] Disable auto-provisioning
- [ ] Review rate limits

## 📊 Environment Comparison

| Feature | Dev | QA | Prod |
|---------|-----|-----|------|
| Port | 4000 | 5000 | 5000 |
| Database | `_dev` | `_qa` | `_prod` |
| Log Level | debug | info | warn |
| HTTPS Cookies | No | Yes | Yes |
| Rate Limit | 1000 | 200 | 100 |
| Auto-Provision | Yes | Yes | No |

## 📚 Documentation Links

- **[README.md](./README.md)** - Main documentation
- **[CHANGELOG.md](./CHANGELOG.md)** - All changes
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Problem solving
- **[ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)** - Environment guide
- **[MONGODB_INTEGRATION.md](./MONGODB_INTEGRATION.md)** - MongoDB setup
- **[PACKAGE_UPDATES.md](./PACKAGE_UPDATES.md)** - Package history

## 💡 Quick Tips

1. **Port conflicts**: Use port 4000 for development (5000 conflicts with AirTunes)
2. **MongoDB Atlas**: IP whitelisting required - use 0.0.0.0/0 for development
3. **Redis**: Optional - server starts without it (with warnings)
4. **Logs**: Check `./logs/error-*.log` for errors
5. **Environment**: NODE_ENV automatically set by npm scripts

## 🆘 Need Help?

1. Check **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)**
2. Review error logs: `tail -50 logs/error-*.log`
3. Test health endpoint: `curl http://localhost:4000/health`
4. Check MongoDB Atlas Dashboard
5. Verify environment file exists and is valid

---

**Last Updated**: 2026-05-01  
**Version**: 1.1.0  
**Status**: ✅ MongoDB Atlas Integrated, Server Running
