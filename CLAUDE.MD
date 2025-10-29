# Frontend Framework Performance Comparison

## Overview

A comprehensive performance comparison project featuring three full-stack Pokédex implementations built with modern web frameworks: Next.js, Angular+NestJS, and SvelteKit. Each application shares identical infrastructure (PostgreSQL + Redis), API specification, design system, and features - enabling fair, apples-to-apples framework comparison.

**Purpose**: Provide data-driven insights into framework performance, developer experience, and production readiness by building real-world applications with standardized requirements.

**Scope**: Complete Gen 1 Pokédex (151 Pokémon) with authentication, favorites, search, filtering, and responsive UI across all frameworks.

## Quick Start

```bash
# 1. Navigate to project directory
cd /home/willian/Repos/frontend-framework-perf

# 2. Copy environment variables
cp .env.example .env

# 3. Start infrastructure (PostgreSQL + Redis)
docker-compose up -d

# 4. Verify services are running
docker-compose ps

# 5. Seed database with 151 Pokémon
cd scripts
npm install
npm run seed

# 6. Start Next.js (Terminal 1)
cd ../nextjs-pokedex
npm install
npm run dev          # http://localhost:3000

# 7. Start Angular Frontend (Terminal 2)
cd ../angular-pokedex/frontend
npm install
npm start            # http://localhost:4200

# 8. Start NestJS Backend (Terminal 3)
cd ../backend
npm install
npm run start:dev    # http://localhost:4000

# 9. Start SvelteKit (Terminal 4)
cd ../../sveltekit-pokedex
npm install
npm run dev          # http://localhost:5000

# 10. Run performance tests (optional)
cd ../performance-testing
npm install
npx playwright install chromium
npm run quick-start
```

## System Architecture

```mermaid
graph TB
    subgraph "Frontend Applications"
        NEXT["Next.js<br/>Port 3000<br/>React 19 + App Router"]
        ANG["Angular 18<br/>Port 4200<br/>Standalone Components"]
        SVELTE["SvelteKit<br/>Port 5000<br/>Svelte 5"]
    end

    subgraph "Backend APIs"
        NEXT_API["Next.js API Routes<br/>/api/*"]
        NEST["NestJS Backend<br/>Port 4000"]
        SVELTE_API["SvelteKit Endpoints<br/>/api/*"]
    end

    subgraph "Shared Infrastructure"
        PG[(PostgreSQL 16<br/>Port 5432<br/>151 Pokémon)]
        REDIS[(Redis 7<br/>Port 6379<br/>Cache Layer)]
    end

    subgraph "Admin Tools (Optional)"
        PGA[pgAdmin<br/>Port 5050]
        RC[Redis Commander<br/>Port 8081]
    end

    NEXT --> NEXT_API
    ANG --> NEST
    SVELTE --> SVELTE_API

    NEXT_API --> PG
    NEXT_API --> REDIS
    NEST --> PG
    NEST --> REDIS
    SVELTE_API --> PG
    SVELTE_API --> REDIS

    PGA -.-> PG
    RC -.-> REDIS

    style NEXT fill:#000,stroke:#fff,color:#fff
    style ANG fill:#dd0031,stroke:#fff,color:#fff
    style SVELTE fill:#ff3e00,stroke:#fff,color:#fff
    style PG fill:#336791,stroke:#fff,color:#fff
    style REDIS fill:#dc382d,stroke:#fff,color:#fff
```

## Database Schema

```mermaid
erDiagram
    pokemon ||--o{ pokemon_types : "has"
    pokemon ||--o{ pokemon_abilities : "has"
    pokemon ||--|| stats : "has"
    pokemon ||--o{ user_favorites : "favorited by"
    pokemon ||--o{ collection_items : "in"

    types ||--o{ pokemon_types : "assigned to"
    abilities ||--o{ pokemon_abilities : "assigned to"

    users ||--o{ user_favorites : "favorites"
    users ||--o{ user_collections : "owns"

    user_collections ||--o{ collection_items : "contains"

    pokemon {
        smallint id PK
        smallint national_dex_number UK
        citext name UK
        decimal height
        decimal weight
        smallint base_experience
        varchar sprite_url
        varchar artwork_url
        text description
        varchar species
        boolean is_legendary
        boolean is_mythical
        jsonb metadata
    }

    types {
        smallint id PK
        varchar name UK
        char color_hex
    }

    abilities {
        smallint id PK
        varchar name UK
        text description
    }

    stats {
        smallint pokemon_id PK,FK
        smallint hp
        smallint attack
        smallint defense
        smallint special_attack
        smallint special_defense
        smallint speed
        smallint total "computed"
    }

    pokemon_types {
        smallint pokemon_id PK,FK
        smallint type_id FK
        smallint slot "1=primary, 2=secondary"
    }

    pokemon_abilities {
        smallint pokemon_id PK,FK
        smallint ability_id FK
        boolean is_hidden
        smallint slot
    }

    users {
        uuid id PK
        citext email UK
        citext username UK
        varchar password_hash
        varchar display_name
        boolean is_active
    }

    user_favorites {
        uuid user_id PK,FK
        smallint pokemon_id PK,FK
        text notes
        timestamptz created_at
    }

    user_collections {
        uuid id PK
        uuid user_id FK
        varchar name
        text description
        boolean is_public
    }

    collection_items {
        uuid collection_id PK,FK
        smallint pokemon_id PK,FK
        smallint position
        text notes
    }
```

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/pokemon` | GET | No | List all Pokémon (paginated, filterable) |
| `/api/pokemon/:id` | GET | No | Get single Pokémon with full details |
| `/api/pokemon/search` | GET | No | Fuzzy search by name |
| `/api/types` | GET | No | List all 18 Pokémon types |
| `/api/auth/register` | POST | No | Create new user account |
| `/api/auth/login` | POST | No | Authenticate user (JWT) |
| `/api/auth/logout` | POST | Yes | Logout user |
| `/api/auth/refresh` | POST | No | Refresh access token |
| `/api/auth/me` | GET | Yes | Get current user profile |
| `/api/favorites` | GET | Yes | List user's favorite Pokémon |
| `/api/favorites/:id` | POST | Yes | Add Pokémon to favorites |
| `/api/favorites/:id` | DELETE | Yes | Remove from favorites |

**Query Parameters**:
- Pagination: `page`, `limit` (max 100)
- Filters: `type`, `search`, `minStatTotal`, `maxStatTotal`, `isLegendary`, `isMythical`
- Sorting: `sortBy`, `sortOrder` (asc/desc)

**Authentication**: JWT with Bearer token in Authorization header

**Rate Limits**: 100 req/min (public), 1000 req/hour (authenticated)

**Full Spec**: See `/api-spec.yaml` and `/API-SPECIFICATION-README.md`

## Framework Comparison

| Feature | Next.js | Angular + NestJS | SvelteKit |
|---------|---------|------------------|-----------|
| **Version** | 16.0 | 18.0 / 10.x | 2.43 |
| **Language** | TypeScript | TypeScript | TypeScript |
| **Routing** | App Router (File-based) | Angular Router (Config) | File-based |
| **SSR/SSG** | Built-in (App Router) | Angular Universal | Built-in (Adapters) |
| **State** | React Query | RxJS + Services | Svelte Stores |
| **ORM** | Prisma | TypeORM | Drizzle ORM |
| **Build Tool** | Turbopack/Webpack | Angular CLI (Vite) | Vite |
| **CSS** | Tailwind 4 | Angular Material | Tailwind 4 |
| **Validation** | Zod | class-validator | Zod |
| **Testing** | Jest + Testing Library | Jasmine + Karma | Vitest + Testing Library |
| **Dev Server** | Fast Refresh | HMR | Vite HMR |
| **Bundle Size** | ~350KB (estimated) | ~450KB (estimated) | ~200KB (estimated) |
| **DX** | Excellent | Enterprise-grade | Minimal & Fast |

## Technology Stack

```mermaid
graph LR
    subgraph "Next.js Stack"
        NEXT_FE[React 19]
        NEXT_RT[App Router]
        NEXT_ORM[Prisma]
        NEXT_QUERY[@tanstack/react-query]
        NEXT_AUTH[JWT + bcrypt]
        NEXT_UI[Tailwind 4]
    end

    subgraph "Angular + NestJS Stack"
        ANG_FE[Angular 18]
        ANG_MAT[Material UI]
        NEST_BE[NestJS]
        NEST_ORM[TypeORM]
        NEST_AUTH[Passport JWT]
        ANG_RX[RxJS]
    end

    subgraph "SvelteKit Stack"
        SVELTE_FE[Svelte 5]
        SVELTE_RT[SvelteKit]
        SVELTE_ORM[Drizzle]
        SVELTE_AUTH[JWT + bcrypt]
        SVELTE_UI[Tailwind 4]
        SVELTE_BUILD[Vite]
    end

    subgraph "Shared"
        PG[(PostgreSQL 16)]
        REDIS[(Redis 7)]
        DOCKER[Docker Compose]
    end

    NEXT_FE --> PG
    NEXT_FE --> REDIS
    ANG_FE --> NEST_BE
    NEST_BE --> PG
    NEST_BE --> REDIS
    SVELTE_FE --> PG
    SVELTE_FE --> REDIS

    style NEXT_FE fill:#61dafb,stroke:#000,color:#000
    style ANG_FE fill:#dd0031,stroke:#fff,color:#fff
    style SVELTE_FE fill:#ff3e00,stroke:#fff,color:#fff
    style PG fill:#336791,stroke:#fff,color:#fff
    style REDIS fill:#dc382d,stroke:#fff,color:#fff
```

## Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant DB
    participant Redis

    User->>Frontend: Enter credentials
    Frontend->>API: POST /api/auth/login
    API->>DB: Query user by email
    DB-->>API: User record
    API->>API: Verify password (bcrypt)
    API->>API: Generate JWT tokens
    API->>Redis: Store refresh token
    API-->>Frontend: Access + Refresh tokens
    Frontend->>Frontend: Store tokens
    Frontend-->>User: Redirect to dashboard

    Note over User,Redis: Subsequent Authenticated Requests

    User->>Frontend: View favorites
    Frontend->>API: GET /api/favorites<br/>Authorization: Bearer {token}
    API->>API: Verify JWT signature
    API->>Redis: Check token validity
    Redis-->>API: Token valid
    API->>DB: Query favorites
    DB-->>API: Favorite Pokémon
    API-->>Frontend: Favorites list
    Frontend-->>User: Display favorites
```

## API Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Framework
    participant Cache
    participant DB

    Client->>Framework: GET /api/pokemon?type=Fire

    Framework->>Cache: Check Redis cache
    alt Cache Hit
        Cache-->>Framework: Cached data
        Framework-->>Client: 200 OK (from cache)
    else Cache Miss
        Cache-->>Framework: null
        Framework->>DB: Query PostgreSQL
        Note over Framework,DB: SELECT * FROM pokemon_complete<br/>WHERE 'Fire' = ANY(types)
        DB-->>Framework: Pokémon data
        Framework->>Cache: Store in Redis (TTL: 5min)
        Framework-->>Client: 200 OK (from DB)
    end

    Note over Client,DB: Response Format
    Framework-->>Client: {<br/>  success: true,<br/>  data: [...],<br/>  meta: { page, limit, total },<br/>  error: null<br/>}
```

## Performance Testing

### Metrics Measured

**Core Web Vitals (Lighthouse)**:
- First Contentful Paint (FCP) - Target: < 1.8s
- Largest Contentful Paint (LCP) - Target: < 2.5s
- Total Blocking Time (TBT) - Target: < 300ms
- Cumulative Layout Shift (CLS) - Target: < 0.1
- Time to Interactive (TTI)
- Speed Index

**Bundle Analysis**:
- Total bundle size
- JavaScript size
- CSS size
- Code splitting effectiveness
- Largest individual files

**Load Testing (k6)**:
- API response times (p50, p95, p99)
- Requests per second
- Error rates
- Concurrent user capacity

**Runtime Performance (Playwright)**:
- Scroll performance & FPS
- Input latency & responsiveness
- Memory usage & leaks
- DOM complexity

**Developer Experience**:
- Cold build time
- Incremental build time
- Dev server startup
- HMR speed

### Running Tests

```bash
cd performance-testing
npm install
npx playwright install chromium

# Quick test (10 minutes)
npm run test:quick

# Full suite (30-45 minutes)
npm run test:all

# Specific tests
npm run lighthouse:all    # Core Web Vitals
npm run bundle:analyze    # Bundle sizes
npm run runtime:test      # Interaction performance
npm run dx:benchmark      # Developer experience

# View results
npm run compare           # Terminal comparison
npm run dashboard:serve   # Visual dashboard (port 3000)
npm run report:generate   # Markdown report
```

**Full Guide**: See `/performance-testing/PERFORMANCE-TESTING-OVERVIEW.md`

## File Structure

```
frontend-framework-perf/
├── nextjs-pokedex/                 # Next.js implementation
│   ├── src/
│   │   ├── app/                    # App Router pages
│   │   ├── components/             # React components
│   │   ├── lib/                    # Utilities, DB, Redis
│   │   └── types/                  # TypeScript types
│   ├── prisma/                     # Prisma schema
│   ├── public/                     # Static assets
│   └── package.json
│
├── angular-pokedex/                # Angular + NestJS implementation
│   ├── frontend/                   # Angular 18 app
│   │   ├── src/app/
│   │   ├── components/
│   │   ├── services/
│   │   └── package.json
│   └── backend/                    # NestJS API
│       ├── src/
│       │   ├── modules/
│       │   ├── guards/
│       │   └── main.ts
│       └── package.json
│
├── sveltekit-pokedex/              # SvelteKit implementation
│   ├── src/
│   │   ├── routes/                 # Pages + API endpoints
│   │   ├── lib/                    # Components, stores, utilities
│   │   └── app.html
│   ├── static/                     # Static assets
│   └── package.json
│
├── performance-testing/            # Performance comparison suite
│   ├── lighthouse/                 # Lighthouse CI
│   ├── bundle-analysis/            # Bundle size analysis
│   ├── load-tests/                 # k6 load testing
│   ├── runtime/                    # Playwright tests
│   ├── dx-benchmarks/              # Developer experience
│   ├── dashboard/                  # Results dashboard
│   └── reports/                    # Generated reports
│
├── design-system/                  # Shared UI specifications
│   ├── components/                 # Component specs
│   ├── layouts/                    # Layout specs
│   ├── docs/                       # Guidelines
│   └── README.md
│
├── scripts/                        # Database utilities
│   ├── seed-pokemon.js             # PokeAPI data seeder
│   └── package.json
│
├── docker/                         # Docker configs
│   ├── init-db.sh
│   ├── postgres.conf
│   └── redis.conf
│
├── pokedex_schema.sql              # Database schema
├── pokedex_sample_data.sql         # Sample data
├── pokedex_queries.sql             # Useful queries
├── docker-compose.yml              # Infrastructure setup
├── api-spec.yaml                   # OpenAPI specification
├── api-types.ts                    # Shared TypeScript types
├── .env.example                    # Environment template
│
├── INFRASTRUCTURE.md               # Infrastructure guide
├── API-SPECIFICATION-README.md     # API documentation
├── authentication-guide.md         # Auth implementation
├── caching-strategy.md             # Redis caching guide
├── implementation-guides.md        # Framework-specific guides
├── PERFORMANCE-TESTING-OVERVIEW.md # Testing documentation
├── DESIGN_SYSTEM_SUMMARY.md        # Design system guide
├── QUICKSTART.md                   # Quick start guide
├── README.md                       # Project overview
└── CLAUDE.MD                       # This file
```

## Key Links & Resources

### Documentation
- **API Specification**: `/api-spec.yaml` (OpenAPI 3.0)
- **API Quick Reference**: `/API-QUICK-REFERENCE.md`
- **API Types**: `/api-types.ts` (TypeScript definitions)
- **Infrastructure Guide**: `/INFRASTRUCTURE.md`
- **Authentication Guide**: `/authentication-guide.md`
- **Caching Strategy**: `/caching-strategy.md`
- **Implementation Guides**: `/implementation-guides.md`

### Design System
- **Design System Index**: `/design-system/INDEX.md`
- **Component Specs**: `/design-system/components/COMPONENT_SPECIFICATIONS.md`
- **Layout Specs**: `/design-system/layouts/LAYOUT_SPECIFICATIONS.md`
- **Quick Reference**: `/design-system/QUICK_REFERENCE.md`
- **Accessibility**: `/design-system/docs/ACCESSIBILITY_GUIDELINES.md`
- **Responsive Design**: `/design-system/docs/RESPONSIVE_SPECIFICATIONS.md`

### Performance Testing
- **Testing Overview**: `/performance-testing/PERFORMANCE-TESTING-OVERVIEW.md`
- **Testing Guide**: `/performance-testing/PERFORMANCE-TESTING-GUIDE.md`
- **Run Tests**: `/performance-testing/` (see README.md)

### Framework-Specific
- **Next.js README**: `/nextjs-pokedex/README.md`
- **Angular README**: `/angular-pokedex/README.md`
- **SvelteKit README**: `/sveltekit-pokedex/README.md`

### Database
- **Schema**: `/pokedex_schema.sql` (PostgreSQL)
- **Sample Data**: `/pokedex_sample_data.sql`
- **Queries**: `/pokedex_queries.sql`
- **Config**: `/pokedex_config.md`

## Port Reference

| Service | Port | Access |
|---------|------|--------|
| Next.js | 3000 | http://localhost:3000 |
| Angular | 4200 | http://localhost:4200 |
| NestJS API | 4000 | http://localhost:4000 |
| SvelteKit | 5000 | http://localhost:5000 |
| PostgreSQL | 5432 | postgresql://localhost:5432 |
| Redis | 6379 | redis://localhost:6379 |
| pgAdmin | 5050 | http://localhost:5050 (optional) |
| Redis Commander | 8081 | http://localhost:8081 (optional) |

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://pokedex_user:pokedex_pass@localhost:5432/pokedex
POSTGRES_USER=pokedex_user
POSTGRES_PASSWORD=pokedex_pass
POSTGRES_DB=pokedex

# Redis
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-secret-key-minimum-32-characters-long
JWT_REFRESH_SECRET=your-refresh-secret-key-minimum-32-chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Application
NODE_ENV=development
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:4200,http://localhost:5000

# Optional: Admin Tools
PGADMIN_DEFAULT_EMAIL=admin@pokedex.local
PGADMIN_DEFAULT_PASSWORD=admin
```

Copy `.env.example` to `.env` and customize as needed.

## Common Commands

### Infrastructure
```bash
# Start services
docker-compose up -d

# Start with admin tools
docker-compose --profile admin up -d

# View logs
docker-compose logs -f postgres
docker-compose logs -f redis

# Stop services
docker-compose down

# Reset (WARNING: deletes data)
docker-compose down -v
```

### Database
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U pokedex_user -d pokedex

# Seed database
cd scripts && npm install && npm run seed

# Backup database
docker-compose exec postgres pg_dump -U pokedex_user -Fc pokedex > backup.dump

# Refresh materialized view
docker-compose exec postgres psql -U pokedex_user -d pokedex \
  -c "REFRESH MATERIALIZED VIEW CONCURRENTLY pokemon_complete;"
```

### Redis
```bash
# Connect to Redis CLI
docker-compose exec redis redis-cli

# Test cache
docker-compose exec redis redis-cli PING

# Clear cache
docker-compose exec redis redis-cli FLUSHALL

# View cache keys
docker-compose exec redis redis-cli KEYS '*'
```

### Development
```bash
# Next.js
cd nextjs-pokedex
npm install
npm run dev              # Development server
npm run build            # Production build
npm run start            # Production server
npm run lint             # ESLint

# Angular
cd angular-pokedex/frontend
npm install
npm start                # Development (port 4200)
npm run build            # Production build
npm test                 # Run tests

# NestJS
cd angular-pokedex/backend
npm install
npm run start:dev        # Development (port 4000)
npm run build            # Production build
npm run start:prod       # Production server

# SvelteKit
cd sveltekit-pokedex
npm install
npm run dev              # Development (port 5000)
npm run build            # Production build
npm run preview          # Preview build
```

## Troubleshooting

### Services won't start
```bash
# Check Docker
docker --version
docker-compose --version

# Reset everything
docker-compose down -v
docker-compose up -d

# Check logs
docker-compose logs
```

### Port conflicts
```bash
# Find process using port
lsof -i :3000
lsof -i :5432

# Kill process
kill -9 <PID>

# Or change ports in docker-compose.yml
```

### Database connection issues
```bash
# Verify PostgreSQL is running
docker-compose ps postgres

# Check connection
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "SELECT 1;"

# Verify schema loaded
docker-compose exec postgres psql -U pokedex_user -d pokedex -c "\dt"
```

### Redis connection issues
```bash
# Verify Redis is running
docker-compose ps redis

# Test connection
docker-compose exec redis redis-cli PING
```

### Performance test issues
```bash
# Ensure all apps running
lsof -i :3000 :4000 :4200 :5000

# Install Playwright browsers
npx playwright install chromium --with-deps

# Increase Node memory if needed
export NODE_OPTIONS="--max-old-space-size=4096"
```

## Project Goals

1. **Fair Comparison**: Identical features, design, and infrastructure across all frameworks
2. **Real-World Application**: Complete Pokédex with auth, search, favorites (not toy examples)
3. **Performance Metrics**: Objective, reproducible measurements (Core Web Vitals, bundle size, load times)
4. **Developer Experience**: Compare DX metrics (build times, HMR, tooling)
5. **Best Practices**: Production-ready code with proper architecture, security, and optimization
6. **Educational**: Serve as reference implementation for each framework

## Success Criteria

- All 3 apps feature-complete and functional
- Shared design system implemented consistently
- Comprehensive performance testing suite
- Detailed comparison report with recommendations
- Production-ready infrastructure
- Complete documentation

## Contributing

1. Follow framework-specific best practices
2. Maintain consistency across implementations
3. Update documentation as needed
4. Run performance tests before PRs
5. Ensure all tests pass

## License

MIT

---

**Last Updated**: 2025-10-28

**Status**: Active Development

**Maintained By**: Willian

**Repository**: `/home/willian/Repos/frontend-framework-perf/`
