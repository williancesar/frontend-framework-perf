# Deployment Guide

## Docker Deployment

### 1. Create Dockerfile

**File: `Dockerfile`**

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/prisma ./prisma

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### 2. Create docker-compose.yml

**File: `docker-compose.yml`**

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/pokedex
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - JWT_ACCESS_EXPIRES_IN=3600
      - JWT_REFRESH_EXPIRES_IN=604800
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=http://localhost:3000
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    restart: unless-stopped

  db:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: pokedex
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ../pokedex_schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### 3. Create .dockerignore

**File: `.dockerignore`**

```
node_modules
.next
.git
.gitignore
.env*.local
README.md
IMPLEMENTATION.md
PROJECT_SUMMARY.md
DEPLOYMENT.md
```

### 4. Update next.config.ts for Docker

Add to `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  output: 'standalone',  // Add this for Docker
  // ... rest of config
};
```

### 5. Deploy with Docker Compose

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## Vercel Deployment

### 1. Prerequisites

- GitHub repository
- Vercel account
- PostgreSQL database (Vercel Postgres, Supabase, or RDS)
- Redis instance (Upstash, Redis Cloud, or ElastiCache)

### 2. Setup

1. **Connect GitHub repo to Vercel**
   - Go to vercel.com
   - Click "Import Project"
   - Select your repository

2. **Configure Build Settings**
   ```
   Framework Preset: Next.js
   Build Command: npm run build
   Output Directory: .next
   Install Command: npm install
   ```

3. **Add Environment Variables**
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `REDIS_URL` - Your Redis connection string
   - `JWT_SECRET` - Random 32+ character string
   - `JWT_REFRESH_SECRET` - Different random 32+ character string
   - `JWT_ACCESS_EXPIRES_IN` - "3600"
   - `JWT_REFRESH_EXPIRES_IN` - "604800"
   - `NEXT_PUBLIC_API_URL` - Your Vercel URL

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically deploy on git push

### 3. Database Setup

For Vercel Postgres:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Create Postgres database
vercel postgres create

# Get connection string
vercel env pull .env.local
```

### 4. Prisma Migrations

```bash
# Run migrations on production database
DATABASE_URL="your-production-url" npx prisma migrate deploy
```

## AWS Deployment

### 1. Services Required

- **ECS/EKS**: Container orchestration
- **RDS**: PostgreSQL database
- **ElastiCache**: Redis cache
- **ALB**: Load balancer
- **ECR**: Docker registry

### 2. RDS Setup

```bash
# Create PostgreSQL RDS instance
aws rds create-db-instance \
  --db-instance-identifier pokedex-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 14.7 \
  --master-username postgres \
  --master-user-password YOUR_PASSWORD \
  --allocated-storage 20

# Get connection string
aws rds describe-db-instances \
  --db-instance-identifier pokedex-db \
  --query 'DBInstances[0].Endpoint.Address'
```

### 3. ElastiCache Setup

```bash
# Create Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id pokedex-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1

# Get endpoint
aws elasticache describe-cache-clusters \
  --cache-cluster-id pokedex-redis \
  --show-cache-node-info
```

### 4. ECS Deployment

```bash
# Build and push Docker image
docker build -t pokedex-nextjs .
aws ecr get-login-password | docker login --username AWS --password-stdin YOUR_ECR_URL
docker tag pokedex-nextjs:latest YOUR_ECR_URL/pokedex-nextjs:latest
docker push YOUR_ECR_URL/pokedex-nextjs:latest

# Create ECS task definition (task-definition.json)
# Create ECS service
# Configure ALB
```

## Environment Variables by Platform

### Development
```bash
DATABASE_URL=postgresql://localhost:5432/pokedex
REDIS_URL=redis://localhost:6379
```

### Docker
```bash
DATABASE_URL=postgresql://postgres:password@db:5432/pokedex
REDIS_URL=redis://redis:6379
```

### Vercel
```bash
DATABASE_URL=postgresql://username:password@host.vercel-postgres.com:5432/pokedex
REDIS_URL=redis://default:password@host.upstash.io:6379
```

### AWS
```bash
DATABASE_URL=postgresql://user:pass@pokedex-db.region.rds.amazonaws.com:5432/pokedex
REDIS_URL=redis://pokedex-redis.cache.amazonaws.com:6379
```

## Production Checklist

### Security
- [ ] Change JWT secrets to secure random strings (use `openssl rand -base64 32`)
- [ ] Use environment variables, never commit secrets
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Set secure cookie flags
- [ ] Enable rate limiting
- [ ] Use security headers

### Performance
- [ ] Enable Redis caching
- [ ] Configure database connection pooling
- [ ] Set up CDN for static assets
- [ ] Enable gzip/brotli compression
- [ ] Optimize images
- [ ] Monitor memory usage
- [ ] Set up logging

### Database
- [ ] Run migrations
- [ ] Seed initial data (types, abilities)
- [ ] Set up backups
- [ ] Configure read replicas (if needed)
- [ ] Index optimization
- [ ] Monitor slow queries

### Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Add performance monitoring (New Relic, Datadog)
- [ ] Configure alerts
- [ ] Set up logging (CloudWatch, Papertrail)
- [ ] Monitor Redis hit rates
- [ ] Track API response times

## Scaling Considerations

### Horizontal Scaling
- **Multiple App Instances**: JWT stateless auth supports this
- **Load Balancer**: Distribute traffic across instances
- **Session Storage**: Redis for shared state

### Vertical Scaling
- **Database**: Increase RDS instance size
- **Redis**: Increase cache size
- **App**: Increase container resources

### Caching Strategy
- **CDN**: CloudFlare/CloudFront for static assets
- **Redis**: Application-level caching
- **Database**: Query result caching
- **Edge Caching**: Vercel Edge Network

## Cost Optimization

### Free Tier Options
- **Database**: Supabase (free 500MB)
- **Redis**: Upstash (free 10K requests/day)
- **Hosting**: Vercel (free hobby plan)

### Paid Recommendations
- **Database**: AWS RDS ($15-50/month)
- **Redis**: ElastiCache ($15-30/month)
- **Hosting**: AWS ECS/Fargate ($20-40/month)

## Rollback Strategy

```bash
# Docker Compose
docker-compose down
docker-compose up -d --build previous-version

# Vercel
vercel rollback

# AWS ECS
aws ecs update-service --service pokedex --task-definition previous-version
```

## Health Checks

Add health check endpoint:

**File: `app/api/health/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';

export async function GET() {
  try {
    // Check database
    await prisma.$queryRaw`SELECT 1`;

    // Check Redis
    await redis.ping();

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        redis: 'up',
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
```

## CI/CD Pipeline

### GitHub Actions

**File: `.github/workflows/deploy.yml`**

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Generate Prisma Client
        run: npx prisma generate

      - name: Build
        run: npm run build

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

## Troubleshooting

### Build Issues
```bash
# Clear Next.js cache
rm -rf .next

# Regenerate Prisma Client
npx prisma generate

# Clear node_modules
rm -rf node_modules && npm install
```

### Database Connection
```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check migrations
npx prisma migrate status
```

### Redis Connection
```bash
# Test Redis
redis-cli -u $REDIS_URL ping
```
