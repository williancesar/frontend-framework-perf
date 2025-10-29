# Pokédex Design System

A comprehensive UI/UX design system for building Pokédex applications across Next.js, Angular, and SvelteKit frameworks. Inspired by the classic Gen 1 Pokédex aesthetic with modern accessibility and responsive design principles.

## Overview

This design system provides everything needed to create a consistent, accessible, and performant Pokédex application:

- **Design Tokens**: JSON and CSS variables for colors, typography, spacing, and more
- **Component Specifications**: Detailed specs for all UI components
- **Layout Patterns**: Responsive grid systems and page templates
- **Accessibility Guidelines**: WCAG 2.1 AA compliant patterns
- **Implementation Guides**: Framework-specific examples for Next.js, Angular, and SvelteKit

## Table of Contents

1. [Quick Start](#quick-start)
2. [Design Tokens](#design-tokens)
3. [Components](#components)
4. [Layouts](#layouts)
5. [Documentation](#documentation)
6. [Design Principles](#design-principles)
7. [Browser Support](#browser-support)

---

## Quick Start

### Installation

1. **Copy the design system to your project:**
```bash
cp -r design-system /path/to/your/project/
```

2. **Import design tokens:**

**For CSS/SCSS:**
```css
@import './design-system/tokens/design-tokens.css';
```

**For Tailwind CSS:**
```javascript
// tailwind.config.js
const designTokens = require('./design-system/tokens/design-tokens.json');

module.exports = {
  theme: {
    extend: {
      colors: {
        primary: designTokens.colors.brand.primary.base,
        // ... more colors
      },
    },
  },
};
```

3. **Install fonts:**

**Option A: Google Fonts (Recommended)**
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Rajdhani:wght@400;500;600;700;800&family=Roboto+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
```

**Option B: Self-hosted**
Download fonts and place in `/public/fonts/` directory.

4. **Start building!**
Refer to the [Component Specifications](./components/COMPONENT_SPECIFICATIONS.md) and [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md).

---

## Design Tokens

All design decisions are captured as design tokens for consistency and maintainability.

### Color System

#### Brand Colors
- **Primary Red**: `#EE1515` - Classic Pokédex red
- **Secondary Blue**: `#3B4CCA` - Pokéball blue
- **Background**: `#F5F5F5` - Light gray background
- **Surface**: `#FFFFFF` - White cards/surfaces

#### Pokémon Type Colors (18 types)
Each type has its own distinct color with sufficient contrast:
- Grass: `#78C850`
- Fire: `#F08030`
- Water: `#6890F0`
- Electric: `#F8D030`
- And 14 more...

#### Stat Colors
Dedicated colors for each stat:
- HP: `#FF5959`
- Attack: `#F5AC78`
- Defense: `#FAE078`
- Special Attack: `#9DB7F5`
- Special Defense: `#A7DB8D`
- Speed: `#FA92B2`

### Typography

#### Font Families
- **Primary (Body)**: Inter - Clean, readable sans-serif
- **Heading**: Rajdhani - Bold, tech-style font for headings
- **Monospace**: Roboto Mono - For Pokédex numbers (#001, #151)

#### Font Sizes
Fluid typography scale from `xs` (0.75rem) to `6xl` (3.75rem).

#### Font Weights
- Normal: 400
- Medium: 500
- Semibold: 600
- Bold: 700
- Extrabold: 800

### Spacing System
Consistent 4px base unit:
- `1`: 0.25rem (4px)
- `2`: 0.5rem (8px)
- `4`: 1rem (16px)
- `8`: 2rem (32px)
- Up to `24`: 6rem (96px)

### Border Radius
- `sm`: 0.25rem
- `base`: 0.5rem
- `lg`: 1rem (cards)
- `xl`: 1.5rem
- `full`: 9999px (badges, pills)

### Shadows
Subtle to dramatic shadows:
- `sm`, `base`, `md`, `lg`, `xl`, `2xl`
- Custom `pokedex` shadow: Red-tinted for branding
- Custom `card-hover` shadow: Elevated state

### Transitions
- `fast`: 150ms - Immediate feedback
- `base`: 250ms - Standard transitions
- `slow`: 350ms - Complex animations
- `bounce`: 500ms - Playful effects

All with cubic-bezier easing for smooth motion.

### Breakpoints
- **Mobile**: 0-639px
- **Tablet**: 640-1023px
- **Desktop**: 1024-1279px
- **Wide**: 1280-1535px
- **Ultrawide**: 1536px+

### Files
- `tokens/design-tokens.json` - Source of truth (JSON)
- `tokens/design-tokens.css` - CSS custom properties
- `tokens/tailwind.config.js` - Tailwind configuration

---

## Components

All components are specified with:
- Visual structure (ASCII art)
- Props/attributes interface
- States (default, hover, focus, disabled, loading)
- Styling guidelines
- Responsive behavior
- Accessibility requirements
- Animations

### Core Components

#### PokéCard
Displays individual Pokémon with sprite, name, types, and stats.
- **Sizes**: Mobile (full-width), Tablet (280px), Desktop (300px)
- **Interactions**: Hover scale, click to detail, favorite toggle
- **States**: Default, hover, focus, loading skeleton, favorited

#### PokéGrid
Responsive grid container for PokéCards.
- **Layout**: 1 column (mobile), 2-3 columns (tablet), 4+ columns (desktop)
- **Features**: Infinite scroll or pagination, loading states, empty states

#### DetailView
Comprehensive Pokémon information page.
- **Layout**: Stacked (mobile), side-by-side (desktop)
- **Sections**: Sprite, stats, abilities, evolution chain, related Pokémon
- **Features**: Previous/next navigation, shiny toggle, responsive

#### SearchBar
Real-time search with autocomplete.
- **Features**: Debounced input, clear button, autocomplete dropdown
- **Accessibility**: ARIA combobox pattern, keyboard navigation

#### TypeBadge
Pill-shaped badge displaying Pokémon type.
- **Sizes**: Small (20px), medium (24px), large (32px)
- **Colors**: Type-specific with proper contrast
- **States**: Default, hover (slight scale)

#### StatBar
Horizontal bar chart for stats visualization.
- **Features**: Animated fill, color-coded by value, accessible
- **Max Value**: 255 (Pokémon stat maximum)
- **ARIA**: Progressbar role with value announcements

#### FilterPanel
Multi-select type and stat range filters.
- **Layout**: Sidebar (desktop), drawer (mobile)
- **Features**: Type checkboxes, stat sliders, clear all

#### NavBar
Primary navigation header.
- **Layout**: Horizontal (desktop), hamburger menu (mobile)
- **Features**: Logo, search, favorites count, user menu

#### LoadingSkeleton
Placeholder during content loading.
- **Variants**: Card, detail, list skeletons
- **Animation**: Pulse effect (opacity 0.5 → 1.0)

#### EmptyState
Helpful messages for empty content.
- **Variants**: No results, no favorites, error
- **Features**: Illustration, message, call-to-action button

### Documentation
Full specifications: [COMPONENT_SPECIFICATIONS.md](./components/COMPONENT_SPECIFICATIONS.md)

---

## Layouts

### Page Layouts

#### Home/List View
- Prominent search bar
- Filter sidebar (desktop) or drawer (mobile)
- Responsive grid of PokéCards
- Pagination or infinite scroll

#### Detail View
- Large sprite display (60% width desktop)
- Info panel (40% width desktop)
- Stacked on mobile
- Previous/next navigation
- Related Pokémon carousel

#### Favorites View
- Similar to home layout
- Empty state when no favorites
- Count display in header

### Grid System
Mobile-first CSS Grid with auto-fill:
```css
.pokemon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
```

### Documentation
Full specifications: [LAYOUT_SPECIFICATIONS.md](./layouts/LAYOUT_SPECIFICATIONS.md)

---

## Documentation

### Accessibility Guidelines
**WCAG 2.1 Level AA Compliant**

Key features:
- **Color Contrast**: All text meets 4.5:1 minimum (AA standard)
- **Keyboard Navigation**: Full keyboard accessibility with visible focus
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Touch Targets**: Minimum 44x44px on mobile devices
- **Reduced Motion**: Respects `prefers-reduced-motion` preference

Full guide: [ACCESSIBILITY_GUIDELINES.md](./docs/ACCESSIBILITY_GUIDELINES.md)

### Responsive Specifications
**Mobile-First Approach**

- Breakpoint system with 5 sizes
- Component-level responsive patterns
- Touch optimizations for mobile
- Performance considerations (lazy loading, responsive images)

Full guide: [RESPONSIVE_SPECIFICATIONS.md](./docs/RESPONSIVE_SPECIFICATIONS.md)

### Visual Mockups
**ASCII Art & Mermaid Diagrams**

- Home page layouts (desktop + mobile)
- Detail page layouts
- Component wireframes
- User flow diagrams
- Interaction state diagrams

Full mockups: [VISUAL_MOCKUPS.md](./docs/VISUAL_MOCKUPS.md)

### Implementation Guide
**Framework-Specific Examples**

- Next.js (React) setup and examples
- Angular setup and examples
- SvelteKit setup and examples
- State management patterns
- API integration
- Testing strategies

Full guide: [IMPLEMENTATION_GUIDE.md](./docs/IMPLEMENTATION_GUIDE.md)

---

## Design Principles

### 1. Nostalgic Yet Modern
- Gen 1 Pokédex color palette (red, blue, white)
- Classic type colors
- Modern UX patterns and interactions

### 2. Accessibility First
- WCAG 2.1 AA compliance minimum
- Keyboard navigation for all features
- Screen reader optimized
- Color-blind friendly (never rely on color alone)

### 3. Performance Focused
- Mobile-first approach
- Lazy loading images and components
- Optimized animations (respects `prefers-reduced-motion`)
- Minimal bundle size with tree-shaking

### 4. Framework Agnostic
- Design tokens work with any framework
- Component specs are framework-neutral
- CSS approach flexible (Tailwind, modules, CSS-in-JS)

### 5. Consistency
- Same look and feel across frameworks
- Reusable patterns and components
- Design token-driven (single source of truth)

### 6. Developer Experience
- Comprehensive documentation
- Code examples for all frameworks
- Testing guidelines included
- Clear naming conventions

---

## Browser Support

### Modern Browsers
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari 14+
- Chrome Android 90+

### Features Used
- CSS Custom Properties
- CSS Grid
- Flexbox
- CSS Transitions/Animations
- Intersection Observer API (lazy loading)
- LocalStorage (favorites persistence)

### Progressive Enhancement
- Works without JavaScript (basic content)
- Graceful degradation for older browsers
- Fallbacks for CSS features

---

## File Structure

```
design-system/
├── README.md (this file)
├── tokens/
│   ├── design-tokens.json        # Source of truth
│   ├── design-tokens.css         # CSS custom properties
│   └── tailwind.config.js        # Tailwind config
├── components/
│   └── COMPONENT_SPECIFICATIONS.md
├── layouts/
│   └── LAYOUT_SPECIFICATIONS.md
├── docs/
│   ├── ACCESSIBILITY_GUIDELINES.md
│   ├── RESPONSIVE_SPECIFICATIONS.md
│   ├── VISUAL_MOCKUPS.md
│   └── IMPLEMENTATION_GUIDE.md
└── assets/
    ├── fonts/                     # Font files (if self-hosted)
    └── icons/                     # SVG icons (future)
```

---

## Usage Examples

### Using Design Tokens (CSS)

```css
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-4);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-base);
}

.card:hover {
  transform: scale(1.02);
  box-shadow: var(--shadow-card-hover);
}

.type-badge[data-type="fire"] {
  background: var(--color-type-fire);
  color: var(--color-white);
}
```

### Using with Tailwind CSS

```html
<div class="bg-surface rounded-lg p-4 shadow-md hover:scale-102 transition-base">
  <img src="..." class="sprite-medium" />
  <h2 class="font-heading text-xl font-bold uppercase">Pikachu</h2>
  <div class="flex gap-2">
    <span class="type-badge bg-type-electric text-dark">Electric</span>
  </div>
</div>
```

### Using in React/Next.js

```tsx
import { PokéCard } from '@/components/PokéCard';
import { useFavorites } from '@/contexts/FavoritesContext';

function PokemonGrid({ pokemon }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  return (
    <div className="pokemon-grid">
      {pokemon.map((poke) => (
        <PokéCard
          key={poke.id}
          pokemon={poke}
          isFavorite={isFavorite(poke.id)}
          onFavoriteToggle={toggleFavorite}
          onClick={(id) => router.push(`/pokemon/${id}`)}
        />
      ))}
    </div>
  );
}
```

---

## Contributing

When contributing to this design system:

1. **Follow Design Tokens**: Always use design tokens instead of hard-coded values
2. **Test Accessibility**: Run automated and manual accessibility tests
3. **Document Changes**: Update relevant specification files
4. **Cross-Framework**: Ensure changes work across all three frameworks
5. **Responsive**: Test on mobile, tablet, and desktop
6. **Performance**: Consider performance implications

---

## License

This design system is part of the frontend-framework-perf project.

---

## Credits

### Design Inspiration
- Classic Pokédex (Generation 1)
- Pokémon type colors from official games
- Modern accessibility best practices

### Fonts
- Inter by Rasmus Andersson
- Rajdhani by Google Fonts
- Roboto Mono by Google Fonts

### Tools & Resources
- WCAG 2.1 Guidelines
- Material Design principles
- Tailwind CSS design system approach

---

## Support

For questions, issues, or suggestions:
1. Check the [Implementation Guide](./docs/IMPLEMENTATION_GUIDE.md)
2. Review [Component Specifications](./components/COMPONENT_SPECIFICATIONS.md)
3. Consult [Accessibility Guidelines](./docs/ACCESSIBILITY_GUIDELINES.md)

---

Built with accessibility, performance, and developer experience in mind.
Happy building! 🎮
