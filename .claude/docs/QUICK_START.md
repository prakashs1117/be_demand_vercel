# 🚀 Quick Start Guide

Get your enterprise Node.js API running in 5 minutes!

## Prerequisites Check

```bash
node --version  # Should be >= 18.0.0
npm --version   # Should be >= 9.0.0
```

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Setup Environment

```bash
# Copy example env file
cp .env.example .env
```

**Minimal configuration for local development:**

Edit `.env` and set these values:

```env
# Application
NODE_ENV=development
PORT=5000

# MongoDB (using default local MongoDB)
MONGODB_URI=mongodb://localhost:27017/
MONGODB_DEFAULT_DB=enterprise_api_master

# JWT Secrets (for development only!)
JWT_ACCESS_SECRET=dev-access-secret-change-in-production
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production

# Cookie
COOKIE_SECRET=dev-cookie-secret-change-in-production
COOKIE_DOMAIN=localhost
COOKIE_SECURE=false

# Redis (optional for development)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Email (optional - emails won't be sent in dev)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@localhost

# CORS
CORS_ORIGIN=http://localhost:4000
CORS_CREDENTIALS=true

# File Upload (local for development)
USE_S3=false
UPLOAD_DIR=./uploads
```

## Step 3: Start Dependencies

### Option A: Using Docker (Recommended)

```bash
# Start MongoDB and Redis
docker-compose -f docker-compose.dev.yml up -d
```

Create `docker-compose.dev.yml`:

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  mongodb_data:
```

### Option B: Install Locally

**MongoDB:**
```bash
# macOS
brew tap mongodb/brew
brew install mongodb-community@6.0
brew services start mongodb-community@6.0

# Ubuntu/Debian
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Redis (Optional):**
```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis
```

## Step 4: Start Development Server

```bash
npm run dev
```

You should see:

```
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 Enterprise Express API                                   ║
║                                                               ║
║   Environment: DEVELOPMENT                                    ║
║   Port: 5000                                                  ║
║   Version: v1                                                 ║
║                                                               ║
║   📚 API Documentation: http://localhost:4000/api/v1/docs     ║
║   ❤️  Health Check: http://localhost:4000/health             ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
```

## Step 5: Test the API

### Health Check

```bash
curl http://localhost:4000/health
```

### Register a User

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234",
    "confirmPassword": "Test1234",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234"
  }'
```

Copy the `accessToken` from the response.

### Get Current User

```bash
curl http://localhost:4000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Step 6: Explore API Documentation

Open your browser and visit:

**http://localhost:4000/api/v1/docs**

You'll see the interactive Swagger UI with all available endpoints!

## Common Commands

```bash
# Development with auto-reload
npm run dev

# Build TypeScript
npm run build

# Run production build
npm start

# Run tests
npm test

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

## Project Structure

```
src/
├── modules/
│   └── auth/          # Authentication endpoints
│       ├── controllers/   → Handle requests
│       ├── services/      → Business logic
│       ├── middlewares/   → Auth guards
│       ├── models/        → Database models
│       └── routes.ts      → API routes
├── config/            # Configuration files
├── shared/            # Shared utilities
└── database/          # Database management
```

## Next Steps

1. **Explore the Documentation**
   - Read [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system design
   - Read [MULTI_TENANT.md](./docs/MULTI_TENANT.md) for multi-tenancy guide

2. **Add Your Features**
   - Create new modules in `src/modules/`
   - Follow the existing structure (controllers, services, models)

3. **Configure Production**
   - Generate strong JWT secrets
   - Setup email service (SendGrid, AWS SES, etc.)
   - Configure AWS S3 for file uploads
   - Setup monitoring and logging

4. **Deploy**
   - Read [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for deployment options
   - Choose: VPS, Docker, or Kubernetes

## Troubleshooting

### MongoDB Connection Failed

**Error:** `MongoServerError: connect ECONNREFUSED`

**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not, start it
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Redis Connection Warning

**Warning:** `Redis connection failed, continuing without Redis`

**Solution:** Redis is optional for development. The app will work without it, but rate limiting will use memory store.

```bash
# Start Redis
# macOS: brew services start redis
# Linux: sudo systemctl start redis
```

### Port Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::4000`

**Solution:**
```bash
# Find process using port 4000
lsof -i :4000

# Kill the process
kill -9 <PID>

# Or change PORT in .env
PORT=5001
```

### TypeScript Path Aliases Not Working

**Error:** `Cannot find module '@config/...'`

**Solution:**
```bash
# Make sure tsconfig-paths is installed
npm install tsconfig-paths

# Make sure nodemon.json has the right exec command
"exec": "ts-node -r tsconfig-paths/register src/server.ts"
```

## Need Help?

- 📚 Read the full documentation in `/docs`
- 🐛 Report issues on GitHub
- 💬 Ask questions in Discussions
- 📧 Email: support@example.com

## What's Next?

Try these tutorials:

1. **Create a new endpoint**
   - Add a new route in `src/modules/auth/routes.ts`
   - Create controller method
   - Test in Swagger UI

2. **Add a new module**
   - Create `src/modules/posts/`
   - Follow auth module structure
   - Register routes in `app.ts`

3. **Customize authentication**
   - Modify JWT expiry times
   - Add 2FA support
   - Implement OAuth providers

Happy coding! 🎉
