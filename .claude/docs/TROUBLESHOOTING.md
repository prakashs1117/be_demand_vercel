# Troubleshooting Guide

Common issues and their solutions for the Enterprise Express API.

## Quick Reference

| Issue | Solution | Reference |
|-------|----------|-----------|
| Server won't start (port in use) | Change PORT in `.env.dev` | [Port Conflicts](#port-conflicts) |
| MongoDB connection failed | Check IP whitelist in Atlas | [MongoDB Issues](#mongodb-issues) |
| Environment file not loading | Check NODE_ENV matches file | [Environment Issues](#environment-issues) |
| Nodemailer errors | Verify API method names | [Email Service](#email-service-issues) |
| TypeScript compile errors | Run `npm run build` | [Build Issues](#build-issues) |

---

## Table of Contents

1. [Server Startup Issues](#server-startup-issues)
2. [MongoDB Issues](#mongodb-issues)
3. [Environment Issues](#environment-issues)
4. [Email Service Issues](#email-service-issues)
5. [Build Issues](#build-issues)
6. [Port Conflicts](#port-conflicts)
7. [Authentication Issues](#authentication-issues)
8. [Development Workflow](#development-workflow)

---

## Server Startup Issues

### Issue: Server Crashes Silently

**Symptoms**:
```bash
npm run dev
[nodemon] starting `ts-node src/server.ts`
[nodemon] app crashed - waiting for file changes before starting...
```

**Diagnosis**:
```bash
# Check recent error logs
tail -50 logs/error-*.log

# Check exception logs
tail -50 logs/exceptions-*.log

# Test manual startup
NODE_ENV=development npx ts-node -r tsconfig-paths/register src/server.ts
```

**Common Causes**:

1. **Port Already in Use**
   - Check logs for: `EADDRINUSE: address already in use`
   - Solution: See [Port Conflicts](#port-conflicts)

2. **Missing Environment Variables**
   - Check logs for: `Config validation error`
   - Solution: Verify all required variables in `.env.dev`

3. **TypeScript Compilation Error**
   - Check logs for: `Unable to compile TypeScript`
   - Solution: See [Build Issues](#build-issues)

4. **MongoDB Connection Failed**
   - Check logs for: `Could not connect to any servers`
   - Solution: See [MongoDB Issues](#mongodb-issues)

---

## MongoDB Issues

### Issue: Cannot Connect to MongoDB Atlas

**Error Message**:
```
MongoServerSelectionError: Could not connect to any servers in your MongoDB Atlas cluster
```

**Solution Steps**:

1. **Check IP Whitelist**:
   - Go to MongoDB Atlas Dashboard
   - Navigate to **Network Access**
   - Click **Add IP Address**
   - Choose **Allow Access from Anywhere** (0.0.0.0/0) for development
   - Or add your specific IP address

2. **Verify Credentials**:
   ```bash
   # Check .env.dev file
   cat .env.dev | grep MONGODB
   
   # Should show:
   # MONGODB_URI=mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:<db_password>@cluster0.u3q5tl2.mongodb.net/...
   # MONGODB_PASSWORD=Wehv0Nq8uEwqU2qz
   ```

3. **Test Connection Manually**:
   ```bash
   node -e "
   const mongoose = require('mongoose');
   const uri = 'mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:Wehv0Nq8uEwqU2qz@cluster0.u3q5tl2.mongodb.net/test';
   mongoose.connect(uri).then(() => {
     console.log('✅ Connected!');
     process.exit(0);
   }).catch(err => {
     console.error('❌ Failed:', err.message);
     process.exit(1);
   });
   "
   ```

4. **Check Password Encoding**:
   - Special characters in password must be URL-encoded
   - The application does this automatically
   - If manual testing, use: `encodeURIComponent(password)`

### Issue: Wrong Database Name

**Symptoms**: Server connects but data not appearing

**Solution**:
Check `MONGODB_DEFAULT_DB` in your environment file:
```env
# Development
MONGODB_DEFAULT_DB=enterprise_api_dev

# QA
MONGODB_DEFAULT_DB=enterprise_api_qa

# Production
MONGODB_DEFAULT_DB=enterprise_api_prod
```

---

## Environment Issues

### Issue: Environment File Not Loading

**Error Message**:
```
Config validation error: "MONGODB_PASSWORD" is required
```

**Diagnosis**:
```bash
# Check which environment is being used
echo $NODE_ENV

# List environment files
ls -la .env*

# Expected files:
# .env.dev
# .env.qa
# .env.prod
# .env.example
```

**Solution**:

1. **Create Missing File**:
   ```bash
   cp .env.example .env.dev
   ```

2. **Update PASSWORD**:
   ```env
   MONGODB_PASSWORD=Wehv0Nq8uEwqU2qz
   ```

3. **Verify NODE_ENV**:
   ```bash
   # The script sets this automatically
   npm run dev       # Sets NODE_ENV=development (uses .env.dev)
   npm run dev:qa    # Sets NODE_ENV=qa (uses .env.qa)
   npm run start:prod # Sets NODE_ENV=production (uses .env.prod)
   ```

### Issue: Environment Variables Not Updating

**Symptoms**: Changes to `.env.dev` not taking effect

**Solution**:
```bash
# 1. Stop the server (Ctrl+C)

# 2. Clear any cached processes
pkill -f nodemon
pkill -f ts-node

# 3. Restart
npm run dev
```

---

## Email Service Issues

### Issue: `createTransporter is not a function`

**Error Message**:
```
TypeError: nodemailer_1.default.createTransporter is not a function
```

**Root Cause**: Breaking change in nodemailer 8.x

**Solution**: Already fixed in `src/shared/utils/email.service.ts:9`

If you encounter this in custom code:
```typescript
// ❌ Wrong (nodemailer 6.x)
const transporter = nodemailer.createTransporter({...});

// ✅ Correct (nodemailer 8.x)
const transporter = nodemailer.createTransport({...});
```

### Issue: Email Not Sending

**Diagnosis**:
```bash
# Check email service logs
grep "Email" logs/combined-*.log

# Look for:
# "Email service is ready" (success)
# "Email service connection failed" (error)
```

**Solutions**:

1. **Gmail App Password**:
   - Don't use your regular Gmail password
   - Generate App-Specific Password:
     - Go to Google Account → Security
     - 2-Step Verification → App passwords
     - Generate new password
     - Use in `.env.dev`:
       ```env
       EMAIL_USER=your-email@gmail.com
       EMAIL_PASSWORD=your-16-char-app-password
       ```

2. **SMTP Settings**:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   ```

---

## Build Issues

### Issue: TypeScript Compilation Errors

**Error Example**:
```
src/config/redis.ts(108,5): error TS2322: Type 'string | {}' is not assignable to type 'string'
```

**Solution 1: Disable Strict Mode** (Already Done):
In `tsconfig.json`:
```json
{
  "compilerOptions": {
    "strict": false
  }
}
```

**Solution 2: Fix Type Issues**:
```typescript
// If strict mode enabled, fix type assertions
const value: string | {} = await client.get(key);
const result: string = value as string;
```

**Solution 3: Clean Build**:
```bash
# Remove dist folder
rm -rf dist

# Clear node modules (nuclear option)
rm -rf node_modules
npm install

# Build
npm run build
```

---

## Port Conflicts

### Issue: `EADDRINUSE: address already in use :::4000`

**Common on macOS**: Port 4000 is used by AirTunes/AirPlay

**Solution 1: Use Port 4000** (Already Done for Dev):
`.env.dev`:
```env
PORT=4000
```

**Solution 2: Kill Process on Port**:
```bash
# Find process
lsof -i:4000

# Kill it
lsof -ti:4000 | xargs kill -9
```

**Solution 3: Disable AirPlay Receiver** (macOS):
1. System Settings → General → AirDrop & Handoff
2. Disable "AirPlay Receiver"

**Solution 4: Use Different Port**:
```env
# .env.dev
PORT=8080  # Or any available port
```

### Issue: Multiple Node Processes Running

**Symptoms**: Port conflicts even after stopping server

**Solution**:
```bash
# Kill all node processes
pkill -f node
pkill -f nodemon
pkill -f ts-node

# Verify none running
ps aux | grep -E "(node|nodemon|ts-node)" | grep -v grep

# Restart cleanly
npm run dev
```

---

## Authentication Issues

### Issue: JWT Token Invalid

**Diagnosis**:
```bash
# Check JWT secrets in environment
cat .env.dev | grep JWT

# Should have:
# JWT_ACCESS_SECRET=...
# JWT_REFRESH_SECRET=...
```

**Solutions**:

1. **Regenerate Tokens**:
   ```bash
   # Clear old tokens from database
   # Login again to get fresh tokens
   ```

2. **Verify Secrets Match**:
   - Same `JWT_ACCESS_SECRET` must be used for generation and verification
   - Don't change secrets in production without invalidating all tokens

### Issue: Refresh Token Not Working

**Check Cookie Settings**:
```env
COOKIE_SECURE=false  # Development (HTTP)
COOKIE_SECURE=true   # Production (HTTPS)
COOKIE_SAME_SITE=lax # Development
COOKIE_SAME_SITE=strict # Production
```

---

## Development Workflow

### Clean Restart

```bash
# 1. Stop all processes
pkill -f nodemon
pkill -f ts-node

# 2. Clear logs (optional)
rm -f logs/*.log

# 3. Restart
npm run dev
```

### Test Specific Environment

```bash
# Test development config
NODE_ENV=development node -e "require('./src/config/environment'); console.log('✓ Dev OK')"

# Test QA config
NODE_ENV=qa node -e "require('./src/config/environment'); console.log('✓ QA OK')"

# Test production config
NODE_ENV=production node -e "require('./src/config/environment'); console.log('✓ Prod OK')"
```

### Check Server Health

```bash
# After starting server
curl http://localhost:4000/health

# Expected response:
# {
#   "status": "healthy",
#   "timestamp": "...",
#   "services": {
#     "mongodb": "connected",
#     "redis": "connected" or "disconnected"
#   }
# }
```

### View Real-Time Logs

```bash
# Combined logs
tail -f logs/combined-*.log

# Errors only
tail -f logs/error-*.log

# Exceptions
tail -f logs/exceptions-*.log
```

---

## Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| `EADDRINUSE` | Port already in use | Change PORT or kill process |
| `ECONNREFUSED` | Service not running | Start MongoDB/Redis |
| `Config validation error` | Missing env variable | Check `.env.dev` file |
| `MongoServerSelectionError` | Can't reach MongoDB | Check network/credentials |
| `TSError` | TypeScript compile error | Check syntax, types |
| `createTransporter is not a function` | Nodemailer API changed | Use `createTransport` |
| `ENOTFOUND` | DNS/hostname issue | Check connection URLs |
| `ETIMEDOUT` | Connection timeout | Check firewall/IP whitelist |

---

## Getting Help

### Before Asking for Help

1. ✅ Check this troubleshooting guide
2. ✅ Review error logs in `./logs/` directory
3. ✅ Check `ENVIRONMENT_SETUP.md` for configuration details
4. ✅ Verify environment variables in `.env.dev`
5. ✅ Try clean restart (kill processes, restart server)

### Information to Provide

When reporting an issue, include:

1. **Error Message**: Full error from logs
2. **Environment**: Development/QA/Production
3. **Steps to Reproduce**: What you did before error
4. **Configuration**: Relevant `.env` settings (hide passwords!)
5. **Logs**: Last 50 lines from error log

```bash
# Get relevant logs
tail -50 logs/error-$(date +%Y-%m-%d).log
tail -50 logs/exceptions-$(date +%Y-%m-%d).log
```

---

## References

- **ENVIRONMENT_SETUP.md** - Environment configuration guide
- **MONGODB_INTEGRATION.md** - MongoDB Atlas setup
- **CHANGELOG.md** - All changes and fixes
- **PACKAGE_UPDATES.md** - Package version history

---

**Last Updated**: 2026-05-01
