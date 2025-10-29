# Pokédex Application - Angular + NestJS

A full-stack Pokédex application featuring a modern Angular 18+ frontend and a robust NestJS backend with PostgreSQL and Redis.

## Project Overview

This project implements a complete Pokédex application for Generation 1 Pokémon (151 Pokémon) with the following features:

- Browse and search Pokémon with advanced filtering
- View detailed Pokémon information (stats, types, abilities)
- User authentication (JWT-based)
- Favorites management
- Responsive Material Design UI
- Redis caching for optimal performance
- PostgreSQL database with optimized queries

## Tech Stack

### Backend (NestJS)
- NestJS 10.x
- TypeORM with PostgreSQL
- Redis for caching
- JWT authentication
- bcrypt for password hashing
- class-validator for request validation

### Frontend (Angular)
- Angular 18+ with standalone components
- Angular Material UI
- RxJS + Signals for state management
- SCSS with design tokens
- Functional guards and interceptors

## Architecture

```
angular-pokedex/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── common/           # Shared utilities
│   │   ├── config/           # Configuration
│   │   ├── pokemon/          # Pokemon module
│   │   ├── types/            # Types module
│   │   ├── auth/             # Authentication module
│   │   ├── favorites/        # Favorites module
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/                 # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/   # Reusable components
│   │   │   ├── pages/        # Route components
│   │   │   ├── services/     # Business logic
│   │   │   ├── guards/       # Route guards
│   │   │   ├── interceptors/ # HTTP interceptors
│   │   │   └── models/       # TypeScript interfaces
│   │   ├── environments/     # Environment configs
│   │   ├── styles.scss
│   │   └── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── angular.json
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 7+
- Angular CLI 18+ (for frontend development)

## Quick Start

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb pokedex

# Run schema from project root
psql -d pokedex -f ../../pokedex_schema.sql
```

The schema includes:
- All Gen 1 Pokémon data structures
- User authentication tables
- Favorites system
- Optimized indexes and materialized views

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database and Redis credentials

# Start development server
npm run start:dev
```

Backend will run on `http://localhost:4000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on `http://localhost:4200`

## Environment Configuration

### Backend (.env)

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=pokedex

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-characters-long
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

PORT=4000
ALLOWED_ORIGINS=http://localhost:4200
```

### Frontend (environment.ts)

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:4000/api',
};
```

## API Endpoints

### Public Endpoints

```
GET  /api/pokemon          - List Pokémon (paginated)
GET  /api/pokemon/:id      - Get Pokémon details
GET  /api/types            - List all types

POST /api/auth/register    - Register new user
POST /api/auth/login       - Login user
POST /api/auth/refresh     - Refresh access token
```

### Protected Endpoints (Require Authentication)

```
GET    /api/auth/me                - Get current user
POST   /api/auth/logout            - Logout user
GET    /api/favorites              - List user favorites
POST   /api/favorites/:pokemonId   - Add to favorites
DELETE /api/favorites/:pokemonId   - Remove from favorites
```

## Key Features

### 1. Advanced Filtering

Filter Pokémon by:
- Type (Fire, Water, Grass, etc.)
- Name search (fuzzy matching)
- Stat ranges
- Legendary/Mythical status
- Sort by various attributes

### 2. Caching Strategy

- Pokemon list: 5 minutes TTL
- Pokemon details: 1 hour TTL
- Types list: 1 hour TTL
- Automatic cache invalidation

### 3. Authentication Flow

1. User registers/logs in
2. Server returns access token (1h) + refresh token (7d)
3. Frontend stores tokens in localStorage
4. Auth interceptor adds token to all requests
5. Error interceptor handles 401 (redirects to login)
6. Refresh token used when access token expires

### 4. State Management

- Signal-based reactive state
- RxJS for async operations
- Local state in services
- Optimistic UI updates

### 5. Responsive Design

- Mobile-first approach
- Material Design components
- Custom Pokédex theme
- Breakpoints: 640px, 1024px, 1280px

## Development

### Backend Development

```bash
cd backend

# Development with hot-reload
npm run start:dev

# Run tests
npm test

# Build for production
npm run build
npm run start:prod
```

### Frontend Development

```bash
cd frontend

# Development server
ng serve

# Run tests
ng test

# Build for production
ng build --configuration production
```

## Docker Deployment

### Backend

```dockerfile
# Dockerfile included in backend/
docker build -t pokedex-backend ./backend
docker run -p 4000:4000 pokedex-backend
```

### Frontend

```dockerfile
# Dockerfile included in frontend/
docker build -t pokedex-frontend ./frontend
docker run -p 4200:80 pokedex-frontend
```

### Docker Compose

```bash
# Run entire stack
docker-compose up -d
```

## Testing

### Backend Testing

```bash
cd backend
npm test              # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage report
```

### Frontend Testing

```bash
cd frontend
ng test               # Unit tests with Karma
ng e2e                # E2E tests (if configured)
```

## Performance Metrics

- Initial page load: < 2s
- API response time: < 100ms (cached)
- Database queries: Optimized with indexes
- Bundle size: < 500KB (initial)
- Lighthouse score: 90+

## Security Features

- JWT with refresh token rotation
- Password hashing (bcrypt, 10 rounds)
- SQL injection prevention (parameterized queries)
- XSS protection (Angular sanitization)
- CORS configuration
- Request validation
- Rate limiting ready

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## Project Structure Details

### Backend Modules

- **PokemonModule**: CRUD operations for Pokémon data
- **TypesModule**: Pokémon types management
- **AuthModule**: User registration, login, JWT handling
- **FavoritesModule**: User favorites management

### Frontend Components

- **PokeCardComponent**: Individual Pokémon card
- **PokeGridComponent**: Grid layout for cards
- **SearchBarComponent**: Debounced search input
- **TypeBadgeComponent**: Type badge with colors
- **StatBarComponent**: Stat visualization

### Frontend Pages

- **HomeComponent**: Main list view with filters
- **DetailComponent**: Detailed Pokémon view
- **FavoritesComponent**: User favorites list

## Troubleshooting

### Backend Issues

**Database connection failed:**
- Check PostgreSQL is running
- Verify credentials in .env
- Ensure database exists

**Redis connection failed:**
- Check Redis is running
- Verify Redis host/port in .env

### Frontend Issues

**API calls failing:**
- Verify backend is running on port 4000
- Check CORS configuration
- Inspect network tab in browser

**Build errors:**
- Clear node_modules and reinstall
- Check Angular CLI version
- Verify TypeScript version compatibility

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Acknowledgments

- Pokémon data from PokéAPI
- Design inspiration from official Pokédex
- Icons from Material Icons
- Fonts from Google Fonts

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Built with Angular 18 + NestJS**
*A modern, full-stack Pokédex application*
