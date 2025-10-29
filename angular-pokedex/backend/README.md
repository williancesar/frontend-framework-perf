# Pokédex NestJS Backend

A robust NestJS backend API for the Pokédex application featuring JWT authentication, Redis caching, and TypeORM with PostgreSQL.

## Features

- RESTful API with OpenAPI specification
- JWT-based authentication with refresh tokens
- Redis caching for optimized performance
- TypeORM with PostgreSQL database
- Global exception handling and validation
- CORS support for frontend integration
- Modular architecture with clean separation of concerns

## Tech Stack

- **Framework:** NestJS 10.x
- **Database:** PostgreSQL with TypeORM
- **Cache:** Redis
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** class-validator & class-transformer
- **Password Hashing:** bcrypt

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 7+

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your database and Redis credentials
```

## Environment Variables

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=pokedex

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-characters-long
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Application
NODE_ENV=development
PORT=4000
ALLOWED_ORIGINS=http://localhost:4200
```

## Database Setup

1. Create the database:
```bash
createdb pokedex
```

2. Run the schema from the root directory:
```bash
psql -d pokedex -f ../pokedex_schema.sql
```

3. The schema includes:
   - All Gen 1 Pokémon tables
   - User authentication tables
   - Favorites system
   - Optimized indexes and views

## Running the Application

```bash
# Development mode with hot-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

The API will be available at `http://localhost:4000`

## API Endpoints

### Pokemon

- `GET /api/pokemon` - List all Pokémon (paginated, with filters)
- `GET /api/pokemon/:id` - Get single Pokémon details

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `type` - Filter by type name
- `search` - Search by name (fuzzy matching)
- `minStatTotal` / `maxStatTotal` - Filter by stat total
- `isLegendary` / `isMythical` - Filter by special status
- `sortBy` - Sort field (id, name, statTotal, hp, attack, defense, speed)
- `sortOrder` - Sort direction (asc, desc)

### Types

- `GET /api/types` - List all Pokémon types

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user (protected)
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user profile (protected)

### Favorites (Protected Routes)

- `GET /api/favorites` - Get user's favorites
- `POST /api/favorites/:pokemonId` - Add Pokémon to favorites
- `DELETE /api/favorites/:pokemonId` - Remove from favorites

## Project Structure

```
src/
├── common/
│   ├── decorators/       # Custom decorators
│   ├── filters/          # Exception filters
│   ├── guards/           # Authentication guards
│   ├── interceptors/     # Response interceptors
│   └── pipes/            # Validation pipes
├── config/               # Configuration files
├── pokemon/              # Pokemon module
│   ├── dto/              # Data Transfer Objects
│   ├── entities/         # TypeORM entities
│   ├── pokemon.controller.ts
│   ├── pokemon.service.ts
│   └── pokemon.module.ts
├── types/                # Types module
├── auth/                 # Authentication module
│   ├── dto/
│   ├── entities/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── favorites/            # Favorites module
├── app.module.ts
└── main.ts
```

## Key Features

### Caching Strategy

Redis caching is implemented for:
- Pokémon list queries (5 minutes TTL)
- Individual Pokémon details (1 hour TTL)
- Types list (1 hour TTL)

### Authentication Flow

1. User registers or logs in
2. Server returns access token (1 hour) and refresh token (7 days)
3. Client includes access token in Authorization header
4. When access token expires, use refresh token to get new tokens

### Error Handling

All errors return consistent format:
```json
{
  "success": false,
  "data": null,
  "meta": {},
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": []
  }
}
```

### Response Format

All successful responses follow:
```json
{
  "success": true,
  "data": { ... },
  "meta": { ... },
  "error": null
}
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Docker Support

```bash
# Build Docker image
docker build -t pokedex-backend .

# Run with Docker Compose
docker-compose up -d
```

## Performance Optimizations

- Connection pooling for PostgreSQL (20 connections)
- Redis caching for frequent queries
- Indexed database queries
- Materialized views for complex data
- Lazy-loaded modules

## Security Features

- JWT with refresh token rotation
- Password hashing with bcrypt (10 rounds)
- CORS configuration
- Request validation with class-validator
- SQL injection prevention with parameterized queries
- Rate limiting ready (can be added with @nestjs/throttler)

## License

MIT
