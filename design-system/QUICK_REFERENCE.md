# Quick Reference Guide

A cheat sheet for developers implementing the Pokédex design system.

## Design Tokens

### Colors

#### Brand
```css
--color-primary: #EE1515;           /* Pokédex red */
--color-secondary: #3B4CCA;         /* Pokéball blue */
--color-background: #F5F5F5;        /* Page background */
--color-surface: #FFFFFF;           /* Card surface */
```

#### Type Colors (Quick Lookup)
```css
--color-type-normal: #A8A878;
--color-type-fire: #F08030;
--color-type-water: #6890F0;
--color-type-electric: #F8D030;
--color-type-grass: #78C850;
--color-type-ice: #98D8D8;
--color-type-fighting: #C03028;
--color-type-poison: #A040A0;
--color-type-ground: #E0C068;
--color-type-flying: #A890F0;
--color-type-psychic: #F85888;
--color-type-bug: #A8B820;
--color-type-rock: #B8A038;
--color-type-ghost: #705898;
--color-type-dragon: #7038F8;
--color-type-dark: #705848;
--color-type-steel: #B8B8D0;
--color-type-fairy: #EE99AC;
```

### Typography

```css
/* Families */
--font-primary: 'Inter', sans-serif;
--font-heading: 'Rajdhani', sans-serif;
--font-mono: 'Roboto Mono', monospace;

/* Sizes (most used) */
--font-size-sm: 0.875rem;   /* 14px */
--font-size-base: 1rem;     /* 16px */
--font-size-lg: 1.125rem;   /* 18px */
--font-size-xl: 1.25rem;    /* 20px */
--font-size-2xl: 1.5rem;    /* 24px */

/* Weights */
--font-weight-normal: 400;
--font-weight-semibold: 600;
--font-weight-bold: 700;
```

### Spacing

```css
--spacing-1: 0.25rem;   /* 4px */
--spacing-2: 0.5rem;    /* 8px */
--spacing-3: 0.75rem;   /* 12px */
--spacing-4: 1rem;      /* 16px */
--spacing-6: 1.5rem;    /* 24px */
--spacing-8: 2rem;      /* 32px */
--spacing-12: 3rem;     /* 48px */
```

### Border Radius

```css
--radius-sm: 0.25rem;   /* 4px - small elements */
--radius-base: 0.5rem;  /* 8px - buttons */
--radius-lg: 1rem;      /* 16px - cards */
--radius-full: 9999px;  /* badges, pills */
```

### Shadows

```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
--shadow-md: 0 4px 6px rgba(0,0,0,0.1);
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
--shadow-pokedex: 0 8px 16px rgba(238,21,21,0.2);  /* Red tint */
--shadow-card-hover: 0 12px 24px rgba(0,0,0,0.15);
```

### Transitions

```css
--transition-fast: 150ms cubic-bezier(0.4,0,0.2,1);
--transition-base: 250ms cubic-bezier(0.4,0,0.2,1);
--transition-slow: 350ms cubic-bezier(0.4,0,0.2,1);
--transition-bounce: 500ms cubic-bezier(0.68,-0.55,0.265,1.55);
```

---

## Common Patterns

### Card Component

```css
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-4);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-base);
  cursor: pointer;
}

.card:hover {
  transform: scale(1.02);
  box-shadow: var(--shadow-card-hover);
}

.card:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Type Badge

```css
.type-badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 12px;
  border-radius: var(--radius-full);
  font-family: var(--font-heading);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.type-badge[data-type="fire"] {
  background: var(--color-type-fire);
  color: white;
}
```

### Stat Bar

```css
.stat-bar {
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
}

.stat-bar__label {
  width: 40px;
  font-family: var(--font-mono);
  font-weight: var(--font-weight-bold);
  text-align: right;
}

.stat-bar__container {
  flex: 1;
  height: 20px;
  background: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.stat-bar__fill {
  height: 100%;
  background: var(--color-stat-hp);
  transition: width var(--transition-slow);
}
```

### Button

```css
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2) var(--spacing-4);
  border-radius: var(--radius-base);
  font-weight: var(--font-weight-semibold);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.button--primary {
  background: var(--color-primary);
  color: white;
}

.button--primary:hover {
  background: var(--color-primary-light);
}

.button--primary:active {
  background: var(--color-primary-dark);
  transform: scale(0.98);
}
```

### Grid Layout

```css
.pokemon-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-6);
  padding: var(--spacing-6);
}

@media (min-width: 640px) {
  .pokemon-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

@media (min-width: 1024px) {
  .pokemon-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}
```

---

## Tailwind Classes

### Common Utilities

```html
<!-- Card -->
<div class="bg-surface rounded-lg p-4 shadow-md hover:scale-102 transition-base">

<!-- Type Badge -->
<span class="inline-flex items-center h-6 px-3 rounded-full bg-type-fire text-white font-heading text-sm font-semibold uppercase tracking-wide">

<!-- Button -->
<button class="inline-flex items-center justify-center px-4 py-2 rounded bg-primary text-white font-semibold hover:bg-primary-light active:scale-98 transition-fast">

<!-- Grid -->
<div class="grid grid-cols-1 tablet:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] desktop:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6 p-6">

<!-- Sprite -->
<img class="sprite-medium" />  <!-- 96x96 -->

<!-- Heading -->
<h1 class="font-heading text-2xl font-bold uppercase tracking-wide">

<!-- Stat Bar -->
<div class="flex items-center gap-2">
  <span class="w-10 font-mono font-bold text-right">HP:</span>
  <div class="flex-1 h-5 bg-border rounded-full overflow-hidden">
    <div class="h-full bg-stat-hp transition-slow" style="width: 45%"></div>
  </div>
  <span class="w-10 font-mono">45</span>
</div>
```

---

## Breakpoints

```css
/* Mobile: 0-639px (default, no media query) */

@media (min-width: 640px) {
  /* Tablet: 640-1023px */
}

@media (min-width: 1024px) {
  /* Desktop: 1024px+ */
}

@media (min-width: 1280px) {
  /* Wide: 1280px+ */
}
```

**Tailwind:**
```html
<div class="w-full tablet:w-80 desktop:w-96">
```

---

## Accessibility Checklist

- [ ] All interactive elements have `aria-label` or visible text
- [ ] Images have descriptive `alt` text
- [ ] Buttons/links keyboard accessible (Tab, Enter/Space)
- [ ] Focus indicators visible (2px outline)
- [ ] Color contrast ≥ 4.5:1 for text
- [ ] Touch targets ≥ 44x44px on mobile
- [ ] Forms have associated labels
- [ ] Live regions for dynamic content (`aria-live`)
- [ ] Semantic HTML (header, nav, main, article)
- [ ] Heading hierarchy (h1 → h2 → h3)

---

## Common ARIA Patterns

### Card
```html
<article
  role="article"
  tabindex="0"
  aria-label="Pokémon card: Bulbasaur, number 001"
>
```

### Button
```html
<button aria-label="Add Bulbasaur to favorites" aria-pressed="false">
  <span aria-hidden="true">♡</span>
</button>
```

### Search with Autocomplete
```html
<div role="combobox" aria-expanded="true" aria-haspopup="listbox">
  <input
    type="search"
    aria-label="Search Pokémon"
    aria-autocomplete="list"
    aria-controls="suggestions"
  />
</div>
<ul id="suggestions" role="listbox">
  <li role="option">Bulbasaur</li>
</ul>
```

### Stat Bar (Progress)
```html
<div
  role="progressbar"
  aria-label="HP"
  aria-valuenow="45"
  aria-valuemin="0"
  aria-valuemax="255"
>
```

### Loading
```html
<div role="status" aria-live="polite" aria-busy="true">
  Loading Pokémon...
</div>
```

---

## TypeScript Interfaces

### Pokemon Types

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

### Component Props

```typescript
// PokéCard
interface PokéCardProps {
  pokemon: PokemonListItem;
  isFavorite: boolean;
  onFavoriteToggle: (id: number) => void;
  onClick: (id: number) => void;
}

// TypeBadge
interface TypeBadgeProps {
  type: string;
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
}

// StatBar
interface StatBarProps {
  label: string;
  value: number;
  maxValue?: number;
  color?: string;
  showPercentage?: boolean;
  animated?: boolean;
}
```

---

## API Endpoints

```typescript
// List Pokémon (paginated)
GET /api/pokemon?page=1&limit=20

// Search Pokémon
GET /api/pokemon/search?q=pikachu

// Get Pokémon by ID
GET /api/pokemon/25

// Filter by type
GET /api/pokemon?types=fire,dragon

// Filter by stats
GET /api/pokemon?hp_min=50&attack_min=100
```

---

## Performance Tips

### Lazy Load Images
```html
<img src="..." alt="..." loading="lazy" />
```

### Responsive Images
```html
<img
  srcset="sprite-96.png 96w, sprite-256.png 256w, sprite-475.png 475w"
  sizes="(max-width: 640px) 96px, (max-width: 1024px) 256px, 475px"
/>
```

### Debounce Search
```typescript
const debouncedSearch = useDebounce(searchQuery, 300);
```

### Memoize Components
```typescript
// React
export const PokéCard = React.memo(PokéCardComponent);

// Vue
computed(() => filteredPokemon)

// Svelte
$: filteredPokemon = pokemon.filter(...)
```

---

## Testing Snippets

### Accessibility Test (Jest + Testing Library)
```typescript
import { axe, toHaveNoViolations } from 'jest-axe';
expect.extend(toHaveNoViolations);

it('has no a11y violations', async () => {
  const { container } = render(<PokéCard {...props} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### User Interaction Test
```typescript
it('toggles favorite on click', () => {
  const onToggle = jest.fn();
  render(<PokéCard onFavoriteToggle={onToggle} />);

  const favoriteBtn = screen.getByLabelText(/add.*to favorites/i);
  fireEvent.click(favoriteBtn);

  expect(onToggle).toHaveBeenCalledWith(1);
});
```

---

## Common Issues & Solutions

### Issue: Focus outline not visible
**Solution:**
```css
*:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Issue: Images load slowly
**Solution:** Use `loading="lazy"` and responsive srcset

### Issue: Type badge colors too light
**Solution:** All type colors pre-tested for contrast. Use provided colors.

### Issue: Grid doesn't adapt on resize
**Solution:** Use `repeat(auto-fill, minmax(300px, 1fr))` not fixed columns

### Issue: Animations cause motion sickness
**Solution:**
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Resources

- [Full Component Specs](./components/COMPONENT_SPECIFICATIONS.md)
- [Accessibility Guide](./docs/ACCESSIBILITY_GUIDELINES.md)
- [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md)
- [Visual Mockups](./docs/VISUAL_MOCKUPS.md)

---

Keep this reference handy while building! 🎮
