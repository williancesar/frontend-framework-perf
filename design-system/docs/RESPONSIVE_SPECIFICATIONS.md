# Responsive Behavior Specifications

## Table of Contents
1. [Breakpoint System](#breakpoint-system)
2. [Mobile-First Approach](#mobile-first-approach)
3. [Component Responsive Patterns](#component-responsive-patterns)
4. [Layout Adaptations](#layout-adaptations)
5. [Touch Optimizations](#touch-optimizations)
6. [Performance Considerations](#performance-considerations)

---

## Breakpoint System

### Core Breakpoints
```css
/* Mobile First Breakpoints */
:root {
  --breakpoint-mobile: 0px;      /* 0 - 639px */
  --breakpoint-tablet: 640px;    /* 640px - 1023px */
  --breakpoint-desktop: 1024px;  /* 1024px - 1279px */
  --breakpoint-wide: 1280px;     /* 1280px - 1535px */
  --breakpoint-ultrawide: 1536px; /* 1536px+ */
}
```

### Media Query Mixins

#### CSS
```css
/* Mobile (default, no media query needed) */

/* Tablet and up */
@media (min-width: 640px) {
  /* Tablet styles */
}

/* Desktop and up */
@media (min-width: 1024px) {
  /* Desktop styles */
}

/* Wide screens */
@media (min-width: 1280px) {
  /* Wide screen styles */
}

/* Ultra-wide screens */
@media (min-width: 1536px) {
  /* Ultra-wide styles */
}
```

#### SCSS
```scss
// Breakpoint mixins
@mixin tablet {
  @media (min-width: 640px) {
    @content;
  }
}

@mixin desktop {
  @media (min-width: 1024px) {
    @content;
  }
}

@mixin wide {
  @media (min-width: 1280px) {
    @content;
  }
}

// Usage
.card {
  width: 100%; // Mobile

  @include tablet {
    width: 280px; // Tablet
  }

  @include desktop {
    width: 300px; // Desktop
  }
}
```

#### Tailwind CSS
```javascript
// Already configured in tailwind.config.js
// Use: sm:, md:, lg:, xl:, 2xl: prefixes
<div class="w-full tablet:w-80 desktop:w-96">
```

### Viewport-Based Breakpoints
In addition to device breakpoints, consider content-based breakpoints:

```css
/* When container is small */
@container (max-width: 400px) {
  .card {
    /* Compact card layout */
  }
}

/* When container is medium */
@container (min-width: 401px) and (max-width: 700px) {
  .card {
    /* Standard card layout */
  }
}

/* When container is large */
@container (min-width: 701px) {
  .card {
    /* Expanded card layout */
  }
}
```

---

## Mobile-First Approach

### Philosophy
Start with mobile design and progressively enhance for larger screens.

### Base Styles (Mobile)
```css
/* Mobile-first: Base styles apply to all screens */
.pokemon-grid {
  display: grid;
  grid-template-columns: 1fr; /* Single column */
  gap: 1rem;
  padding: 1rem;
}

.card {
  width: 100%;
  padding: 1rem;
  font-size: 1rem;
}

.navbar {
  flex-direction: column;
  height: auto;
}
```

### Progressive Enhancement (Tablet+)
```css
/* Tablet: Add complexity */
@media (min-width: 640px) {
  .pokemon-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
    padding: 1.5rem;
  }

  .navbar {
    flex-direction: row;
    height: 64px;
  }
}

/* Desktop: Further refinement */
@media (min-width: 1024px) {
  .pokemon-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
    padding: 2rem;
  }

  .card {
    padding: 1.5rem;
  }
}
```

### Why Mobile-First?
1. **Performance**: Smaller devices load less CSS
2. **Simplicity**: Easier to add features than remove them
3. **Forced Prioritization**: Focus on essential content first
4. **Future-Proof**: New devices tend toward smaller screens

---

## Component Responsive Patterns

### PokéCard Component

#### Mobile (< 640px)
```css
.card {
  /* Full width, stacked layout */
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 1rem;
}

.card__sprite {
  width: 96px;
  height: 96px;
  margin: 0 auto;
}

.card__name {
  font-size: 1.25rem;
  text-align: center;
}

.card__types {
  justify-content: center;
  gap: 0.5rem;
}

.card__stats {
  /* Show only 3 main stats */
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
}
```

#### Tablet (640px - 1023px)
```css
@media (min-width: 640px) {
  .card {
    width: 280px;
    padding: 1.25rem;
  }

  .card__sprite {
    width: 128px;
    height: 128px;
  }

  .card__name {
    font-size: 1.375rem;
  }

  .card__stats {
    /* Show all 6 stats */
  }
}
```

#### Desktop (1024px+)
```css
@media (min-width: 1024px) {
  .card {
    width: 300px;
    padding: 1.5rem;
  }

  .card__sprite {
    width: 160px;
    height: 160px;
  }

  /* Add hover effects (not on touch devices) */
  @media (hover: hover) {
    .card:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-card-hover);
    }
  }
}
```

### SearchBar Component

#### Mobile
```css
.search-bar {
  /* Full width in header */
  width: 100%;
  height: 44px; /* Touch-friendly */
  font-size: 16px; /* Prevents zoom on iOS */
}

.search-bar__icon {
  width: 20px;
  height: 20px;
}

.search-bar__clear {
  width: 44px; /* Touch target */
  height: 44px;
}

/* Autocomplete takes full screen on mobile */
.search-bar__suggestions {
  position: fixed;
  top: 64px; /* Below navbar */
  left: 0;
  right: 0;
  max-height: calc(100vh - 64px);
  overflow-y: auto;
}
```

#### Tablet & Desktop
```css
@media (min-width: 640px) {
  .search-bar {
    max-width: 600px;
    height: 48px;
    font-size: 1rem;
  }

  /* Autocomplete as dropdown */
  .search-bar__suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 400px;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
  }
}
```

### FilterPanel Component

#### Mobile (Drawer)
```css
.filter-panel {
  /* Off-canvas drawer */
  position: fixed;
  top: 0;
  left: -100%; /* Hidden by default */
  width: 85%; /* 85% of screen width */
  max-width: 320px;
  height: 100vh;
  background: var(--color-surface);
  box-shadow: var(--shadow-xl);
  transition: left var(--transition-base);
  z-index: var(--z-index-modal);
  overflow-y: auto;
}

.filter-panel--open {
  left: 0; /* Slide in */
}

/* Overlay backdrop */
.filter-panel-backdrop {
  position: fixed;
  inset: 0;
  background: var(--color-overlay);
  z-index: calc(var(--z-index-modal) - 1);
}

/* Apply button at bottom */
.filter-panel__footer {
  position: sticky;
  bottom: 0;
  padding: 1rem;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}
```

#### Tablet (Collapsible Sidebar)
```css
@media (min-width: 640px) and (max-width: 1023px) {
  .filter-panel {
    position: relative;
    left: 0;
    width: 100%;
    max-width: none;
    height: auto;
    margin-bottom: 1.5rem;
  }

  .filter-panel--collapsed {
    /* Show only header */
    height: 60px;
    overflow: hidden;
  }

  .filter-panel__footer {
    position: relative;
  }
}
```

#### Desktop (Sticky Sidebar)
```css
@media (min-width: 1024px) {
  .filter-panel {
    position: sticky;
    top: 80px; /* Below navbar */
    width: 300px;
    height: fit-content;
    max-height: calc(100vh - 96px);
    border-radius: var(--radius-lg);
  }

  /* No backdrop needed */
  .filter-panel-backdrop {
    display: none;
  }

  /* No apply button needed */
  .filter-panel__footer {
    display: none;
  }
}
```

### NavBar Component

#### Mobile
```css
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  padding: 0 1rem;
}

.navbar__logo {
  width: 40px;
  height: 40px;
}

.navbar__title {
  display: none; /* Hide on mobile */
}

.navbar__search {
  display: none; /* Move to dedicated page */
}

.navbar__actions {
  display: flex;
  gap: 0.5rem;
}

.navbar__hamburger {
  display: block;
  width: 44px;
  height: 44px;
}

/* Mobile menu */
.navbar__mobile-menu {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  background: var(--color-surface);
  box-shadow: var(--shadow-lg);
  transform: translateY(-100%);
  transition: transform var(--transition-base);
}

.navbar__mobile-menu--open {
  transform: translateY(0);
}
```

#### Tablet
```css
@media (min-width: 640px) {
  .navbar__title {
    display: block;
    font-size: 1.25rem;
  }

  .navbar__logo {
    width: 48px;
    height: 48px;
  }
}
```

#### Desktop
```css
@media (min-width: 1024px) {
  .navbar__search {
    display: block;
    flex: 1;
    max-width: 600px;
    margin: 0 2rem;
  }

  .navbar__hamburger {
    display: none;
  }

  .navbar__mobile-menu {
    position: static;
    transform: none;
    box-shadow: none;
    background: transparent;
  }
}
```

### DetailView Component

#### Mobile (Stacked)
```css
.detail-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1rem;
}

.detail-view__sprite-section {
  width: 100%;
}

.detail-view__sprite {
  width: 256px;
  height: 256px;
  margin: 0 auto;
}

.detail-view__info-section {
  width: 100%;
}

.detail-view__navigation {
  /* Full width buttons */
  display: flex;
  gap: 1rem;
}

.detail-view__navigation button {
  flex: 1;
  height: 48px;
}
```

#### Tablet (Still Stacked)
```css
@media (min-width: 640px) {
  .detail-view {
    padding: 2rem;
    gap: 2rem;
  }

  .detail-view__sprite {
    width: 320px;
    height: 320px;
  }
}
```

#### Desktop (Side-by-Side)
```css
@media (min-width: 1024px) {
  .detail-view {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 3rem;
    padding: 3rem;
  }

  .detail-view__sprite {
    width: 475px;
    height: 475px;
  }

  .detail-view__navigation {
    justify-content: center;
    gap: 2rem;
  }

  .detail-view__navigation button {
    flex: 0 0 120px;
  }
}
```

---

## Layout Adaptations

### Grid System

#### Mobile
```css
.pokemon-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  padding: 1rem;
}
```

#### Tablet
```css
@media (min-width: 640px) {
  .pokemon-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
    padding: 1.5rem;
  }
}
```

#### Desktop
```css
@media (min-width: 1024px) {
  .pokemon-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
    padding: 2rem;
  }
}
```

#### Wide & Ultra-wide
```css
@media (min-width: 1280px) {
  .pokemon-grid {
    max-width: 1440px;
    margin: 0 auto;
  }
}

@media (min-width: 1536px) {
  .pokemon-grid {
    max-width: 1600px;
  }
}
```

### Content Width

#### Mobile
```css
.container {
  width: 100%;
  padding: 0 1rem;
}
```

#### Tablet+
```css
@media (min-width: 640px) {
  .container {
    padding: 0 2rem;
  }
}
```

#### Desktop+
```css
@media (min-width: 1024px) {
  .container {
    max-width: 1440px;
    margin: 0 auto;
    padding: 0 3rem;
  }
}
```

### Typography Scaling

```css
/* Fluid typography */
:root {
  --font-size-base: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --font-size-lg: clamp(1.125rem, 1rem + 0.5vw, 1.5rem);
  --font-size-xl: clamp(1.25rem, 1.1rem + 0.75vw, 1.875rem);
  --font-size-2xl: clamp(1.5rem, 1.3rem + 1vw, 2.25rem);
  --font-size-3xl: clamp(1.875rem, 1.5rem + 1.5vw, 3rem);
}

/* Or step-based scaling */
body {
  font-size: 16px; /* Mobile */
}

@media (min-width: 640px) {
  body {
    font-size: 16px; /* Tablet */
  }
}

@media (min-width: 1024px) {
  body {
    font-size: 18px; /* Desktop */
  }
}
```

### Spacing Scale

```css
:root {
  /* Mobile spacing */
  --spacing-section: 2rem;
  --spacing-component: 1rem;
  --spacing-element: 0.5rem;
}

@media (min-width: 640px) {
  :root {
    --spacing-section: 3rem;
    --spacing-component: 1.5rem;
    --spacing-element: 0.75rem;
  }
}

@media (min-width: 1024px) {
  :root {
    --spacing-section: 4rem;
    --spacing-component: 2rem;
    --spacing-element: 1rem;
  }
}
```

---

## Touch Optimizations

### Touch Target Sizes

```css
/* Mobile: Larger touch targets */
@media (max-width: 1023px) {
  button,
  a,
  input[type="checkbox"],
  input[type="radio"] {
    min-width: 44px;
    min-height: 44px;
  }

  /* Increase spacing */
  .button-group button {
    margin: 8px;
  }
}

/* Desktop: Can be smaller with mouse precision */
@media (min-width: 1024px) and (hover: hover) {
  button {
    min-width: auto;
    min-height: 36px;
  }
}
```

### Hover vs Touch

```css
/* Only add hover effects on devices with hover capability */
@media (hover: hover) and (pointer: fine) {
  .card:hover {
    transform: scale(1.02);
    box-shadow: var(--shadow-card-hover);
  }

  .button:hover {
    background: var(--color-primary-light);
  }
}

/* Touch devices: Use active state instead */
@media (hover: none) {
  .card:active {
    transform: scale(0.98);
  }

  .button:active {
    background: var(--color-primary-dark);
  }
}
```

### Swipe Gestures

```css
/* Enable horizontal scrolling for carousels on touch */
@media (max-width: 1023px) {
  .carousel {
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }

  .carousel__item {
    scroll-snap-align: start;
  }
}
```

### Pull-to-Refresh

```css
/* Prevent overscroll that triggers pull-to-refresh */
body {
  overscroll-behavior-y: contain;
}

/* Or for specific containers */
.scrollable-container {
  overscroll-behavior: contain;
}
```

---

## Performance Considerations

### Conditional Loading

```typescript
// Load different image sizes based on viewport
function getImageUrl(pokemon: Pokemon, viewport: string) {
  switch(viewport) {
    case 'mobile':
      return pokemon.sprite_url_small; // 96x96
    case 'tablet':
      return pokemon.sprite_url_medium; // 256x256
    case 'desktop':
      return pokemon.sprite_url_large; // 475x475
    default:
      return pokemon.sprite_url_medium;
  }
}

// Usage with responsive hook
const viewport = useViewport();
const spriteUrl = getImageUrl(pokemon, viewport);
```

### Responsive Images (Native)

```html
<picture>
  <!-- Mobile -->
  <source
    media="(max-width: 639px)"
    srcset="bulbasaur-96.png 1x, bulbasaur-192.png 2x"
  />
  <!-- Tablet -->
  <source
    media="(min-width: 640px) and (max-width: 1023px)"
    srcset="bulbasaur-256.png 1x, bulbasaur-512.png 2x"
  />
  <!-- Desktop -->
  <source
    media="(min-width: 1024px)"
    srcset="bulbasaur-475.png 1x, bulbasaur-950.png 2x"
  />
  <!-- Fallback -->
  <img src="bulbasaur-256.png" alt="Bulbasaur sprite" loading="lazy" />
</picture>
```

### JavaScript Viewport Detection

```typescript
// Hook for viewport detection
function useViewport() {
  const [viewport, setViewport] = useState('desktop');

  useEffect(() => {
    function handleResize() {
      const width = window.innerWidth;
      if (width < 640) {
        setViewport('mobile');
      } else if (width < 1024) {
        setViewport('tablet');
      } else {
        setViewport('desktop');
      }
    }

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return viewport;
}

// Usage
const viewport = useViewport();
const isMobile = viewport === 'mobile';
const isDesktop = viewport === 'desktop';
```

### Lazy Loading

```typescript
// Intersection Observer for lazy loading
useEffect(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Load component
          setVisible(true);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '50px', // Start loading 50px before visible
    }
  );

  if (elementRef.current) {
    observer.observe(elementRef.current);
  }

  return () => observer.disconnect();
}, []);
```

### Debounced Resize

```typescript
// Debounce resize events
function useDebouncedResize(callback: () => void, delay = 250) {
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    function handleResize() {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(callback, delay);
    }

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, [callback, delay]);
}
```

### Conditional Rendering

```typescript
// Only render filter panel on desktop
const isDesktop = useMediaQuery('(min-width: 1024px)');

return (
  <div className="layout">
    {isDesktop && <FilterPanel />}
    <PokemonGrid />
  </div>
);

// Or use CSS to hide
// .filter-panel { display: none; }
// @media (min-width: 1024px) { .filter-panel { display: block; } }
```

### Resource Hints

```html
<!-- Preconnect to API and image CDN -->
<link rel="preconnect" href="https://api.pokemon.com" />
<link rel="preconnect" href="https://cdn.pokemon.com" />

<!-- Prefetch next page of results -->
<link rel="prefetch" href="/api/pokemon?page=2" />

<!-- Preload critical images -->
<link
  rel="preload"
  as="image"
  href="pikachu.png"
  media="(min-width: 1024px)"
/>
```

---

## Testing Responsive Behavior

### Browser DevTools
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Test common devices:
   - iPhone SE (375x667)
   - iPhone 12 Pro (390x844)
   - iPad (768x1024)
   - iPad Pro (1024x1366)
   - Desktop (1920x1080)

### Manual Testing Checklist
- [ ] All content visible at all breakpoints
- [ ] No horizontal scroll (except intentional)
- [ ] Touch targets ≥ 44px on mobile
- [ ] Text readable without zoom
- [ ] Images scale appropriately
- [ ] Navigation accessible on all devices
- [ ] Forms usable on mobile
- [ ] Hover effects only on hover-capable devices
- [ ] Gestures work on touch devices
- [ ] Performance acceptable on slow networks

### Automated Testing

```typescript
// Example responsive test
describe('Responsive Behavior', () => {
  it('displays mobile layout on small screens', () => {
    cy.viewport(375, 667);
    cy.visit('/');
    cy.get('.filter-panel').should('not.be.visible');
    cy.get('.navbar__hamburger').should('be.visible');
  });

  it('displays desktop layout on large screens', () => {
    cy.viewport(1920, 1080);
    cy.visit('/');
    cy.get('.filter-panel').should('be.visible');
    cy.get('.navbar__hamburger').should('not.exist');
  });
});
```

---

## Best Practices Summary

1. **Mobile-First**: Start with mobile, enhance for desktop
2. **Content-First**: Let content dictate breakpoints
3. **Touch-Friendly**: 44px minimum touch targets on mobile
4. **Performance**: Load appropriate assets for viewport
5. **Accessibility**: Maintain usability at all sizes
6. **Testing**: Test real devices, not just emulators
7. **Flexibility**: Use relative units (rem, %, vw) over fixed (px)
8. **Progressive**: Layer complexity for larger screens
9. **Consistency**: Maintain design language across breakpoints
10. **User Preference**: Respect system settings (dark mode, reduced motion)

---

This responsive system ensures a consistent, performant experience across all devices and screen sizes.
