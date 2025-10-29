# Pokédex REST API Specification

## Overview

This is a comprehensive REST API specification for a Gen 1 Pokédex application. The API is designed to be implemented identically across three modern web frameworks: **Next.js**, **NestJS**, and **SvelteKit**. This enables a fair performance comparison while maintaining consistent functionality.

### Key Features

- Full CRUD operations for 151 Gen 1 Pokémon
- JWT-based authentication with access and refresh tokens
- User favorites management
- Advanced search and filtering
- Redis caching for optimal performance
- PostgreSQL database with optimized queries
- Rate limiting and security best practices
- Consistent API contract across all frameworks

---

## Documentation Structure

### 📋 Core Specifications

1. **[api-spec.yaml](./api-spec.yaml)** - OpenAPI 3.0 specification
   - Complete API contract
   - All endpoints with request/response schemas
   - Authentication flows
   - Error responses

2. **[api-types.ts](./api-types.ts)** - TypeScript type definitions
   - Shared types for all frameworks
   - Request/response interfaces
   - Domain models
   - Error codes and constants

### 📖 Implementation Guides

3. **[implementation-guides.md](./implementation-guides.md)** - Framework-specific patterns
   - Next.js (App Router) implementation
   - NestJS implementation
   - SvelteKit implementation
   - Common patterns and best practices

4. **[caching-strategy.md](./caching-strategy.md)** - Redis caching architecture
   - Cache key patterns
   - TTL configuration
   - Invalidation strategies
   - Cache warming
   - Framework-specific examples

5. **[authentication-guide.md](./authentication-guide.md)** - Auth implementation
   - JWT token strategy
   - Password security (bcrypt)
   - Token refresh flow
   - Rate limiting
   - Framework-specific auth guards

### 🎨 Architecture & Diagrams

6. **[api-architecture.md](./api-architecture.md)** - Visual architecture
   - System overview diagrams
   - Request flow sequences
   - Database schema ERD
   - Authentication flow
   - Caching architecture
   - Security layers

### 🧪 Testing Resources

7. **[api-testing-commands.md](./api-testing-commands.md)** - Testing utilities
   - Curl commands for all endpoints
   - Load testing scripts
   - Cache performance tests
   - Full test suite
   - Postman collection

8. **[API-QUICK-REFERENCE.md](./API-QUICK-REFERENCE.md)** - Quick lookup
   - Endpoint summary table
   - Common query parameters
   - Error codes reference
   - Quick test scripts

---

## API Endpoints Summary

### Public Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /api/pokemon` | GET | List Pokémon with pagination and filters |
| `GET /api/pokemon/:id` | GET | Get single Pokémon details |
| `GET /api/pokemon/search` | GET | Advanced search with multiple filters |
| `GET /api/types` | GET | List all 18 Pokémon types |

### Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `POST /api/auth/register` | POST | Register new user |
| `POST /api/auth/login` | POST | Login and get JWT tokens |
| `POST /api/auth/refresh` | POST | Refresh access token |
| `POST /api/auth/logout` | POST | Logout and invalidate tokens |
| `GET /api/auth/me` | GET | Get current user profile |

### Protected Endpoints (Require Authentication)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /api/favorites` | GET | List user's favorite Pokémon |
| `POST /api/favorites/:pokemonId` | POST | Add Pokémon to favorites |
| `DELETE /api/favorites/:pokemonId` | DELETE | Remove from favorites |

---

## Technology Stack

### Database
- **PostgreSQL** - Primary data store
- Tables: pokemon, types, abilities, stats, users, user_favorites
- Materialized view: `pokemon_complete` (pre-joined data)
- Functions: search, filter, user favorites queries

### Caching
- **Redis** - Distributed cache
- TTL-based expiration
- Pattern-based cache keys
- Cache warming on startup

### Authentication
- **JWT** (JSON Web Tokens)
- Access tokens (1 hour expiration)
- Refresh tokens (7 days expiration)
- bcrypt password hashing (10 rounds)

### Frameworks (Choose One)
- **Next.js 14+** (App Router)
- **NestJS 10+**
- **SvelteKit 2+**

---

## Quick Start

### 1. Database Setup

```bash
# Create database
createdb pokedex

# Run schema
psql pokedex < pokedex_schema.sql

# Verify tables
psql pokedex -c "\dt"
```

### 2. Environment Configuration

```env
# .env
DATABASE_URL=postgresql://user:password@localhost:5432/pokedex
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-minimum-32-characters-long
JWT_REFRESH_SECRET=your-refresh-secret-minimum-32-chars
NODE_ENV=development
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000
```

### 3. Install Dependencies

#### Next.js
```bash
npm install pg redis jsonwebtoken bcrypt zod
npm install -D @types/pg @types/jsonwebtoken @types/bcrypt
```

#### NestJS
```bash
npm install @nestjs/common @nestjs/core pg redis jsonwebtoken bcrypt class-validator class-transformer
npm install -D @types/pg @types/jsonwebtoken @types/bcrypt
```

#### SvelteKit
```bash
npm install pg redis jsonwebtoken bcrypt zod
npm install -D @types/pg @types/jsonwebtoken @types/bcrypt
```

### 4. Implement API

Follow the framework-specific guide in [implementation-guides.md](./implementation-guides.md):

- **Next.js**: Create route handlers in `app/api/`
- **NestJS**: Create modules, controllers, and services
- **SvelteKit**: Create server endpoints in `src/routes/api/`

### 5. Test API

```bash
# Health check
curl http://localhost:3000/api/pokemon | jq

# Run test suite
bash api-testing-commands.md
```

---

## Response Format

All endpoints return a consistent JSON structure:

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data here
  },
  "meta": {
    // Pagination, counts, etc.
  },
  "error": null
}
```

### Error Response
```json
{
  "success": false,
  "data": null,
  "meta": {},
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

---

## Authentication Flow

```
1. Register/Login → Receive JWT tokens
2. Store access token (client-side)
3. Include in requests: Authorization: Bearer {access_token}
4. On 401 error → Use refresh token to get new access token
5. Logout → Invalidate refresh token in Redis
```

### Token Structure

**Access Token** (1 hour):
```json
{
  "sub": "user-uuid",
  "email": "trainer@pokedex.dev",
  "username": "ashketchum",
  "type": "access",
  "iat": 1635724800,
  "exp": 1635728400
}
```

**Refresh Token** (7 days):
```json
{
  "sub": "user-uuid",
  "type": "refresh",
  "jti": "unique-token-id",
  "iat": 1635724800,
  "exp": 1636329600
}
```

---

## Caching Strategy

### Cache Keys Pattern
```
pokedex:{namespace}:{identifier}:{params_hash}
```

### Cache TTLs
- Pokémon list: **5 minutes**
- Pokémon detail: **1 hour**
- Types list: **24 hours**
- User favorites: **2 minutes**
- Search results: **5 minutes**

### Invalidation
- Time-based (TTL) - Primary strategy
- Event-driven - On data changes
- Pattern-based - Bulk invalidation

---

## Performance Features

1. **Database Optimization**
   - Materialized view `pokemon_complete` for fast joins
   - Indexes on frequently queried columns
   - Connection pooling (20 connections)

2. **Caching Layers**
   - Redis for API responses
   - PostgreSQL materialized views
   - HTTP cache headers (public endpoints)

3. **Query Optimization**
   - Pagination (max 100 items)
   - Field selection (summary vs. detail)
   - Batch operations

4. **Async Operations**
   - Non-blocking I/O
   - Background cache warming
   - Parallel queries where possible

---

## Security Features

1. **Authentication & Authorization**
   - JWT with short-lived access tokens
   - Refresh token rotation
   - Token stored in Redis for revocation

2. **Rate Limiting**
   - 100 req/min for public endpoints
   - 1000 req/hour for authenticated users
   - 5 login attempts per 15 minutes

3. **Input Validation**
   - Zod schemas for request validation
   - SQL injection prevention (parameterized queries)
   - XSS protection (sanitized output)

4. **Password Security**
   - bcrypt hashing (10 rounds)
   - Minimum 8 characters
   - Complexity requirements

5. **CORS & Headers**
   - Configurable allowed origins
   - Security headers (HSTS, CSP, etc.)
   - HTTPS enforcement in production

---

## Testing Checklist

### Functional Tests
- [ ] List Pokémon with various filters
- [ ] Get individual Pokémon by ID
- [ ] Search with multiple criteria
- [ ] Register new user
- [ ] Login with valid credentials
- [ ] Access protected endpoints with token
- [ ] Refresh expired token
- [ ] Add/remove favorites

### Error Handling Tests
- [ ] Invalid Pokémon ID (404)
- [ ] Invalid credentials (401)
- [ ] Missing auth token (401)
- [ ] Expired token (401)
- [ ] Invalid query parameters (400)
- [ ] Rate limit exceeded (429)

### Performance Tests
- [ ] Cache hit vs. miss response times
- [ ] Concurrent request handling
- [ ] Large result set pagination
- [ ] Database connection pooling

### Security Tests
- [ ] SQL injection attempts
- [ ] XSS attempts
- [ ] CSRF protection
- [ ] Rate limiting enforcement
- [ ] Token validation

---

## Framework Comparison Metrics

When implementing across frameworks, measure:

1. **Performance**
   - Response time (p50, p95, p99)
   - Throughput (requests/second)
   - Memory usage
   - CPU utilization

2. **Developer Experience**
   - Lines of code
   - Setup time
   - Type safety
   - Testing ease

3. **Build & Deploy**
   - Build time
   - Bundle size
   - Cold start time
   - Deployment complexity

---

## Common Issues & Solutions

### Issue: Database connection pool exhausted
**Solution**: Adjust pool size in `pg.Pool` config or implement connection pooling at application level

### Issue: Cache stampede on popular endpoints
**Solution**: Implement mutex locks for cache population (see caching-strategy.md)

### Issue: JWT token size too large
**Solution**: Minimize claims in token payload, store additional data in database

### Issue: Rate limiting not working across instances
**Solution**: Use Redis-based rate limiting (already implemented)

### Issue: Slow materialized view refresh
**Solution**: Schedule refresh during low-traffic periods, use `CONCURRENTLY` option

---

## API Evolution Guidelines

### Versioning Strategy
- URL versioning: `/api/v1/pokemon`, `/api/v2/pokemon`
- Maintain backward compatibility for at least 2 versions
- Deprecation warnings in response headers

### Adding New Endpoints
1. Update OpenAPI spec (`api-spec.yaml`)
2. Add TypeScript types (`api-types.ts`)
3. Implement in all three frameworks
4. Update test suite
5. Document in guides

### Breaking Changes
- Announce deprecation 3 months in advance
- Provide migration guide
- Support old version during transition
- Monitor usage metrics

---

## Resources & Tools

### Development Tools
- **Postman/Insomnia** - API testing
- **pgAdmin/DBeaver** - Database management
- **Redis Commander** - Redis inspection
- **jq** - JSON processing in terminal

### Documentation Tools
- **Swagger UI** - Interactive API documentation
- **Redoc** - Alternative API docs viewer
- **GraphQL Playground** - If adding GraphQL

### Monitoring Tools
- **Prometheus** - Metrics collection
- **Grafana** - Metrics visualization
- **Sentry** - Error tracking
- **DataDog/New Relic** - APM

---

## Contributing

When implementing this API:

1. **Follow the spec** - Exact endpoint paths and response formats
2. **Use TypeScript types** - Import from `api-types.ts`
3. **Implement all endpoints** - For fair comparison
4. **Match error codes** - Use defined error codes
5. **Test thoroughly** - Use provided test scripts
6. **Document deviations** - If framework requires changes

---

## License

This API specification is designed for educational and benchmarking purposes. Feel free to use, modify, and distribute.

---

## Next Steps

1. ✅ Review OpenAPI specification (`api-spec.yaml`)
2. ✅ Set up database with schema (`pokedex_schema.sql`)
3. ✅ Choose a framework (Next.js, NestJS, or SvelteKit)
4. ✅ Follow implementation guide for your framework
5. ✅ Test with provided curl commands
6. ✅ Measure and compare performance
7. ✅ Deploy and monitor

---

## Contact & Support

For questions or issues with this specification:
- Review the detailed guides in this repository
- Check the OpenAPI spec for schema details
- Test endpoints with provided curl commands
- Ensure database and Redis are properly configured

Happy coding! 🚀