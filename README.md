# Enterprise Node.js + Express + MongoDB Backend

> Production-ready, enterprise-grade REST API with multi-tenant support, built with TypeScript, Express.js, and MongoDB.

## 🚀 Features

- ✅ **TypeScript** - Type-safe development experience
- ✅ **Multi-Tenant Architecture** - Separate database per tenant
- ✅ **JWT Authentication** - Access & refresh tokens with HTTP-only cookies
- ✅ **Role-Based Access Control** - Super admin, tenant admin, and user roles
- ✅ **Rate Limiting** - Redis-backed request throttling
- ✅ **Email Service** - Nodemailer integration with templates
- ✅ **File Uploads** - Local storage & AWS S3 support
- ✅ **API Documentation** - Auto-generated Swagger/OpenAPI docs
- ✅ **Logging & Monitoring** - Winston with daily log rotation
- ✅ **Security** - Helmet, CORS, data sanitization, HPP protection
- ✅ **Validation** - Request validation with Joi
- ✅ **Error Handling** - Centralized error handling middleware
- ✅ **Health Checks** - Readiness and liveness probes

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB >= 5.0
- Redis >= 6.0 (optional but recommended)

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd enterprise-express-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup environment variables

**⚡ Quick Start (Already Configured)**:
The development environment is pre-configured with MongoDB Atlas. Just run:

```bash
npm run dev
```

**🔧 Custom Configuration**:
For QA or Production, create environment-specific files:

```bash
# Development (already configured)
cp .env.example .env.dev

# QA/Staging
cp .env.example .env.qa

# Production
cp .env.example .env.prod
```

Edit your environment file with configuration:

```env
# Application
NODE_ENV=development
PORT=4000

# MongoDB Atlas (Cloud Database)
MONGODB_URI=mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:<db_password>@cluster0.u3q5tl2.mongodb.net/?appName=Cluster0
MONGODB_PASSWORD=your-mongodb-password-here
MONGODB_DEFAULT_DB=enterprise_api_dev

# JWT Secrets (Change these in production!)
JWT_ACCESS_SECRET=your-super-secret-access-token-key
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key

# Redis (Optional)
REDIS_HOST=localhost
REDIS_PORT=6379

# Email (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=noreply@yourdomain.com
```

**📚 Detailed Configuration**: See [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)

### 4. MongoDB Atlas Setup

This project uses **MongoDB Atlas** (cloud database):

✅ **Already Configured** for development!
- Connection URL: `mongodb+srv://...@cluster0.u3q5tl2.mongodb.net/`
- Database: `enterprise_api_dev`
- User: `Vercel-Admin-demand-atlas-chestnut-park`

**For QA/Production**:
1. Go to [MongoDB Atlas Dashboard](https://cloud.mongodb.com/)
2. **Network Access** → Whitelist your IP
3. **Database Access** → Use existing credentials or create new user
4. Update `.env.qa` or `.env.prod` with password

See [MONGODB_INTEGRATION.md](./MONGODB_INTEGRATION.md) for detailed setup.

### 5. Start Redis (Optional)

Redis is optional but recommended for rate limiting:

```bash
# Using Docker
docker run -d -p 6379:6379 --name redis redis:latest

# Or use your local Redis installation
redis-server
```

Server will start without Redis (with warning logs).

## 🚦 Running the Application

### Development Mode (Port 4000)

```bash
npm run dev
```

Server will start at `http://localhost:4000`

**Note**: Port changed from 5000 to 4000 to avoid conflicts with macOS AirTunes.

### QA Environment

```bash
npm run dev:qa
```

Uses `.env.qa` configuration on port 4000

### Production Build

```bash
npm run build
npm run start:prod
```

### Production Mode with PM2

```bash
npm install -g pm2
npm run build
NODE_ENV=production pm2 start dist/server.js --name "api" -i max
```

### Environment-Specific Commands

| Command | Environment | Port | Config File |
|---------|-------------|------|-------------|
| `npm run dev` | Development | 4000 | `.env.dev` |
| `npm run dev:qa` | QA/Staging | 5000 | `.env.qa` |
| `npm run start:prod` | Production | 5000 | `.env.prod` |

## 📚 API Documentation

Once the server is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:4000/api/v1/docs (Development)
- **Swagger JSON**: http://localhost:4000/api/v1/docs.json
- **Health Check**: http://localhost:4000/health

## 🔐 Authentication

### Register a new user

```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Login

```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

Response includes `accessToken` in body and `refreshToken` in HTTP-only cookie.

### Using the Access Token

Include the access token in the Authorization header for protected routes:

```bash
GET /api/v1/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## 📁 Project Structure

```
├── src/
│   ├── config/             # Configuration files
│   │   ├── database.ts     # MongoDB connection
│   │   ├── redis.ts        # Redis connection
│   │   ├── environment.ts  # Environment variables
│   │   └── swagger.ts      # API documentation config
│   ├── modules/            # Feature modules
│   │   ├── auth/           # Authentication module
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── middlewares/
│   │   │   ├── models/
│   │   │   ├── validators/
│   │   │   └── routes.ts
│   │   ├── users/          # User management
│   │   ├── tenants/        # Tenant management
│   │   └── files/          # File upload
│   ├── shared/             # Shared utilities
│   │   ├── middlewares/    # Global middlewares
│   │   ├── utils/          # Helper functions
│   │   ├── interfaces/     # TypeScript interfaces
│   │   ├── constants/      # Constants
│   │   └── errors/         # Custom error classes
│   ├── database/           # Database utilities
│   │   ├── tenantManager.ts
│   │   └── migrations/
│   ├── app.ts              # Express app setup
│   └── server.ts           # Server entry point
├── logs/                   # Application logs
├── uploads/                # File uploads
└── tests/                  # Test files
```

## 🏗️ Architecture

### Multi-Tenant Database Strategy

This application uses **separate database per tenant** approach:

- **Master Database**: Stores tenant metadata and super admin users
- **Tenant Databases**: Each tenant gets its own isolated database
- **Automatic Provisioning**: Tenant databases are created automatically

### Authentication Flow

1. User registers/logs in
2. Server generates JWT access token (15min) and refresh token (7d)
3. Refresh token stored in Redis and HTTP-only cookie
4. Access token sent in response body
5. Client includes access token in Authorization header
6. When access token expires, use refresh token to get new one

### Request Flow

```
Request → Rate Limiter → CORS → Body Parser → Routes → Auth Middleware → Controller → Service → Repository → Database
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🔒 Security

- **Helmet**: Sets security HTTP headers
- **CORS**: Configured for specific origins
- **Rate Limiting**: Prevents abuse
- **Data Sanitization**: Protects against NoSQL injection
- **HPP**: Prevents HTTP parameter pollution
- **bcrypt**: Password hashing with configurable rounds
- **JWT**: Secure token-based authentication
- **HTTP-only Cookies**: Prevents XSS attacks on tokens

## 📊 Monitoring

### Health Check Endpoints

- **Health**: `GET /health` - Overall system health
- **Readiness**: `GET /health/ready` - Check if app is ready to serve traffic
- **Liveness**: `GET /health/live` - Check if app is alive

### Logging

Logs are stored in the `logs/` directory:

- `combined-YYYY-MM-DD.log` - All logs
- `error-YYYY-MM-DD.log` - Error logs only
- `exceptions-YYYY-MM-DD.log` - Uncaught exceptions
- `rejections-YYYY-MM-DD.log` - Unhandled promise rejections

## 🚢 Deployment

### Docker Deployment

```bash
# Build image
docker build -t enterprise-api .

# Run container
docker run -d -p 5000:4000 --env-file .env enterprise-api
```

### Kubernetes Deployment

See `DEPLOYMENT.md` for detailed Kubernetes configuration.

### Environment-Specific Configurations

- **Development**: Full logging, debug mode
- **Production**: Minimal logging, optimized, secure cookies

## 📖 Additional Documentation

### ⚡ Quick Reference
- **[CHANGELOG.md](./CHANGELOG.md)** - All changes, bug fixes, and updates
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Common issues and solutions
- **[ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)** - Complete environment configuration guide
- **[MONGODB_INTEGRATION.md](./MONGODB_INTEGRATION.md)** - MongoDB Atlas setup and integration
- **[PACKAGE_UPDATES.md](./PACKAGE_UPDATES.md)** - Package version history

### 📌 Key Information

#### Latest Changes (2026-05-01)
- ✅ MongoDB Atlas cloud database integrated
- ✅ Environment-based configuration (dev, qa, prod)
- ✅ Fixed nodemailer 8.x compatibility issue
- ✅ Development port changed to 4000 (from 5000)
- ✅ Automatic password replacement in MongoDB URI

#### Breaking Changes
- Development port: **5000 → 4000** (macOS AirTunes conflict)
- Environment files now required: `.env.dev`, `.env.qa`, `.env.prod`
- MongoDB password stored separately from connection URI

#### Quick Troubleshooting
```bash
# Server won't start
tail -50 logs/error-*.log

# Test MongoDB connection
curl http://localhost:4000/health

# Check environment loading
NODE_ENV=dev node -e "require('./src/config/environment')"

# Kill all processes
pkill -f "node|nodemon|ts-node"
```

See **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** for complete guide.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📝 License

MIT License - see LICENSE file for details

## 👥 Support

For support, email support@example.com or open an issue in the repository.
