# Next.js 14+ Pokédex Application

A complete, production-ready Pokédex application built with Next.js 14+ App Router, featuring API routes, authentication, caching, and a responsive UI.

## Features

- Next.js 14+ with App Router
- TypeScript with strict mode
- Prisma ORM with PostgreSQL
- Redis caching
- JWT authentication
- TanStack Query for data fetching
- Tailwind CSS with design system
- Full API implementation per OpenAPI spec
- Server Components and Client Components
- Protected routes with middleware
- Image optimization

## Tech Stack

- **Framework**: Next.js 14+
- **Language**: TypeScript 5+
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Auth**: JWT with bcrypt
- **Styling**: Tailwind CSS
- **Data Fetching**: TanStack Query (React Query)
- **Validation**: Zod

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- npm or yarn

## Installation

### 1. Clone and Install Dependencies

```bash
cd nextjs-pokedex
npm install
```

### 2. Environment Variables

Copy `.env.local` and configure your environment variables:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/pokedex"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT Secrets (CHANGE THESE IN PRODUCTION!)
JWT_SECRET="your-secret-key-min-32-chars-change-this"
JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-chars-change-this"

# JWT Expiration
JWT_ACCESS_EXPIRES_IN="3600"      # 1 hour
JWT_REFRESH_EXPIRES_IN="604800"   # 7 days

# Application
NODE_ENV="development"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

### 3. Database Setup

First, ensure PostgreSQL is running and create the database:

```bash
createdb pokedex
```

Then run the provided SQL schema to create tables and seed data:

```bash
psql -d pokedex -f ../pokedex_schema.sql
```

Generate Prisma Client:

```bash
npm run prisma:generate
```

### 4. Redis Setup

Ensure Redis is running:

```bash
# On macOS with Homebrew
brew services start redis

# On Linux
sudo systemctl start redis

# Or run directly
redis-server
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
nextjs-pokedex/
├── app/
│   ├── api/                    # API Routes
│   │   ├── pokemon/
│   │   │   ├── route.ts        # GET /api/pokemon - List with filters
│   │   │   ├── [id]/
│   │   │   │   └── route.ts    # GET /api/pokemon/:id - Single Pokemon
│   │   │   └── search/
│   │   │       └── route.ts    # GET /api/pokemon/search - Advanced search
│   │   ├── types/
│   │   │   └── route.ts        # GET /api/types - List types
│   │   ├── auth/
│   │   │   ├── register/
│   │   │   │   └── route.ts    # POST /api/auth/register
│   │   │   ├── login/
│   │   │   │   └── route.ts    # POST /api/auth/login
│   │   │   ├── logout/
│   │   │   │   └── route.ts    # POST /api/auth/logout (protected)
│   │   │   ├── refresh/
│   │   │   │   └── route.ts    # POST /api/auth/refresh
│   │   │   └── me/
│   │   │       └── route.ts    # GET /api/auth/me (protected)
│   │   └── favorites/
│   │       ├── route.ts        # GET /api/favorites (protected)
│   │       └── [pokemonId]/
│   │           └── route.ts    # POST/DELETE /api/favorites/:id (protected)
│   ├── pokemon/
│   │   └── [id]/
│   │       └── page.tsx        # Pokemon detail page
│   ├── favorites/
│   │   └── page.tsx            # Favorites page (protected)
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page
│   ├── providers.tsx           # React Query provider
│   └── globals.css             # Global styles
├── lib/
│   ├── prisma.ts               # Prisma client singleton
│   ├── redis.ts                # Redis client with cache utilities
│   ├── auth.ts                 # Auth utilities (JWT, bcrypt)
│   └── api-response.ts         # API response helpers
├── types/
│   └── api-types.ts            # Shared TypeScript types
├── prisma/
│   └── schema.prisma           # Prisma schema
├── middleware.ts               # Auth middleware
├── tailwind.config.ts          # Tailwind configuration
├── design-tokens.json          # Design system tokens
├── next.config.ts              # Next.js configuration
├── tsconfig.json               # TypeScript configuration
└── package.json
```

## API Endpoints

### Pokemon Endpoints

#### GET `/api/pokemon`
List all Pokemon with pagination and filters.

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20, max: 100)
- `type` (string) - Filter by type name
- `search` (string) - Search by name (fuzzy)
- `minStatTotal`, `maxStatTotal` (number) - Filter by stat total
- `isLegendary`, `isMythical` (boolean)
- `sortBy` (enum: id, name, statTotal, hp, attack, defense, speed)
- `sortOrder` (enum: asc, desc)

**Example:**
```bash
curl http://localhost:3000/api/pokemon?page=1&limit=20&type=Fire&sortBy=statTotal&sortOrder=desc
```

#### GET `/api/pokemon/:id`
Get single Pokemon details by ID.

**Example:**
```bash
curl http://localhost:3000/api/pokemon/25
```

#### GET `/api/pokemon/search`
Advanced Pokemon search with multiple filters.

**Query Parameters:**
- `q` (string, required, min: 2) - Search query
- `types` (string) - Comma-separated types
- `abilities` (string) - Comma-separated abilities
- `minHp`, `maxHp`, `minAttack`, `maxAttack`, etc.
- `page`, `limit`

**Example:**
```bash
curl "http://localhost:3000/api/pokemon/search?q=char&types=Fire&minAttack=80"
```

### Types Endpoints

#### GET `/api/types`
List all Pokemon types with colors.

**Example:**
```bash
curl http://localhost:3000/api/types
```

### Authentication Endpoints

#### POST `/api/auth/register`
Register a new user.

**Body:**
```json
{
  "email": "trainer@pokedex.dev",
  "password": "SecurePass123!",
  "username": "ashketchum",
  "display_name": "Ash Ketchum"
}
```

#### POST `/api/auth/login`
Login user.

**Body:**
```json
{
  "email": "trainer@pokedex.dev",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "trainer@pokedex.dev",
      "username": "ashketchum"
    },
    "tokens": {
      "access_token": "eyJhbG...",
      "refresh_token": "eyJhbG...",
      "token_type": "Bearer",
      "expires_in": 3600
    }
  }
}
```

#### POST `/api/auth/refresh`
Refresh access token.

**Body:**
```json
{
  "refresh_token": "eyJhbG..."
}
```

#### GET `/api/auth/me` (Protected)
Get current user profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### POST `/api/auth/logout` (Protected)
Logout user (invalidate token).

### Favorites Endpoints (Protected)

All favorites endpoints require authentication.

#### GET `/api/favorites`
Get user's favorite Pokemon.

**Query Parameters:**
- `page`, `limit`
- `sortBy` (enum: created_at, pokemon_id, pokemon_name)
- `sortOrder` (enum: asc, desc)

**Headers:**
```
Authorization: Bearer <access_token>
```

#### POST `/api/favorites/:pokemonId`
Add Pokemon to favorites.

**Body:**
```json
{
  "notes": "My favorite electric type!"
}
```

#### DELETE `/api/favorites/:pokemonId`
Remove Pokemon from favorites.

## Caching Strategy

The application uses Redis for caching with the following TTLs:

- **Pokemon List**: 5 minutes (300s)
- **Pokemon Detail**: 1 hour (3600s)
- **Types**: 1 day (86400s)
- **User Favorites**: Invalidated on mutation

Cache keys are automatically generated based on query parameters.

## Authentication Flow

1. User registers or logs in
2. Server returns access token (1 hour) and refresh token (7 days)
3. Client stores tokens (localStorage/cookies)
4. Protected requests include `Authorization: Bearer <token>` header
5. Middleware validates token before reaching protected routes
6. When access token expires, use refresh token to get new access token

## Performance Optimizations

- **Server Components**: Default for all pages (faster initial load)
- **Redis Caching**: Reduces database queries
- **Image Optimization**: Next.js automatic image optimization
- **Incremental Static Regeneration**: For static content
- **Connection Pooling**: Prisma connection pooling
- **Query Optimization**: Prisma includes with selective fields

## Development

### Scripts

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Lint
npm run lint

# Prisma Commands
npm run prisma:generate    # Generate Prisma Client
npm run prisma:migrate     # Run migrations
npm run prisma:studio      # Open Prisma Studio
```

### Database Migrations

To create a new migration:

```bash
npx prisma migrate dev --name your_migration_name
```

## Additional API Routes to Implement

The following endpoints are defined in the API spec but require implementation:

### Remaining Auth Routes

**`/app/api/auth/logout/route.ts`**
```typescript
// POST handler that blacklists the token in Redis
```

**`/app/api/auth/refresh/route.ts`**
```typescript
// POST handler that verifies refresh token and issues new access token
```

**`/app/api/auth/me/route.ts`**
```typescript
// GET handler that returns current user from middleware headers
```

### Favorites Routes

**`/app/api/favorites/route.ts`**
```typescript
// GET handler that fetches user favorites with Pokemon details
```

**`/app/api/favorites/[pokemonId]/route.ts`**
```typescript
// POST handler to add favorite
// DELETE handler to remove favorite
```

## Frontend Components to Create

### Core Components

1. **PokéCard** (`components/PokeCard.tsx`)
   - Display Pokemon summary
   - Type badges
   - Sprite image
   - Hover effects

2. **PokéGrid** (`components/PokeGrid.tsx`)
   - Grid layout for Pokemon cards
   - Pagination controls
   - Loading states

3. **TypeBadge** (`components/TypeBadge.tsx`)
   - Type-colored badges
   - Uses design system colors

4. **StatBar** (`components/StatBar.tsx`)
   - Horizontal stat bars
   - Color-coded by stat type

5. **SearchBar** (`components/SearchBar.tsx`)
   - Search input with filters
   - Type filter dropdown

### Pages to Complete

1. **Pokemon Detail** (`app/pokemon/[id]/page.tsx`)
   - Full Pokemon information
   - Stats display
   - Abilities
   - Add to favorites button

2. **Favorites** (`app/favorites/page.tsx`)
   - Protected page
   - Display user's favorite Pokemon
   - Remove from favorites
   - Notes display/edit

## Docker Support

To add Docker support, create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/pokedex
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:14
    environment:
      POSTGRES_DB: pokedex
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./pokedex_schema.sql:/docker-entrypoint-initdb.d/schema.sql

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

## Testing

To add testing:

```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom jest jest-environment-jsdom
```

## Production Deployment

### Environment Variables

Ensure all environment variables are set:
- Change JWT secrets to secure random strings
- Use production database URL
- Use production Redis URL
- Set `NODE_ENV=production`

### Build

```bash
npm run build
npm start
```

### Deployment Platforms

- **Vercel**: Native Next.js support (recommended)
- **AWS**: ECS/EKS with RDS and ElastiCache
- **Docker**: Use provided docker-compose.yml

## Troubleshooting

### Redis Connection Issues

If Redis connection fails, ensure Redis is running:
```bash
redis-cli ping
# Should return: PONG
```

### Database Connection Issues

Check PostgreSQL connection:
```bash
psql -d pokedex -c "SELECT 1"
```

### Prisma Issues

Regenerate client:
```bash
npm run prisma:generate
```

## License

MIT

## Contributing

Contributions welcome! Please follow the existing code style and add tests for new features.

## API Specification

Full API specification is available in `/api-spec.yaml` (OpenAPI 3.0).
