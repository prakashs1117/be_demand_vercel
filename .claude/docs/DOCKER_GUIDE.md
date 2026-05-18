# Docker Setup Guide

Complete guide for running the Enterprise Express API with Docker.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Development Setup](#development-setup)
- [Production Setup](#production-setup)
- [Docker Commands Reference](#docker-commands-reference)
- [Troubleshooting](#troubleshooting)
- [Advanced Topics](#advanced-topics)

---

## Prerequisites

### Required Software

1. **Docker Desktop** (includes Docker Engine and Docker Compose)
   - macOS: https://docs.docker.com/desktop/install/mac-install/
   - Windows: https://docs.docker.com/desktop/install/windows-install/
   - Linux: https://docs.docker.com/desktop/install/linux-install/

2. **Verify Installation:**
   ```bash
   docker --version          # Should be 20.10+ or higher
   docker-compose --version  # Should be 2.0+ or higher
   ```

---

## Quick Start

### 1. Copy Environment Template

```bash
cp .env.docker .env
```

### 2. Edit Environment Variables

```bash
nano .env  # or use your preferred editor
```

**Minimum required changes:**
- Generate JWT secrets: `openssl rand -base64 32`
- Set `JWT_ACCESS_SECRET`
- Set `JWT_REFRESH_SECRET`
- Set `COOKIE_SECRET`

### 3. Start Development Environment

```bash
docker-compose -f docker-compose.dev.yml up
```

### 4. Access the Application

- **API**: http://localhost:4000
- **Health Check**: http://localhost:4000/health
- **Swagger Docs**: http://localhost:4000/api/v1/docs
- **MongoDB**: `localhost:27017` (username: `admin`, password: from `.env`)
- **Redis**: `localhost:6379`

---

## Development Setup

### Architecture

```
┌─────────────────────────────────────────────────┐
│               Docker Network                     │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │   App    │  │  MongoDB │  │  Redis   │      │
│  │  :4000   │──│  :27017  │──│  :6379   │      │
│  └──────────┘  └──────────┘  └──────────┘      │
│       │                                          │
└───────┼──────────────────────────────────────────┘
        │
   Host Machine
   (Hot Reload)
```

### Start Development

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up

# Start in background
docker-compose -f docker-compose.dev.yml up -d

# Rebuild after changes
docker-compose -f docker-compose.dev.yml up --build

# View specific service logs
docker-compose -f docker-compose.dev.yml logs -f app
docker-compose -f docker-compose.dev.yml logs -f mongo
docker-compose -f docker-compose.dev.yml logs -f redis
```

### Hot Reload

The development setup includes **hot-reload** via volume mounting:
- Changes to `./src` are reflected immediately
- No need to rebuild container for code changes
- TypeScript compilation happens in real-time

### Access Services

```bash
# Access app container shell
docker-compose -f docker-compose.dev.yml exec app sh

# Access MongoDB shell
docker-compose -f docker-compose.dev.yml exec mongo mongosh -u admin -p devpassword

# Access Redis CLI
docker-compose -f docker-compose.dev.yml exec redis redis-cli
```

### Stop Development

```bash
# Stop services (keeps data)
docker-compose -f docker-compose.dev.yml down

# Stop and remove volumes (fresh start)
docker-compose -f docker-compose.dev.yml down -v
```

---

## Production Setup

### Prerequisites

1. Create production environment file:
   ```bash
   cp .env.docker .env.prod
   ```

2. **IMPORTANT**: Update ALL secrets in `.env.prod`:
   ```bash
   # Generate strong secrets
   openssl rand -base64 32  # For JWT_ACCESS_SECRET
   openssl rand -base64 32  # For JWT_REFRESH_SECRET
   openssl rand -base64 32  # For COOKIE_SECRET
   openssl rand -base64 32  # For REDIS_PASSWORD
   ```

3. Set production values:
   ```env
   NODE_ENV=production
   PORT=5000
   COOKIE_SECURE=true
   COOKIE_SAME_SITE=strict
   LOG_LEVEL=info
   RATE_LIMIT_MAX_REQUESTS=100
   CORS_ORIGIN=https://yourdomain.com
   ```

### Build Production Image

```bash
# Build optimized production image
docker build --target production -t enterprise-app:1.0.0 .

# Tag for registry
docker tag enterprise-app:1.0.0 yourregistry.com/enterprise-app:1.0.0

# Push to registry
docker push yourregistry.com/enterprise-app:1.0.0
```

### Start Production

```bash
# Start with production config
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d

# Check health
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Production Monitoring

```bash
# Check all services status
docker-compose -f docker-compose.prod.yml ps

# Real-time resource usage
docker stats

# Check logs for errors
docker-compose -f docker-compose.prod.yml logs --tail=100 app | grep ERROR
```

---

## Docker Commands Reference

### Service Management

```bash
# Start services
docker-compose -f docker-compose.dev.yml up

# Start in detached mode (background)
docker-compose -f docker-compose.dev.yml up -d

# Stop services
docker-compose -f docker-compose.dev.yml down

# Restart specific service
docker-compose -f docker-compose.dev.yml restart app

# Stop and remove everything (including volumes)
docker-compose -f docker-compose.dev.yml down -v
```

### Logs and Debugging

```bash
# View all logs
docker-compose -f docker-compose.dev.yml logs

# Follow logs (real-time)
docker-compose -f docker-compose.dev.yml logs -f

# Logs for specific service
docker-compose -f docker-compose.dev.yml logs -f app

# Last 100 lines
docker-compose -f docker-compose.dev.yml logs --tail=100 app
```

### Container Access

```bash
# Execute command in container
docker-compose -f docker-compose.dev.yml exec app sh

# Run as root
docker-compose -f docker-compose.dev.yml exec -u root app sh

# Execute npm command
docker-compose -f docker-compose.dev.yml exec app npm install new-package
```

### Database Operations

```bash
# MongoDB Shell
docker-compose -f docker-compose.dev.yml exec mongo mongosh -u admin -p devpassword

# Redis CLI
docker-compose -f docker-compose.dev.yml exec redis redis-cli

# Backup MongoDB
docker-compose -f docker-compose.prod.yml exec mongo mongodump --out /data/backup

# Restore MongoDB
docker-compose -f docker-compose.prod.yml exec mongo mongorestore /data/backup
```

### Volume Management

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect nodebeexpress_mongo_data_prod

# Remove unused volumes
docker volume prune

# Backup volume to tar
docker run --rm -v nodebeexpress_mongo_data_prod:/data -v $(pwd):/backup alpine tar czf /backup/mongo-backup.tar.gz -C /data .

# Restore volume from tar
docker run --rm -v nodebeexpress_mongo_data_prod:/data -v $(pwd):/backup alpine tar xzf /backup/mongo-backup.tar.gz -C /data
```

### Image Management

```bash
# List images
docker images

# Remove image
docker rmi enterprise-app:dev

# Remove all unused images
docker image prune -a

# Build specific stage
docker build --target development -t enterprise-app:dev .
docker build --target production -t enterprise-app:prod .
```

---

## Troubleshooting

### Issue: Port Already in Use

**Error**: `Bind for 0.0.0.0:4000 failed: port is already allocated`

**Solution:**
```bash
# Find process using the port
lsof -i :4000

# Kill the process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

### Issue: Container Won't Start

**Solution:**
```bash
# Check container logs
docker-compose -f docker-compose.dev.yml logs app

# Check if all required env vars are set
docker-compose -f docker-compose.dev.yml config

# Rebuild from scratch
docker-compose -f docker-compose.dev.yml down -v
docker-compose -f docker-compose.dev.yml build --no-cache
docker-compose -f docker-compose.dev.yml up
```

### Issue: MongoDB Connection Failed

**Error**: `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**
```bash
# Check if MongoDB is healthy
docker-compose -f docker-compose.dev.yml ps mongo

# Check MongoDB logs
docker-compose -f docker-compose.dev.yml logs mongo

# Restart MongoDB
docker-compose -f docker-compose.dev.yml restart mongo

# Wait for MongoDB to be ready
docker-compose -f docker-compose.dev.yml up -d mongo
sleep 10
docker-compose -f docker-compose.dev.yml up app
```

### Issue: Redis Connection Failed

**Solution:**
```bash
# Check Redis health
docker-compose -f docker-compose.dev.yml ps redis

# Test Redis connection
docker-compose -f docker-compose.dev.yml exec redis redis-cli ping

# Check logs
docker-compose -f docker-compose.dev.yml logs redis
```

### Issue: Hot Reload Not Working

**Solution:**
```bash
# Check if volume is mounted correctly
docker-compose -f docker-compose.dev.yml exec app ls -la /app/src

# Rebuild with fresh node_modules
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml build --no-cache
docker-compose -f docker-compose.dev.yml up
```

### Issue: Permission Denied

**Error**: `EACCES: permission denied`

**Solution:**
```bash
# Fix ownership (macOS/Linux)
sudo chown -R $(whoami):$(whoami) ./logs ./uploads

# Or run as root (not recommended for production)
docker-compose -f docker-compose.dev.yml exec -u root app chown -R nodejs:nodejs /app/logs
```

---

## Advanced Topics

### Multi-Environment Setup

```bash
# Development
docker-compose -f docker-compose.dev.yml up

# Staging
docker-compose -f docker-compose.prod.yml --env-file .env.staging up

# Production
docker-compose -f docker-compose.prod.yml --env-file .env.prod up
```

### Custom Network Configuration

```yaml
# docker-compose.override.yml
networks:
  app_network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.25.0.0/16
```

### Resource Limits

Already configured in `docker-compose.prod.yml`:
- **App**: 2 CPU, 1GB RAM
- **MongoDB**: 2 CPU, 2GB RAM
- **Redis**: 1 CPU, 1GB RAM

### Health Checks

All services have health checks:
- **App**: GET /health (HTTP 200)
- **MongoDB**: `db.runCommand("ping")`
- **Redis**: `PING` command

### Scaling

```bash
# Scale app instances (requires load balancer)
docker-compose -f docker-compose.prod.yml up -d --scale app=3

# Note: You'll need a reverse proxy (nginx, traefik) for load balancing
```

### CI/CD Integration

```yaml
# .github/workflows/docker-build.yml
name: Docker Build
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build image
        run: docker build --target production -t myapp:${{ github.sha }} .
      - name: Push to registry
        run: docker push myapp:${{ github.sha }}
```

---

## Best Practices

### Development

1. ✅ Use `.env` file, never commit secrets
2. ✅ Use volume mounts for hot-reload
3. ✅ Keep development data volatile (no persistence)
4. ✅ Use descriptive container names
5. ✅ Monitor logs regularly

### Production

1. ✅ Always use named volumes for data persistence
2. ✅ Set resource limits
3. ✅ Enable health checks
4. ✅ Use restart policies
5. ✅ Never expose MongoDB/Redis ports to host
6. ✅ Use strong, unique secrets
7. ✅ Enable logging to external service
8. ✅ Regular backups of volumes
9. ✅ Monitor resource usage
10. ✅ Use specific image tags, not `latest`

---

## Next Steps

1. ✅ Complete `.env` configuration
2. ✅ Start development environment
3. ✅ Test all endpoints via Swagger UI
4. ✅ Set up production environment
5. ✅ Configure CI/CD pipeline
6. ✅ Set up monitoring and alerts

---

## Support

- **Issues**: Create an issue in the repository
- **Documentation**: See `README.md` for API documentation
- **Testing**: See `TESTING_GUIDE.md` for testing strategies

---

**Docker Setup Complete! 🐳**
