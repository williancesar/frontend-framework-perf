# Implementation Checklist

Use this checklist to ensure complete and consistent API implementation across all frameworks.

---

## Pre-Implementation Setup

### Environment
- [ ] PostgreSQL installed and running
- [ ] Redis installed and running
- [ ] Database created: `pokedex`
- [ ] Schema loaded from `pokedex_schema.sql`
- [ ] Materialized view refreshed: `REFRESH MATERIALIZED VIEW pokemon_complete;`
- [ ] Sample data loaded (types, abilities, pokemon)
- [ ] `.env` file created with all required variables
- [ ] Dependencies installed

### Environment Variables
- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `REDIS_URL` - Redis connection string
- [ ] `JWT_SECRET` - Strong secret (min 32 chars)
- [ ] `JWT_REFRESH_SECRET` - Different strong secret
- [ ] `NODE_ENV` - development/production
- [ ] `PORT` - Server port (3000)
- [ ] `ALLOWED_ORIGINS` - CORS allowed origins

---

## Core Infrastructure

### Database Client
- [ ] Connection pool configured (max: 20)
- [ ] Connection timeout set (2 seconds)
- [ ] Query logging enabled in development
- [ ] Error handling for connection failures
- [ ] Graceful shutdown on app termination

### Redis Client
- [ ] Connection configured
- [ ] Reconnect strategy implemented
- [ ] Error handling
- [ ] Connection events logged
- [ ] Graceful shutdown

### Utilities
- [ ] Cache key generator function
- [ ] Cache wrapper with TTL
- [ ] Response formatter (success/error)
- [ ] Error code mappings
- [ ] Validation helpers

---

## Pokemon Endpoints

### GET /api/pokemon
- [ ] Endpoint created and routable
- [ ] Query parameter parsing:
  - [ ] `page` (int, default: 1)
  - [ ] `limit` (int, default: 20, max: 100)
  - [ ] `type` (string, optional)
  - [ ] `search` (string, optional)
  - [ ] `minStatTotal` (int, optional)
  - [ ] `maxStatTotal` (int, optional)
  - [ ] `isLegendary` (boolean, optional)
  - [ ] `isMythical` (boolean, optional)
  - [ ] `sortBy` (enum, default: 'id')
  - [ ] `sortOrder` (enum, default: 'asc')
- [ ] Query validation
- [ ] Cache key generation
- [ ] Cache check (Redis)
- [ ] SQL query building (dynamic filters)
- [ ] Pagination implementation (LIMIT/OFFSET)
- [ ] Total count query
- [ ] Meta object construction
- [ ] Cache storage (5 min TTL)
- [ ] Error handling
- [ ] Response formatting
- [ ] Testing with curl

### GET /api/pokemon/:id
- [ ] Endpoint created
- [ ] ID parameter validation (1-151)
- [ ] Cache check
- [ ] Query `pokemon_complete` view
- [ ] Handle not found (404)
- [ ] Parse types as array
- [ ] Parse abilities with is_hidden flag
- [ ] Include full stats object
- [ ] Cache storage (1 hour TTL)
- [ ] Error handling
- [ ] Response formatting
- [ ] Testing with multiple IDs

### GET /api/pokemon/search
- [ ] Endpoint created
- [ ] Query parameter parsing:
  - [ ] `q` (string, required, min 2 chars)
  - [ ] `types` (comma-separated, optional)
  - [ ] `abilities` (comma-separated, optional)
  - [ ] `minHp`, `maxHp`
  - [ ] `minAttack`, `maxAttack`
  - [ ] `minDefense`, `maxDefense`
  - [ ] `minSpeed`, `maxSpeed`
  - [ ] Pagination params
- [ ] Query validation
- [ ] Cache key with all params
- [ ] Complex SQL query building
- [ ] Fuzzy name search (ILIKE or similarity)
- [ ] Type filtering (ANY operator)
- [ ] Stat range filtering
- [ ] Pagination
- [ ] Cache storage
- [ ] Meta with query info
- [ ] Testing with various filters

---

## Types Endpoint

### GET /api/types
- [ ] Endpoint created
- [ ] Cache check (24h TTL)
- [ ] Query all types
- [ ] Order by ID
- [ ] Include color_hex
- [ ] Cache storage
- [ ] Response formatting
- [ ] Testing

---

## Authentication Endpoints

### POST /api/auth/register
- [ ] Endpoint created
- [ ] Request body validation:
  - [ ] `email` (email format, required)
  - [ ] `password` (min 8 chars, complexity, required)
  - [ ] `username` (alphanumeric + underscore, optional)
  - [ ] `display_name` (max 100 chars, optional)
- [ ] Check email uniqueness
- [ ] Check username uniqueness (if provided)
- [ ] Hash password (bcrypt, 10 rounds)
- [ ] Insert user to database
- [ ] Generate JWT tokens (access + refresh)
- [ ] Store refresh token in Redis (7 day TTL)
- [ ] Return user + tokens
- [ ] Handle duplicate errors (409)
- [ ] Testing with valid/invalid data

### POST /api/auth/login
- [ ] Endpoint created
- [ ] Request body validation:
  - [ ] `email` (required)
  - [ ] `password` (required)
- [ ] Find user by email
- [ ] Handle user not found (generic error)
- [ ] Verify password (bcrypt compare)
- [ ] Handle invalid password (generic error)
- [ ] Update last_login_at
- [ ] Generate JWT tokens
- [ ] Store refresh token in Redis
- [ ] Return user + tokens
- [ ] Testing with valid/invalid credentials

### POST /api/auth/refresh
- [ ] Endpoint created
- [ ] Request body validation:
  - [ ] `refresh_token` (required)
- [ ] Verify JWT signature
- [ ] Check token type is 'refresh'
- [ ] Validate token exists in Redis
- [ ] Check token not expired
- [ ] Generate new access token
- [ ] Generate new refresh token
- [ ] Delete old refresh token from Redis
- [ ] Store new refresh token in Redis
- [ ] Return new tokens
- [ ] Handle invalid/expired tokens (401)
- [ ] Testing

### GET /api/auth/me
- [ ] Endpoint created
- [ ] Auth middleware/guard applied
- [ ] Extract user from JWT
- [ ] Query user from database
- [ ] Remove sensitive fields (password_hash)
- [ ] Return user object
- [ ] Handle missing token (401)
- [ ] Handle invalid token (401)
- [ ] Testing with valid/invalid tokens

### POST /api/auth/logout
- [ ] Endpoint created
- [ ] Auth middleware/guard applied
- [ ] Extract user ID and JTI from token
- [ ] Delete refresh token from Redis
- [ ] Return success message
- [ ] Handle missing token (401)
- [ ] Testing

---

## Favorites Endpoints

### GET /api/favorites
- [ ] Endpoint created
- [ ] Auth middleware/guard applied
- [ ] Query parameters:
  - [ ] `page` (optional)
  - [ ] `limit` (optional)
  - [ ] `sortBy` (created_at, pokemon_id, pokemon_name)
  - [ ] `sortOrder` (asc, desc)
- [ ] Extract user ID from JWT
- [ ] Cache key with user ID
- [ ] Query `get_user_favorites()` function or join
- [ ] Include pokemon details
- [ ] Pagination
- [ ] Sorting
- [ ] Cache storage (2 min TTL)
- [ ] Return favorites array
- [ ] Testing

### POST /api/favorites/:pokemonId
- [ ] Endpoint created
- [ ] Auth middleware/guard applied
- [ ] Path parameter validation (1-151)
- [ ] Request body parsing (optional notes)
- [ ] Extract user ID from JWT
- [ ] Check pokemon exists
- [ ] Check not already favorited
- [ ] Insert to user_favorites
- [ ] Invalidate user's favorites cache
- [ ] Return favorite object with pokemon
- [ ] Handle already exists (400 or 409)
- [ ] Handle pokemon not found (404)
- [ ] Testing

### DELETE /api/favorites/:pokemonId
- [ ] Endpoint created
- [ ] Auth middleware/guard applied
- [ ] Path parameter validation
- [ ] Extract user ID from JWT
- [ ] Delete from user_favorites
- [ ] Check affected rows > 0
- [ ] Invalidate user's favorites cache
- [ ] Return success message
- [ ] Handle not found (404)
- [ ] Testing

---

## Middleware & Guards

### Authentication Middleware/Guard
- [ ] Extract Authorization header
- [ ] Check Bearer token format
- [ ] Extract token
- [ ] Verify JWT signature
- [ ] Check token type is 'access'
- [ ] Check expiration
- [ ] Attach user to request/context
- [ ] Handle missing token (401)
- [ ] Handle invalid token (401)
- [ ] Handle expired token (401)
- [ ] Applied to protected routes

### Rate Limiting Middleware
- [ ] Extract identifier (IP or user ID)
- [ ] Determine limit type (public/authenticated/auth)
- [ ] Increment Redis counter
- [ ] Set expiry on first request
- [ ] Check if limit exceeded
- [ ] Add rate limit headers
- [ ] Return 429 if exceeded
- [ ] Applied globally or per-route

### Error Handler
- [ ] Catch all errors
- [ ] Map error types to status codes
- [ ] Generate error codes
- [ ] Format error response
- [ ] Log errors (with stack in dev)
- [ ] Return standardized error format
- [ ] Applied globally

### Response Formatter
- [ ] Wrap success responses
- [ ] Add success: true
- [ ] Add meta object
- [ ] Add error: null
- [ ] Applied globally (or per route)

---

## Validation

### Request Validation
- [ ] Schema validation library (Zod, class-validator, etc.)
- [ ] Schemas for all endpoints:
  - [ ] PokemonListParams
  - [ ] PokemonSearchParams
  - [ ] RegisterRequest
  - [ ] LoginRequest
  - [ ] RefreshTokenRequest
  - [ ] AddFavoriteRequest
- [ ] Validation errors return 400
- [ ] Validation error details included

---

## Caching

### Cache Keys
- [ ] Consistent key generation
- [ ] Namespace prefix: `pokedex:`
- [ ] Parameter ordering/hashing
- [ ] Implemented for:
  - [ ] Pokemon list
  - [ ] Pokemon detail
  - [ ] Search results
  - [ ] Types list
  - [ ] User favorites

### Cache TTLs
- [ ] Pokemon list: 300s (5 min)
- [ ] Pokemon detail: 3600s (1 hour)
- [ ] Types: 86400s (24 hours)
- [ ] Search: 300s (5 min)
- [ ] Favorites: 120s (2 min)

### Cache Invalidation
- [ ] Automatic expiry (TTL)
- [ ] Manual invalidation on favorites add/remove
- [ ] Pattern-based deletion utility

### Cache Warming
- [ ] Warm types on startup
- [ ] Warm first page of pokemon
- [ ] Warm popular pokemon (optional)

---

## Security

### Password Security
- [ ] bcrypt hashing
- [ ] Salt rounds: 10
- [ ] Password validation (min 8 chars)
- [ ] Complexity requirements (optional)

### JWT Security
- [ ] Strong secrets (min 32 chars)
- [ ] Different secrets for access/refresh
- [ ] Short access token expiry (1 hour)
- [ ] Longer refresh token expiry (7 days)
- [ ] Token type validation
- [ ] Signature verification

### Input Validation
- [ ] All inputs validated
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (output encoding)
- [ ] Email format validation
- [ ] URL validation (if applicable)

### CORS
- [ ] Allowed origins configured
- [ ] Credentials enabled (if needed)
- [ ] Proper headers set

### Rate Limiting
- [ ] Public: 100 req/min
- [ ] Authenticated: 1000 req/hour
- [ ] Auth endpoints: 5 req/15min
- [ ] Headers added to responses

---

## Error Handling

### HTTP Status Codes
- [ ] 200 OK - Successful GET/DELETE
- [ ] 201 Created - Successful POST
- [ ] 400 Bad Request - Validation errors
- [ ] 401 Unauthorized - Missing/invalid auth
- [ ] 404 Not Found - Resource not found
- [ ] 409 Conflict - Duplicate resource
- [ ] 429 Too Many Requests - Rate limit
- [ ] 500 Internal Server Error - Server errors

### Error Codes
- [ ] VALIDATION_ERROR
- [ ] UNAUTHORIZED
- [ ] INVALID_CREDENTIALS
- [ ] TOKEN_EXPIRED
- [ ] NOT_FOUND
- [ ] ALREADY_EXISTS
- [ ] RATE_LIMIT_EXCEEDED
- [ ] INTERNAL_ERROR

### Error Response Format
- [ ] Consistent structure
- [ ] `success: false`
- [ ] `error.code`
- [ ] `error.message`
- [ ] `error.details` (for validation)

---

## Testing

### Manual Testing
- [ ] All endpoints tested with curl
- [ ] Success cases verified
- [ ] Error cases verified
- [ ] Cache hit/miss verified
- [ ] Authentication flow tested
- [ ] Rate limiting tested

### Automated Tests (Optional but Recommended)
- [ ] Unit tests for utilities
- [ ] Integration tests for endpoints
- [ ] Auth flow tests
- [ ] Cache tests
- [ ] Error handling tests

### Performance Testing
- [ ] Response time measured
- [ ] Cache effectiveness measured
- [ ] Concurrent requests tested
- [ ] Memory usage monitored

---

## Documentation

### Code Documentation
- [ ] Function/method comments
- [ ] Type definitions
- [ ] README with setup instructions
- [ ] Environment variable documentation

### API Documentation
- [ ] OpenAPI spec referenced
- [ ] Example requests/responses
- [ ] Error codes documented

---

## Deployment Checklist

### Pre-Deployment
- [ ] Environment variables set
- [ ] Database migrations run
- [ ] Redis accessible
- [ ] Secrets rotated (not dev secrets)
- [ ] HTTPS configured
- [ ] CORS origins set correctly
- [ ] Logs configured
- [ ] Monitoring set up

### Production Config
- [ ] NODE_ENV=production
- [ ] Proper connection limits
- [ ] Error logging (not console)
- [ ] Graceful shutdown handlers
- [ ] Health check endpoint
- [ ] Rate limiting enabled

---

## Framework-Specific Checklists

### Next.js
- [ ] App Router used (`app/` directory)
- [ ] Route handlers in `app/api/`
- [ ] Middleware in `middleware.ts`
- [ ] Dynamic routes for params
- [ ] `export const dynamic = 'force-dynamic'`
- [ ] Edge runtime considerations
- [ ] Build successful
- [ ] `npm run build` passes

### NestJS
- [ ] Modules created for each domain
- [ ] Controllers for routes
- [ ] Services for business logic
- [ ] Guards for authentication
- [ ] Interceptors for response formatting
- [ ] Exception filters for errors
- [ ] DTOs with validation decorators
- [ ] Providers configured
- [ ] App compiles without errors

### SvelteKit
- [ ] Server endpoints (`+server.ts`)
- [ ] Hooks in `hooks.server.ts`
- [ ] Utilities in `$lib/server/`
- [ ] Type definitions in `app.d.ts`
- [ ] Request handlers export GET, POST, etc.
- [ ] `locals` used for user context
- [ ] Build successful
- [ ] `npm run build` passes

---

## Verification

### Functional Verification
- [ ] Can list all pokemon
- [ ] Can filter by type
- [ ] Can search by name
- [ ] Can get pokemon by ID
- [ ] Can register user
- [ ] Can login
- [ ] Can access protected routes with token
- [ ] Can add/remove favorites
- [ ] Can refresh token
- [ ] Can logout

### Performance Verification
- [ ] Cache reduces response time
- [ ] No N+1 queries
- [ ] Connection pooling working
- [ ] Response times acceptable:
  - [ ] List: < 100ms (cached)
  - [ ] Detail: < 50ms (cached)
  - [ ] Search: < 200ms
  - [ ] Auth: < 300ms

### Security Verification
- [ ] Cannot access protected routes without token
- [ ] Expired tokens rejected
- [ ] Invalid credentials rejected
- [ ] Rate limiting works
- [ ] SQL injection blocked
- [ ] Passwords properly hashed

---

## Final Steps

- [ ] All tests passing
- [ ] All endpoints working
- [ ] Documentation complete
- [ ] Code reviewed
- [ ] Performance benchmarked
- [ ] Security reviewed
- [ ] Ready for deployment

---

## Success Criteria

Your implementation is complete when:

✅ All endpoints return expected responses
✅ Authentication flow works end-to-end
✅ Caching improves performance measurably
✅ Error handling is consistent
✅ Rate limiting is enforced
✅ Security best practices followed
✅ Code is clean and maintainable
✅ Tests verify core functionality
✅ Documentation is clear

Congratulations! 🎉