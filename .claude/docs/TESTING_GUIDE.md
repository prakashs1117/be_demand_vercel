# API Testing Guide

Complete guide to test your Enterprise Express API with curl commands and interactive tools.

## Prerequisites

- Server running on `http://localhost:4000`
- `curl` installed (comes with macOS/Linux)
- `jq` (optional, for pretty JSON output): `brew install jq`

---

## Quick Test Commands

### 1. Health Check ✅

```bash
curl http://localhost:4000/health | jq
```

**Expected Response:**
```json
{
  "success": true,
  "timestamp": "2026-05-01T16:44:26.957Z",
  "service": "Enterprise Express API",
  "version": "v1",
  "uptime": 41.095612584,
  "environment": "dev",
  "checks": {
    "database": "healthy",
    "redis": "healthy"
  }
}
```

---

## Authentication Flow

### 2. Register a New User

Create a test user file:

```bash
cat > /tmp/register.json << 'EOF'
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
EOF
```

Register the user:

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d @/tmp/register.json | jq
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "user": {
      "id": "69f4d8ffe6e3572a2b83cdf1",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "tenant_admin",
      "isEmailVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the access token** for use in subsequent requests!

---

### 3. Login

Create login file:

```bash
cat > /tmp/login.json << 'EOF'
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
EOF
```

Login:

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d @/tmp/login.json | jq
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "69f4d8ffe6e3572a2b83cdf1",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "tenant_admin"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 4. Get Current User (Protected Route)

Save your access token to a variable:

```bash
# Replace with your actual token
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

Get current user:

```bash
curl http://localhost:4000/api/v1/auth/me \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "69f4d8ffe6e3572a2b83cdf1",
      "email": "john.doe@example.com",
      "role": "tenant_admin"
    }
  }
}
```

---

### 5. Refresh Token

```bash
cat > /tmp/refresh.json << 'EOF'
{
  "refreshToken": "YOUR_REFRESH_TOKEN_HERE"
}
EOF

curl -X POST http://localhost:4000/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d @/tmp/refresh.json | jq
```

---

### 6. Logout

```bash
curl -X POST http://localhost:4000/api/v1/auth/logout \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## Testing Rate Limiting

The API uses Redis Cloud for rate limiting. Try making multiple requests rapidly:

```bash
# Make 10 requests in a row
for i in {1..10}; do
  echo "Request $i:"
  curl -s http://localhost:4000/health | jq '.success'
  sleep 0.1
done
```

If you exceed the rate limit (1000 requests per 15 minutes in dev), you'll get:

```json
{
  "success": false,
  "message": "Too many requests, please try again later."
}
```

---

## Testing Validation Errors

### Invalid Email Format

```bash
cat > /tmp/invalid.json << 'EOF'
{
  "email": "not-an-email",
  "password": "Test1234!",
  "confirmPassword": "Test1234!",
  "firstName": "John",
  "lastName": "Doe"
}
EOF

curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d @/tmp/invalid.json | jq
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### Password Mismatch

```bash
cat > /tmp/mismatch.json << 'EOF'
{
  "email": "test@example.com",
  "password": "Test1234!",
  "confirmPassword": "Different123!",
  "firstName": "John",
  "lastName": "Doe"
}
EOF

curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d @/tmp/mismatch.json | jq
```

---

## Interactive API Documentation (Swagger UI)

The **easiest way to test** is using the interactive Swagger documentation:

### Open in Browser:

```
http://localhost:4000/api/v1/docs
```

### How to Use Swagger UI:

1. **Click on any endpoint** to expand it
2. **Click "Try it out"** button
3. **Fill in the parameters** in the form
4. **Click "Execute"** to send the request
5. **See the response** below with status code, headers, and body

### Authenticate in Swagger:

1. Register/Login using the `/auth/register` or `/auth/login` endpoint
2. Copy the `accessToken` from the response
3. Click the **"Authorize"** button (lock icon) at the top
4. Paste: `Bearer YOUR_ACCESS_TOKEN`
5. Click "Authorize"
6. Now all protected endpoints will use your token automatically!

---

## Testing with Postman

### Import Collection:

1. Open Postman
2. Click "Import"
3. Select "Link" tab
4. Enter: `http://localhost:4000/api/v1/docs-json`
5. Postman will import all endpoints automatically

### Environment Variables:

Create a Postman environment with:

```json
{
  "baseUrl": "http://localhost:4000",
  "accessToken": "",
  "refreshToken": ""
}
```

Use `{{baseUrl}}` and `{{accessToken}}` in your requests.

---

## Testing Database (MongoDB Atlas)

### View Data in MongoDB Compass:

1. **Download MongoDB Compass**: https://www.mongodb.com/try/download/compass
2. **Connect with URI**:
   ```
   mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:Wehv0Nq8uEwqU2qz@cluster0.u3q5tl2.mongodb.net/
   ```
3. **Select database**: `enterprise_api_dev`
4. **View collections**:
   - `users` - Registered users
   - `refreshtokens` - Active refresh tokens

### Using mongosh (Terminal):

```bash
# Install mongosh
brew install mongosh

# Connect
mongosh "mongodb+srv://Vercel-Admin-demand-atlas-chestnut-park:Wehv0Nq8uEwqU2qz@cluster0.u3q5tl2.mongodb.net/"

# Use database
use enterprise_api_dev

# Show collections
show collections

# Find all users
db.users.find().pretty()

# Count users
db.users.countDocuments()

# Find user by email
db.users.findOne({ email: "john.doe@example.com" })
```

---

## Testing Redis Cloud

### Using redis-cli:

```bash
# Install redis-cli
brew install redis

# Connect to Redis Cloud
redis-cli -h redis-16480.c212.ap-south-1-1.ec2.cloud.redislabs.com \
  -p 16480 \
  -a VMbfB2coc5gLab2legMqLvXbsactipSx \
  --user default

# Check connection
PING

# View all keys
KEYS *

# Get rate limit for an IP
GET "rl:127.0.0.1"

# Monitor all Redis commands
MONITOR
```

---

## Complete Test Script

Save this as `test-api.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:4000"

echo "=== API Testing Script ==="
echo ""

# 1. Health Check
echo "1. Testing Health Check..."
curl -s "$BASE_URL/health" | jq '.checks'
echo ""

# 2. Register User
echo "2. Registering new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$(date +%s)'@example.com",
    "password": "Test1234!",
    "confirmPassword": "Test1234!",
    "firstName": "Test",
    "lastName": "User"
  }')

echo "$REGISTER_RESPONSE" | jq '.data.user'
TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.data.accessToken')
echo "Access Token: ${TOKEN:0:50}..."
echo ""

# 3. Get Current User
echo "3. Getting current user..."
curl -s "$BASE_URL/api/v1/auth/me" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.user'
echo ""

# 4. Logout
echo "4. Logging out..."
curl -s -X POST "$BASE_URL/api/v1/auth/logout" \
  -H "Authorization: Bearer $TOKEN" | jq '.success'
echo ""

echo "=== Testing Complete! ==="
```

Make it executable and run:

```bash
chmod +x test-api.sh
./test-api.sh
```

---

## Monitoring Logs

### Application Logs:

```bash
# Watch combined logs
tail -f logs/combined-2026-05-01.log | grep -v "GET /health"

# Watch error logs
tail -f logs/error-2026-05-01.log

# Watch exception logs
tail -f logs/exceptions-2026-05-01.log
```

### Filter Logs:

```bash
# Show only errors
tail -f logs/combined-2026-05-01.log | grep "error"

# Show authentication events
tail -f logs/combined-2026-05-01.log | grep "auth"

# Show Redis events
tail -f logs/combined-2026-05-01.log | grep -i "redis"
```

---

## Common Issues

### Issue: "ECONNREFUSED" Error

**Cause**: Server is not running

**Fix**:
```bash
npm run dev
```

---

### Issue: "Invalid token" or "Token expired"

**Cause**: Access token expired (15 minutes)

**Fix**: Get a new token by logging in again

---

### Issue: Rate limit exceeded

**Cause**: Too many requests (>1000 in 15 min in dev)

**Fix**: Wait 15 minutes or flush Redis:
```bash
redis-cli -h redis-16480.c212.ap-south-1-1.ec2.cloud.redislabs.com \
  -p 16480 -a VMbfB2coc5gLab2legMqLvXbsactipSx FLUSHDB
```

---

### Issue: "Email already exists"

**Cause**: User already registered

**Fix**: Use different email or login with existing credentials

---

## Performance Testing

### Using Apache Bench (ab):

```bash
# Install (comes with macOS)
# Test health endpoint - 1000 requests, 10 concurrent
ab -n 1000 -c 10 http://localhost:4000/health
```

### Using wrk:

```bash
# Install
brew install wrk

# Test health endpoint - 10 threads, 100 connections, 30 seconds
wrk -t10 -c100 -d30s http://localhost:4000/health
```

---

## Security Testing

### Test CORS:

```bash
curl -X OPTIONS http://localhost:4000/api/v1/auth/register \
  -H "Origin: http://localhost:3001" \
  -H "Access-Control-Request-Method: POST" \
  -v
```

### Test Authentication:

```bash
# Try accessing protected route without token
curl http://localhost:4000/api/v1/auth/me
# Expected: 401 Unauthorized

# Try with invalid token
curl http://localhost:4000/api/v1/auth/me \
  -H "Authorization: Bearer invalid-token"
# Expected: 401 Unauthorized
```

---

## Next Steps

1. ✅ **Test all authentication endpoints** using Swagger UI
2. ✅ **Monitor logs** while testing
3. ✅ **Check MongoDB** to see stored data
4. ✅ **Test rate limiting** by making rapid requests
5. ✅ **Run the test script** for automated testing
6. 📝 **Add your own modules** and test them the same way

---

## Need Help?

- 📚 Read the [API Documentation](http://localhost:4000/api/v1/docs)
- 📖 Check [QUICK_START.md](./QUICK_START.md)
- 🔍 See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- 💬 Ask questions in project discussions
