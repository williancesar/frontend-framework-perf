# Implementation Guide

## Table of Contents
1. [Getting Started](#getting-started)
2. [Framework-Specific Setup](#framework-specific-setup)
3. [CSS Architecture](#css-architecture)
4. [Component Implementation Patterns](#component-implementation-patterns)
5. [State Management](#state-management)
6. [API Integration](#api-integration)
7. [Performance Optimization](#performance-optimization)
8. [Testing Strategy](#testing-strategy)

---

## Getting Started

### Design System Files Structure
```
design-system/
├── tokens/
│   ├── design-tokens.json        # Source of truth
│   ├── design-tokens.css         # CSS custom properties
│   └── tailwind.config.js        # Tailwind configuration
├── components/
│   └── COMPONENT_SPECIFICATIONS.md
├── layouts/
│   └── LAYOUT_SPECIFICATIONS.md
├── docs/
│   ├── ACCESSIBILITY_GUIDELINES.md
│   ├── RESPONSIVE_SPECIFICATIONS.md
│   ├── VISUAL_MOCKUPS.md
│   └── IMPLEMENTATION_GUIDE.md (this file)
└── assets/
    ├── fonts/                     # Typography files
    └── icons/                     # SVG icons
```

### Installation Steps

1. **Copy design tokens to your project**
```bash
# Copy the entire design-system folder to your project root
cp -r design-system /path/to/your/project/
```

2. **Install required dependencies**
```bash
# For Tailwind CSS approach
npm install -D tailwindcss postcss autoprefixer

# For testing
npm install -D @axe-core/react jest-axe @testing-library/react
```

3. **Import design tokens**
```css
/* In your main CSS file */
@import './design-system/tokens/design-tokens.css';

/* Or for Tailwind */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

4. **Configure build tools**
See framework-specific setup below.

---

## Framework-Specific Setup

### Next.js (React)

#### Project Structure
```
nextjs-pokedex/
├── public/
│   └── fonts/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── pokemon/
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   └── favorites/
│   │       └── page.tsx
│   ├── components/
│   │   ├── PokéCard/
│   │   │   ├── PokéCard.tsx
│   │   │   ├── PokéCard.module.css
│   │   │   └── index.ts
│   │   └── ...
│   ├── hooks/
│   │   ├── useFavorites.ts
│   │   ├── useViewport.ts
│   │   └── usePokemon.ts
│   ├── lib/
│   │   ├── api.ts
│   │   └── utils.ts
│   ├── styles/
│   │   └── globals.css
│   └── types/
│       └── pokemon.ts
├── design-system/
└── tailwind.config.js
```

#### Configuration Files

**tailwind.config.js**
```javascript
const designTokens = require('./design-system/tokens/design-tokens.json');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: designTokens.colors.brand.primary.base,
        // ... rest of colors from tailwind.config.js
      },
    },
  },
  plugins: [],
};
```

**next.config.js**
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['raw.githubusercontent.com'], // For Pokémon sprites
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizeCss: true,
  },
};

module.exports = nextConfig;
```

**src/app/layout.tsx**
```typescript
import './globals.css';
import { Inter, Rajdhani, Roboto_Mono } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-primary' });
const rajdhani = Rajdhani({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-heading'
});
const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-mono'
});

export const metadata = {
  title: 'Pokédex',
  description: 'Browse and search Pokémon',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${rajdhani.variable} ${robotoMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
```

---

### Angular

#### Project Structure
```
angular-pokedex/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── poke-card/
│   │   │   │   ├── poke-card.component.ts
│   │   │   │   ├── poke-card.component.html
│   │   │   │   ├── poke-card.component.scss
│   │   │   │   └── poke-card.component.spec.ts
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── home/
│   │   │   ├── detail/
│   │   │   └── favorites/
│   │   ├── services/
│   │   │   ├── pokemon.service.ts
│   │   │   └── favorites.service.ts
│   │   ├── models/
│   │   │   └── pokemon.model.ts
│   │   └── app.component.ts
│   ├── assets/
│   │   └── fonts/
│   ├── styles/
│   │   ├── _variables.scss
│   │   └── styles.scss
│   └── design-system/
├── angular.json
└── tailwind.config.js
```

#### Configuration Files

**angular.json** (excerpt)
```json
{
  "projects": {
    "angular-pokedex": {
      "architect": {
        "build": {
          "options": {
            "styles": [
              "src/styles/styles.scss",
              "src/design-system/tokens/design-tokens.css"
            ],
            "stylePreprocessorOptions": {
              "includePaths": ["src/styles", "src/design-system"]
            }
          }
        }
      }
    }
  }
}
```

**src/styles/styles.scss**
```scss
@import '../design-system/tokens/design-tokens.css';

// Tailwind
@tailwind base;
@tailwind components;
@tailwind utilities;

// Global styles
body {
  font-family: var(--font-primary);
  background: var(--color-background);
  color: var(--color-text-primary);
  margin: 0;
  padding: 0;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
}
```

**Component Example: poke-card.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Pokemon } from '../../models/pokemon.model';

@Component({
  selector: 'app-poke-card',
  templateUrl: './poke-card.component.html',
  styleUrls: ['./poke-card.component.scss']
})
export class PokeCardComponent {
  @Input() pokemon!: Pokemon;
  @Input() isFavorite: boolean = false;
  @Output() favoriteToggle = new EventEmitter<number>();
  @Output() cardClick = new EventEmitter<number>();

  onFavoriteClick(event: Event): void {
    event.stopPropagation();
    this.favoriteToggle.emit(this.pokemon.id);
  }

  onClick(): void {
    this.cardClick.emit(this.pokemon.id);
  }
}
```

---

### SvelteKit

#### Project Structure
```
sveltekit-pokedex/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── PokéCard.svelte
│   │   │   ├── PokéGrid.svelte
│   │   │   └── ...
│   │   ├── stores/
│   │   │   ├── favorites.ts
│   │   │   └── pokemon.ts
│   │   ├── api/
│   │   │   └── pokemon.ts
│   │   └── types/
│   │       └── pokemon.ts
│   ├── routes/
│   │   ├── +page.svelte           # Home
│   │   ├── +layout.svelte
│   │   ├── pokemon/
│   │   │   └── [id]/
│   │   │       └── +page.svelte   # Detail
│   │   └── favorites/
│   │       └── +page.svelte
│   ├── app.html
│   └── app.css
├── static/
│   └── fonts/
├── design-system/
└── tailwind.config.js
```

#### Configuration Files

**svelte.config.js**
```javascript
import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/kit/vite';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),

  kit: {
    adapter: adapter(),
  }
};

export default config;
```

**src/app.css**
```css
@import '../design-system/tokens/design-tokens.css';

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply font-sans bg-background text-text-primary;
  }

  h1, h2, h3, h4, h5, h6 {
    @apply font-heading;
  }
}
```

**Component Example: PokéCard.svelte**
```svelte
<script lang="ts">
  import type { Pokemon } from '$lib/types/pokemon';

  export let pokemon: Pokemon;
  export let isFavorite: boolean = false;
  export let onFavoriteToggle: (id: number) => void;
  export let onClick: (id: number) => void;

  function handleFavoriteClick(event: MouseEvent) {
    event.stopPropagation();
    onFavoriteToggle(pokemon.id);
  }
</script>

<article
  class="pokedex-card"
  on:click={() => onClick(pokemon.id)}
  on:keypress={(e) => e.key === 'Enter' && onClick(pokemon.id)}
  role="article"
  tabindex="0"
  aria-label="Pokémon card: {pokemon.name}, number {pokemon.id}"
>
  <!-- Card content -->
  <button
    class="favorite-btn"
    on:click={handleFavoriteClick}
    aria-label="Add {pokemon.name} to favorites"
    aria-pressed={isFavorite}
  >
    <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
  </button>
</article>

<style>
  .pokedex-card {
    /* Use CSS custom properties or Tailwind classes */
    background: var(--color-surface);
    border-radius: var(--radius-lg);
    padding: var(--spacing-4);
    box-shadow: var(--shadow-md);
    transition: all var(--transition-base);
    cursor: pointer;
  }

  .pokedex-card:hover {
    transform: scale(1.02);
    box-shadow: var(--shadow-card-hover);
  }
</style>
```

---

## CSS Architecture

### Approach Options

#### Option 1: Tailwind CSS (Recommended)
**Pros:**
- Consistent across frameworks
- Utility-first, no naming conflicts
- JIT compilation for small bundles
- Easy responsive design

**Usage:**
```html
<div class="bg-surface rounded-lg p-4 shadow-md hover:scale-102 transition-base">
  <img src="..." alt="..." class="sprite-medium" />
  <h2 class="font-heading text-xl font-bold uppercase">Pikachu</h2>
</div>
```

#### Option 2: CSS Modules
**Pros:**
- Scoped styles per component
- No global namespace pollution
- Works with preprocessors (SCSS)

**Usage:**
```css
/* PokéCard.module.css */
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-4);
}

.card:hover {
  transform: scale(1.02);
}
```

```tsx
import styles from './PokéCard.module.css';

<div className={styles.card}>...</div>
```

#### Option 3: Styled Components (React/Next.js)
**Pros:**
- CSS-in-JS with theme support
- Dynamic styling based on props
- Automatic critical CSS

**Usage:**
```typescript
import styled from 'styled-components';

const Card = styled.article`
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-4);
  transition: all var(--transition-base);

  &:hover {
    transform: scale(1.02);
    box-shadow: var(--shadow-card-hover);
  }
`;
```

### Global Styles

**Base Reset (all frameworks)**
```css
/* globals.css / app.css / styles.scss */
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: var(--font-primary);
  background: var(--color-background);
  color: var(--color-text-primary);
  line-height: var(--line-height-normal);
}

img,
picture,
video,
canvas,
svg {
  display: block;
  max-width: 100%;
}

button,
input,
select,
textarea {
  font: inherit;
}

a {
  color: inherit;
  text-decoration: none;
}

/* Remove button styles */
button {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

/* Focus visible */
*:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

---

## Component Implementation Patterns

### TypeScript Types (Shared)

**pokemon.ts**
```typescript
export interface Pokemon {
  id: number;
  name: string;
  sprite_url: string;
  sprite_shiny_url?: string;
  types: string[];
  height: number;
  weight: number;
  stats: {
    hp: number;
    attack: number;
    defense: number;
    special_attack: number;
    special_defense: number;
    speed: number;
  };
  abilities?: Array<{
    name: string;
    is_hidden: boolean;
  }>;
  evolution_chain?: number[];
}

export interface PokemonListItem {
  id: number;
  name: string;
  sprite_url: string;
  types: string[];
  stats: {
    hp: number;
    attack: number;
    defense: number;
  };
}
```

### React/Next.js Example

**PokéCard.tsx**
```typescript
import Image from 'next/image';
import { useState } from 'react';
import type { PokemonListItem } from '@/types/pokemon';
import styles from './PokéCard.module.css';

interface PokéCardProps {
  pokemon: PokemonListItem;
  isFavorite: boolean;
  onFavoriteToggle: (id: number) => void;
  onClick: (id: number) => void;
}

export function PokéCard({
  pokemon,
  isFavorite,
  onFavoriteToggle,
  onClick
}: PokéCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle(pokemon.id);
  };

  return (
    <article
      className={styles.card}
      onClick={() => onClick(pokemon.id)}
      onKeyPress={(e) => e.key === 'Enter' && onClick(pokemon.id)}
      role="article"
      tabIndex={0}
      aria-label={`Pokémon card: ${pokemon.name}, number ${pokemon.id.toString().padStart(3, '0')}`}
    >
      <button
        className={styles.favoriteBtn}
        onClick={handleFavoriteClick}
        aria-label={`${isFavorite ? 'Remove' : 'Add'} ${pokemon.name} ${isFavorite ? 'from' : 'to'} favorites`}
        aria-pressed={isFavorite}
      >
        <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
      </button>

      <div className={styles.spriteContainer}>
        {!imageLoaded && <div className={styles.spriteSkeleton} />}
        <Image
          src={pokemon.sprite_url}
          alt={`${pokemon.name} sprite`}
          width={96}
          height={96}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={imageLoaded ? styles.sprite : styles.spriteHidden}
        />
      </div>

      <span className={styles.number}>
        #{pokemon.id.toString().padStart(3, '0')}
      </span>

      <h2 className={styles.name}>{pokemon.name}</h2>

      <div className={styles.types} aria-label="Types">
        {pokemon.types.map((type) => (
          <span
            key={type}
            className={styles.typeBadge}
            data-type={type}
            role="badge"
            aria-label={`Type: ${type}`}
          >
            {type}
          </span>
        ))}
      </div>

      <div className={styles.stats} aria-label="Quick stats">
        <StatBar label="HP" value={pokemon.stats.hp} />
        <StatBar label="ATK" value={pokemon.stats.attack} />
        <StatBar label="DEF" value={pokemon.stats.defense} />
      </div>
    </article>
  );
}
```

### Angular Example

**poke-card.component.html**
```html
<article
  class="card"
  (click)="onClick()"
  (keypress.enter)="onClick()"
  tabindex="0"
  role="article"
  [attr.aria-label]="'Pokémon card: ' + pokemon.name + ', number ' + formatNumber(pokemon.id)"
>
  <button
    class="favorite-btn"
    (click)="onFavoriteClick($event)"
    [attr.aria-label]="(isFavorite ? 'Remove ' : 'Add ') + pokemon.name + (isFavorite ? ' from' : ' to') + ' favorites'"
    [attr.aria-pressed]="isFavorite"
  >
    <span aria-hidden="true">{{ isFavorite ? '♥' : '♡' }}</span>
  </button>

  <div class="sprite-container">
    <img
      [src]="pokemon.sprite_url"
      [alt]="pokemon.name + ' sprite'"
      loading="lazy"
      class="sprite"
    />
  </div>

  <span class="number">#{{ formatNumber(pokemon.id) }}</span>
  <h2 class="name">{{ pokemon.name | uppercase }}</h2>

  <div class="types" aria-label="Types">
    <span
      *ngFor="let type of pokemon.types"
      class="type-badge"
      [attr.data-type]="type"
      role="badge"
      [attr.aria-label]="'Type: ' + type"
    >
      {{ type | uppercase }}
    </span>
  </div>

  <div class="stats" aria-label="Quick stats">
    <app-stat-bar label="HP" [value]="pokemon.stats.hp"></app-stat-bar>
    <app-stat-bar label="ATK" [value]="pokemon.stats.attack"></app-stat-bar>
    <app-stat-bar label="DEF" [value]="pokemon.stats.defense"></app-stat-bar>
  </div>
</article>
```

### Svelte Example

**PokéCard.svelte**
```svelte
<script lang="ts">
  import type { PokemonListItem } from '$lib/types/pokemon';
  import StatBar from './StatBar.svelte';

  export let pokemon: PokemonListItem;
  export let isFavorite: boolean = false;
  export let onFavoriteToggle: (id: number) => void;
  export let onClick: (id: number) => void;

  let imageLoaded = false;

  function handleFavoriteClick(event: MouseEvent) {
    event.stopPropagation();
    onFavoriteToggle(pokemon.id);
  }

  function formatNumber(num: number): string {
    return num.toString().padStart(3, '0');
  }
</script>

<article
  class="card"
  on:click={() => onClick(pokemon.id)}
  on:keypress={(e) => e.key === 'Enter' && onClick(pokemon.id)}
  role="article"
  tabindex="0"
  aria-label="Pokémon card: {pokemon.name}, number {formatNumber(pokemon.id)}"
>
  <button
    class="favorite-btn"
    on:click={handleFavoriteClick}
    aria-label="{isFavorite ? 'Remove' : 'Add'} {pokemon.name} {isFavorite ? 'from' : 'to'} favorites"
    aria-pressed={isFavorite}
  >
    <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
  </button>

  <div class="sprite-container">
    {#if !imageLoaded}
      <div class="sprite-skeleton" />
    {/if}
    <img
      src={pokemon.sprite_url}
      alt="{pokemon.name} sprite"
      loading="lazy"
      class:sprite-hidden={!imageLoaded}
      on:load={() => imageLoaded = true}
    />
  </div>

  <span class="number">#{formatNumber(pokemon.id)}</span>
  <h2 class="name">{pokemon.name.toUpperCase()}</h2>

  <div class="types" aria-label="Types">
    {#each pokemon.types as type}
      <span
        class="type-badge"
        data-type={type}
        role="badge"
        aria-label="Type: {type}"
      >
        {type.toUpperCase()}
      </span>
    {/each}
  </div>

  <div class="stats" aria-label="Quick stats">
    <StatBar label="HP" value={pokemon.stats.hp} />
    <StatBar label="ATK" value={pokemon.stats.attack} />
    <StatBar label="DEF" value={pokemon.stats.defense} />
  </div>
</article>

<style>
  .card {
    background: var(--color-surface);
    border-radius: var(--radius-lg);
    padding: var(--spacing-4);
    box-shadow: var(--shadow-md);
    transition: all var(--transition-base);
    cursor: pointer;
    position: relative;
  }

  .card:hover {
    transform: scale(1.02);
    box-shadow: var(--shadow-card-hover);
  }

  /* More styles... */
</style>
```

---

## State Management

### React/Next.js - Context + Hooks

**contexts/FavoritesContext.tsx**
```typescript
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface FavoritesContextType {
  favorites: number[];
  toggleFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<number[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('favorites');
    if (stored) {
      setFavorites(JSON.parse(stored));
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((fav) => fav !== id)
        : [...prev, id]
    );
  };

  const isFavorite = (id: number) => favorites.includes(id);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
}
```

### Angular - Service

**favorites.service.ts**
```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private favoritesSubject = new BehaviorSubject<number[]>(this.loadFavorites());
  public favorites$: Observable<number[]> = this.favoritesSubject.asObservable();

  private loadFavorites(): number[] {
    const stored = localStorage.getItem('favorites');
    return stored ? JSON.parse(stored) : [];
  }

  private saveFavorites(favorites: number[]): void {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }

  toggleFavorite(id: number): void {
    const current = this.favoritesSubject.value;
    const updated = current.includes(id)
      ? current.filter(fav => fav !== id)
      : [...current, id];

    this.favoritesSubject.next(updated);
    this.saveFavorites(updated);
  }

  isFavorite(id: number): boolean {
    return this.favoritesSubject.value.includes(id);
  }

  getFavorites(): number[] {
    return this.favoritesSubject.value;
  }
}
```

### SvelteKit - Stores

**stores/favorites.ts**
```typescript
import { writable } from 'svelte/store';
import { browser } from '$app/environment';

function createFavoritesStore() {
  const stored = browser ? localStorage.getItem('favorites') : null;
  const initial = stored ? JSON.parse(stored) : [];

  const { subscribe, set, update } = writable<number[]>(initial);

  return {
    subscribe,
    toggleFavorite: (id: number) => {
      update((favorites) => {
        const updated = favorites.includes(id)
          ? favorites.filter((fav) => fav !== id)
          : [...favorites, id];

        if (browser) {
          localStorage.setItem('favorites', JSON.stringify(updated));
        }

        return updated;
      });
    },
    isFavorite: (id: number, $favorites: number[]) => $favorites.includes(id),
  };
}

export const favorites = createFavoritesStore();
```

---

## API Integration

### Base API Client

```typescript
// lib/api/pokemon.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface ApiError {
  message: string;
  status: number;
}

export async function fetchPokemonList(
  page: number = 1,
  limit: number = 20
): Promise<PokemonListItem[]> {
  const response = await fetch(`${API_BASE}/pokemon?page=${page}&limit=${limit}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch Pokémon: ${response.statusText}`);
  }

  return response.json();
}

export async function fetchPokemonById(id: number): Promise<Pokemon> {
  const response = await fetch(`${API_BASE}/pokemon/${id}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Pokémon not found');
    }
    throw new Error(`Failed to fetch Pokémon: ${response.statusText}`);
  }

  return response.json();
}

export async function searchPokemon(query: string): Promise<PokemonListItem[]> {
  const response = await fetch(`${API_BASE}/pokemon/search?q=${encodeURIComponent(query)}`);

  if (!response.ok) {
    throw new Error(`Search failed: ${response.statusText}`);
  }

  return response.json();
}
```

### Error Boundary (React)

```typescript
// components/ErrorBoundary.tsx
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-state">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## Performance Optimization

### Image Optimization

```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src={pokemon.sprite_url}
  alt={pokemon.name}
  width={96}
  height={96}
  loading="lazy"
  placeholder="blur"
  blurDataURL="data:image/png;base64,..."
/>

// Or use srcset for other frameworks
<img
  src={`/sprites/${pokemon.id}.png`}
  srcset={`
    /sprites/${pokemon.id}-96.png 96w,
    /sprites/${pokemon.id}-256.png 256w,
    /sprites/${pokemon.id}-475.png 475w
  `}
  sizes="(max-width: 640px) 96px, (max-width: 1024px) 256px, 475px"
  alt={pokemon.name}
  loading="lazy"
/>
```

### Lazy Loading Components

```typescript
// React
import { lazy, Suspense } from 'react';

const DetailView = lazy(() => import('./components/DetailView'));

<Suspense fallback={<LoadingSkeleton variant="detail" />}>
  <DetailView pokemonId={id} />
</Suspense>
```

### Debounced Search

```typescript
function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// Usage
const [searchQuery, setSearchQuery] = useState('');
const debouncedQuery = useDebounce(searchQuery, 300);

useEffect(() => {
  if (debouncedQuery) {
    searchPokemon(debouncedQuery);
  }
}, [debouncedQuery]);
```

---

## Testing Strategy

### Unit Tests

```typescript
// PokéCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { PokéCard } from './PokéCard';

expect.extend(toHaveNoViolations);

const mockPokemon = {
  id: 1,
  name: 'Bulbasaur',
  sprite_url: '/bulbasaur.png',
  types: ['grass', 'poison'],
  stats: { hp: 45, attack: 49, defense: 49 },
};

describe('PokéCard', () => {
  it('renders correctly', () => {
    render(<PokéCard pokemon={mockPokemon} isFavorite={false} onFavoriteToggle={() => {}} onClick={() => {}} />);

    expect(screen.getByText('Bulbasaur')).toBeInTheDocument();
    expect(screen.getByText('#001')).toBeInTheDocument();
  });

  it('handles favorite toggle', () => {
    const onToggle = jest.fn();
    render(<PokéCard pokemon={mockPokemon} isFavorite={false} onFavoriteToggle={onToggle} onClick={() => {}} />);

    const favoriteBtn = screen.getByLabelText(/add.*to favorites/i);
    fireEvent.click(favoriteBtn);

    expect(onToggle).toHaveBeenCalledWith(1);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<PokéCard pokemon={mockPokemon} isFavorite={false} onFavoriteToggle={() => {}} onClick={() => {}} />);
    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });
});
```

---

This implementation guide provides concrete examples for all three frameworks while maintaining design consistency.
