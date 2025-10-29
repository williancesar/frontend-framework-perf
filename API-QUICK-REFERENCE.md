# Pokédex API - Quick Reference

## Base URL
```
http://localhost:3000/api
```

---

## Endpoints Overview

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/pokemon` | GET | No | List all Pokémon with filters |
| `/pokemon/:id` | GET | No | Get single Pokémon details |
| `/pokemon/search` | GET | No | Advanced Pokémon search |
| `/types` | GET | No | List all 18 types |
| `/auth/register` | POST | No | Register new user |
| `/auth/login` | POST | No | Login user |
| `/auth/logout` | POST | Yes | Logout user |
| `/auth/refresh` | POST | No | Refresh access token |
| `/auth/me` | GET | Yes | Get current user |
| `/favorites` | GET | Yes | List user's favorites |
| `/favorites/:pokemonId` | POST | Yes | Add to favorites |
| `/favorites/:pokemonId` | DELETE | Yes | Remove from favorites |

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "meta": { /* pagination, etc. */ },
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
    "message": "Error description",
    "details": []
  }
}
```

---

## Common Query Parameters

### Pagination
- `page` (int, default: 1)
- `limit` (int, default: 20, max: 100)

### Filtering
- `type` (string) - Filter by type name
- `search` (string) - Search by name (fuzzy)
- `minStatTotal` (int) - Minimum stat total
- `maxStatTotal` (int) - Maximum stat total
- `isLegendary` (boolean)
- `isMythical` (boolean)

### Sorting
- `sortBy` (enum: id, name, statTotal, hp, attack, defense, speed)
- `sortOrder` (enum: asc, desc)

---

## Authentication

### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "trainer@pokedex.dev",
  "password": "SecurePass123!",
  "username": "ashketchum",
  "display_name": "Ash Ketchum"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "trainer@pokedex.dev",
  "password": "SecurePass123!"
}
```

### Using Access Token
```bash
GET /api/favorites
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Common Examples

### List Fire-type Pokémon
```
GET /api/pokemon?type=Fire&limit=50
```

### Search for "pika"
```
GET /api/pokemon?search=pika
```

### Strong Pokémon (stat total > 500)
```
GET /api/pokemon?minStatTotal=500&sortBy=statTotal&sortOrder=desc
```

### Get Pikachu Details
```
GET /api/pokemon/25
```

### Add Pikachu to Favorites
```
POST /api/favorites/25
Authorization: Bearer {token}
Content-Type: application/json

{
  "notes": "My favorite!"
}
```

---

## Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `ALREADY_EXISTS` | 409 | Duplicate resource |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Rate Limits

| Type | Limit | Window |
|------|-------|--------|
| Public | 100 requests | per minute |
| Authenticated | 1000 requests | per hour |
| Auth endpoints | 5 attempts | per 15 minutes |

### Rate Limit Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1635724800
```

---

## Cache TTL

| Resource | TTL |
|----------|-----|
| Pokémon List | 5 minutes |
| Pokémon Detail | 1 hour |
| Search Results | 5 minutes |
| Types List | 24 hours |
| User Favorites | 2 minutes |

---

## Data Types

### PokemonSummary
```typescript
{
  id: number;
  national_dex_number: number;
  name: string;
  types: string[];
  sprite_url: string;
  stat_total: number;
}
```

### PokemonDetail
```typescript
{
  id: number;
  national_dex_number: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprite_url: string;
  sprite_shiny_url: string;
  artwork_url: string;
  description: string;
  species: string;
  is_legendary: boolean;
  is_mythical: boolean;
  types: Type[];
  abilities: Ability[];
  stats: Stats;
}
```

### Stats
```typescript
{
  hp: number;
  attack: number;
  defense: number;
  special_attack: number;
  special_defense: number;
  speed: number;
  total: number;
}
```

---

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/pokedex
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key
NODE_ENV=development
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000
```

---

## Quick Test Script

```bash
#!/bin/bash
API_BASE_URL="http://localhost:3000"

# List Pokémon
curl "${API_BASE_URL}/api/pokemon" | jq

# Get Pikachu
curl "${API_BASE_URL}/api/pokemon/25" | jq

# Register
curl -X POST "${API_BASE_URL}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "TestPass123!"
  }' | jq

# Login and save token
TOKEN=$(curl -X POST "${API_BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "TestPass123!"
  }' | jq -r '.data.tokens.access_token')

# Add favorite
curl -X POST "${API_BASE_URL}/api/favorites/25" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | jq

# List favorites
curl "${API_BASE_URL}/api/favorites" \
  -H "Authorization: Bearer ${TOKEN}" | jq
```

---

## Implementation Checklist

### Next.js
- [ ] Route handlers in `app/api/`
- [ ] Middleware for auth
- [ ] Database client setup
- [ ] Redis client setup
- [ ] Response formatting

### NestJS
- [ ] Controllers and services
- [ ] Auth guards
- [ ] Global interceptors
- [ ] Exception filters
- [ ] Validation pipes

### SvelteKit
- [ ] Server endpoints `+server.ts`
- [ ] Hooks for auth
- [ ] Database utilities
- [ ] Response helpers
- [ ] Type definitions

---

## Performance Tips

1. **Always use pagination** - Don't fetch all 151 Pokémon at once
2. **Leverage caching** - Redis caches frequently accessed data
3. **Use materialized views** - `pokemon_complete` is pre-joined
4. **Batch requests** - Fetch multiple Pokémon in one list query
5. **Connection pooling** - Reuse database connections

---

## Security Checklist

- [ ] JWT tokens properly validated
- [ ] Passwords hashed with bcrypt (10 rounds)
- [ ] Rate limiting enabled
- [ ] CORS configured
- [ ] Input validation on all endpoints
- [ ] SQL injection prevented (parameterized queries)
- [ ] HTTPS in production
- [ ] Secrets in environment variables
- [ ] Refresh tokens stored in Redis
- [ ] Token expiration enforced

---

## Testing Endpoints

### Health Check Pattern
```typescript
// Add to each framework
GET /api/health

Response:
{
  "success": true,
  "data": {
    "status": "healthy",
    "database": "connected",
    "redis": "connected",
    "uptime": 12345
  }
}
```

### Version Endpoint
```typescript
GET /api/version

Response:
{
  "success": true,
  "data": {
    "version": "1.0.0",
    "framework": "Next.js" | "NestJS" | "SvelteKit"
  }
}
```

---

## Resources

- **OpenAPI Spec**: `api-spec.yaml`
- **TypeScript Types**: `api-types.ts`
- **Caching Guide**: `caching-strategy.md`
- **Auth Guide**: `authentication-guide.md`
- **Implementation Guides**: `implementation-guides.md`
- **Test Commands**: `api-testing-commands.md`
- **Architecture**: `api-architecture.md`

---

## Support

For issues or questions:
1. Check OpenAPI spec for detailed schemas
2. Review implementation guides for framework-specific patterns
3. Test with provided curl commands
4. Verify database schema matches expected structure