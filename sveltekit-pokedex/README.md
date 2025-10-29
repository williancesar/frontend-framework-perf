# SvelteKit Pokédex

A complete Gen 1 Pokédex application built with **SvelteKit**, featuring server-side rendering, progressive enhancement, and modern Svelte 5 runes.

## Features

### Backend (Server Endpoints)
- Complete REST API following OpenAPI specification
- PostgreSQL database with Drizzle ORM
- Redis caching for optimized performance
- JWT Authentication with access and refresh tokens
- Rate Limiting using sliding window algorithm
- Server Hooks for auth middleware

### Frontend
- Svelte 5 with modern runes ($state, $derived, $effect)
- Server-Side Rendering (SSR)
- Progressive Enhancement
- Responsive Design with Tailwind CSS
- Design System integration
- Type-safe with TypeScript

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

Create `.env` file:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pokedex
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-min-32-characters-long
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-characters-long
NODE_ENV=development
PORT=5173
```

### 3. Start Services

```bash
# Using Docker Compose (recommended)
docker-compose up -d

# Or start development server only
npm run dev
```

Visit `http://localhost:5173`

## Project Structure

```
sveltekit-pokedex/
├── src/
│   ├── lib/
│   │   ├── components/         # Svelte 5 components
│   │   ├── server/             # Server-side code
│   │   │   ├── db/            # Drizzle ORM & schema
│   │   │   ├── auth.ts        # JWT utilities
│   │   │   ├── redis.ts       # Redis client
│   │   │   └── response.ts    # API helpers
│   │   └── types.ts           # Shared types
│   ├── routes/
│   │   ├── api/               # API endpoints
│   │   ├── +page.svelte       # Home page
│   │   └── +page.ts           # Load function
│   ├── hooks.server.ts        # Auth & rate limiting
│   └── app.css                # Global styles
├── .env.example
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## API Endpoints

- `GET /api/pokemon` - List with filters
- `GET /api/pokemon/:id` - Single Pokemon
- `GET /api/pokemon/search` - Advanced search
- `GET /api/types` - List types
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Current user
- `GET /api/favorites` - List favorites
- `POST /api/favorites/:pokemonId` - Add favorite
- `DELETE /api/favorites/:pokemonId` - Remove favorite

## Available Scripts

```bash
npm run dev          # Development server
npm run build        # Build for production
npm run start        # Start production server
npm run check        # Type checking
npm run db:generate  # Generate migrations
npm run db:migrate   # Run migrations
```

## Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Authentication

JWT-based authentication with access and refresh tokens:

```bash
# Register
curl -X POST http://localhost:5173/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5173/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Use token
curl http://localhost:5173/api/favorites \
  -H "Authorization: Bearer <access_token>"
```

## Performance

- Server-Side Rendering for fast loads
- Redis caching (5min-24hr TTLs)
- Database connection pooling
- Image lazy loading
- Progressive enhancement

## License

MIT
