# Pokédex Angular Frontend

A modern, responsive Angular 18+ frontend application for browsing and managing Pokémon collections with Material Design components.

## Features

- Angular 18+ with standalone components
- Signal-based reactive state management
- Angular Material UI components
- Custom Material theme with Pokédex branding
- JWT authentication with interceptors
- Protected routes with auth guards
- Responsive grid layout
- Real-time search and filtering
- Favorites management
- Lazy-loaded routes

## Tech Stack

- **Framework:** Angular 18+
- **UI Library:** Angular Material 18+
- **State Management:** RxJS + Angular Signals
- **Styling:** SCSS with design tokens
- **HTTP Client:** Angular HttpClient with interceptors
- **Routing:** Angular Router with guards

## Prerequisites

- Node.js 18+ and npm
- Angular CLI 18+

## Installation

```bash
# Install Angular CLI globally (if not already installed)
npm install -g @angular/cli

# Install dependencies
npm install
```

## Environment Configuration

The application uses environment files for configuration:

**Development** (`src/environments/environment.ts`):
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:4000/api',
};
```

**Production** (`src/environments/environment.prod.ts`):
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.pokedex.dev/api',
};
```

## Running the Application

```bash
# Development server
npm start
# or
ng serve

# Production build
npm run build
# or
ng build --configuration production

# Run tests
npm test

# Lint code
npm run lint
```

The application will be available at `http://localhost:4200`

## Application Structure

```
src/
├── app/
│   ├── components/           # Reusable components
│   │   ├── poke-card/        # Pokémon card component
│   │   ├── poke-grid/        # Grid layout component
│   │   ├── search-bar/       # Search input component
│   │   ├── type-badge/       # Type badge component
│   │   └── stat-bar/         # Stat bar component
│   ├── pages/                # Page components (routes)
│   │   ├── home/             # Home/list page
│   │   ├── detail/           # Pokémon detail page
│   │   └── favorites/        # Favorites page
│   ├── services/             # Business logic services
│   │   ├── pokemon.service.ts
│   │   ├── auth.service.ts
│   │   ├── favorites.service.ts
│   │   └── types.service.ts
│   ├── guards/               # Route guards
│   │   └── auth.guard.ts
│   ├── interceptors/         # HTTP interceptors
│   │   ├── auth.interceptor.ts
│   │   └── error.interceptor.ts
│   ├── models/               # TypeScript interfaces
│   │   └── api.types.ts
│   ├── app.component.ts      # Root component
│   ├── app.config.ts         # App configuration
│   └── app.routes.ts         # Route definitions
├── assets/                   # Static assets
├── environments/             # Environment configs
└── styles.scss               # Global styles

## Routes

- `/` - Home page with Pokémon grid
- `/pokemon/:id` - Pokémon detail page
- `/favorites` - User favorites (protected route)

## Features in Detail

### 1. Signal-Based State Management

The application uses Angular Signals for reactive state:

```typescript
// In AuthService
private userSignal = signal<User | null>(null);
user = this.userSignal.asReadonly();
isAuthenticated = computed(() => this.userSignal() !== null);
```

### 2. Standalone Components

All components are standalone (no NgModules):

```typescript
@Component({
  selector: 'app-poke-card',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule],
  // ...
})
export class PokeCardComponent { }
```

### 3. HTTP Interceptors

**Auth Interceptor:** Automatically adds JWT token to requests
**Error Interceptor:** Handles 401 errors and redirects to login

### 4. Route Guards

Protected routes use functional guards:

```typescript
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  return authService.isAuthenticated();
};
```

### 5. Material Design Theme

Custom theme based on Pokédex colors (#EE1515):

```scss
$pokedex-primary: mat.define-palette(...);
$pokedex-theme: mat.define-light-theme(...);
@include mat.all-component-themes($pokedex-theme);
```

### 6. Design Tokens

Uses CSS custom properties from design system:

```css
:root {
  --color-primary: #EE1515;
  --font-primary: 'Inter', sans-serif;
  --spacing-4: 1rem;
  /* ... */
}
```

## Components

### PokeCardComponent

Displays Pokémon summary with sprite, types, and stats.

**Inputs:**
- `pokemon: PokemonSummary` - Pokémon data
- `isFavorite: boolean` - Favorite status

**Outputs:**
- `favoriteToggle: EventEmitter<number>` - Favorite toggle event

### PokeGridComponent

Grid layout for displaying multiple Pokémon cards.

**Inputs:**
- `pokemon: PokemonSummary[]` - List of Pokémon
- `favoriteIds: Set<number>` - Set of favorite IDs

**Outputs:**
- `favoriteToggle: EventEmitter<number>` - Favorite toggle event

### SearchBarComponent

Search input with debouncing (300ms).

**Outputs:**
- `search: EventEmitter<string>` - Search query

### TypeBadgeComponent

Displays type badge with official colors.

**Inputs:**
- `type: Type` - Type object

### StatBarComponent

Progress bar for Pokémon stats.

**Inputs:**
- `label: string` - Stat name
- `value: number` - Stat value
- `max: number` - Max value (default: 255)

## Services

### PokemonService

Handles Pokémon data fetching:
- `listPokemon(params?)` - Get paginated list
- `getPokemon(id)` - Get single Pokémon

### AuthService

Manages authentication state:
- `register(data)` - Register new user
- `login(data)` - Login user
- `logout()` - Logout and clear tokens
- `getCurrentUser()` - Fetch current user
- `getToken()` - Get access token

### FavoritesService

Manages user favorites:
- `listFavorites()` - Get all favorites
- `addFavorite(pokemonId, data?)` - Add to favorites
- `removeFavorite(pokemonId)` - Remove from favorites
- `isFavorite(pokemonId)` - Check if favorited

## Styling

### Global Styles

- CSS custom properties from design system
- Material theme customization
- Responsive breakpoints
- Utility classes

### Component Styles

- Scoped SCSS for each component
- BEM-like naming conventions
- Mobile-first responsive design

## Performance Optimizations

- Lazy-loaded routes
- OnPush change detection (where applicable)
- Signal-based reactivity
- HTTP response caching (backend)
- Debounced search input
- Virtual scrolling ready (can be added)

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation support
- Material Design accessibility features
- Color contrast compliance

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Code Style

- TypeScript strict mode enabled
- ESLint + Prettier configuration
- Angular style guide compliance

### Build Configuration

- Development: Source maps enabled, no optimization
- Production: Minified, tree-shaken, AOT compiled

## Deployment

```bash
# Build for production
npm run build

# Output will be in dist/pokedex/
# Serve with any static file server
```

## Docker Support

```bash
# Build Docker image
docker build -t pokedex-frontend .

# Run container
docker run -p 4200:80 pokedex-frontend
```

## Future Enhancements

- [ ] Advanced search with multiple filters
- [ ] Team builder feature
- [ ] Pokémon comparison tool
- [ ] Battle calculator
- [ ] Evolution chain visualization
- [ ] Type effectiveness chart
- [ ] PWA support with offline mode
- [ ] Internationalization (i18n)

## License

MIT
