# Pokédex Layout Specifications

## Table of Contents
1. [Home/List View Layout](#homelistview-layout)
2. [Detail View Layout](#detailview-layout)
3. [Favorites View Layout](#favoritesview-layout)
4. [Responsive Grid System](#responsive-grid-system)
5. [Page Templates](#page-templates)

---

## Home/List View Layout

### Purpose
Primary landing page displaying a searchable, filterable grid of Pokémon.

### Layout Structure (Desktop)
```
┌──────────────────────────────────────────────────────────────┐
│                         NavBar (64px)                         │
├──────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │           SearchBar (prominent, centered)            │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                                │
├────────────┬───────────────────────────────────────────────┤
│            │                                                │
│  Filter    │  ┌────┐ ┌────┐ ┌────┐ ┌────┐              │
│  Panel     │  │Card│ │Card│ │Card│ │Card│              │
│            │  └────┘ └────┘ └────┘ └────┘              │
│  (300px)   │  ┌────┐ ┌────┐ ┌────┐ ┌────┐              │
│  Sticky    │  │Card│ │Card│ │Card│ │Card│              │
│            │  └────┘ └────┘ └────┘ └────┘              │
│            │  ┌────┐ ┌────┐ ┌────┐ ┌────┐              │
│            │  │Card│ │Card│ │Card│ │Card│              │
│            │  └────┘ └────┘ └────┘ └────┘              │
│            │                                                │
│            │         [Load More / Pagination]              │
│            │                                                │
└────────────┴───────────────────────────────────────────────┘
```

### Layout Structure (Mobile)
```
┌──────────────────────────┐
│   NavBar (64px)          │
├──────────────────────────┤
│  [🔍] Search    [≡]      │ <- Search + Filter buttons
├──────────────────────────┤
│                          │
│    ┌──────────────┐     │
│    │     Card     │     │
│    └──────────────┘     │
│    ┌──────────────┐     │
│    │     Card     │     │
│    └──────────────┘     │
│    ┌──────────────┐     │
│    │     Card     │     │
│    └──────────────┘     │
│                          │
│    [Load More]           │
└──────────────────────────┘
```

### Container Specifications

#### Main Container
- **Max Width**: 1440px
- **Margin**: 0 auto
- **Padding**: `var(--spacing-6)` (mobile), `var(--spacing-8)` (desktop)
- **Background**: `var(--color-background)`

#### Search Section
- **Width**: 100%
- **Max Width**: 600px
- **Margin**: `var(--spacing-8)` auto
- **Alignment**: Center

#### Content Layout
- **Display**: Grid (desktop) or Flex (mobile)
- **Grid Template Columns**: 300px 1fr (desktop)
- **Gap**: `var(--spacing-6)`

#### Filter Panel (Desktop)
- **Width**: 300px
- **Position**: Sticky
- **Top**: 80px (NavBar height + margin)
- **Height**: fit-content
- **Max Height**: calc(100vh - 96px)
- **Overflow-Y**: auto

#### Grid Container
- **Flex**: 1 (takes remaining space)
- **Min Width**: 0 (prevents overflow)

### Responsive Breakpoints

#### Mobile (< 640px)
- Single column cards
- Filter in bottom drawer
- Search in header
- Full-width layout

#### Tablet (640px - 1024px)
- 2-3 column grid
- Filter in collapsible sidebar
- Search prominent at top
- Responsive padding

#### Desktop (> 1024px)
- 4 column grid
- Filter always visible
- Search centered at top
- Max width container

### Scroll Behavior
- **Infinite Scroll**:
  - Load more when 200px from bottom
  - Show loading indicator at bottom
  - Maintain scroll position on load
- **Pagination** (Alternative):
  - Show 20 items per page
  - Pagination controls at bottom
  - Scroll to top on page change

### Empty States
- **No Results**: Center EmptyState component
- **Loading**: Show 12 skeleton cards
- **Error**: Show error message with retry

### Performance Considerations
- Lazy load images
- Virtual scrolling for 500+ items
- Debounce search (300ms)
- Cache filter selections
- Optimize re-renders

---

## Detail View Layout

### Purpose
Display comprehensive information about a single Pokémon.

### Layout Structure (Desktop)
```
┌────────────────────────────────────────────────────────────┐
│                        NavBar (64px)                        │
├────────────────────────────────────────────────────────────┤
│  ← Back to List                           ♥ Add to Favorites│
├───────────────────────────┬────────────────────────────────┤
│                           │                                │
│   ┌───────────────────┐  │  #001 BULBASAUR               │
│   │                   │  │  ┌──────┐ ┌──────┐            │
│   │                   │  │  │GRASS │ │POISON│            │
│   │   SPRITE (475px)  │  │  └──────┘ └──────┘            │
│   │                   │  │                                │
│   │                   │  │  📏 Height: 0.7m               │
│   └───────────────────┘  │  ⚖️  Weight: 6.9kg              │
│                           │                                │
│   [◀ Previous] [Next ▶]  │  ━━━━━━━━━━━━━━━━━━━          │
│                           │  BASE STATS                    │
│   [Normal] [Shiny]        │                                │
│                           │  HP:  45   ████████░░  18%     │
│         60%               │  ATK: 49   █████████░  19%     │
│                           │  DEF: 49   █████████░  19%     │
│                           │  SPA: 65   ████████████ 25%    │
│                           │  SPD: 65   ████████████ 25%    │
│                           │  SPE: 45   ████████░░  18%     │
│                           │  Total: 318                    │
│                           │                                │
│                           │  ━━━━━━━━━━━━━━━━━━━          │
│                           │  ABILITIES                     │
│                           │                                │
│                           │  • Overgrow                    │
│                           │    Primary Ability             │
│                           │                                │
│                           │  • Chlorophyll                 │
│                           │    Hidden Ability              │
│                           │                                │
│                           │  ━━━━━━━━━━━━━━━━━━━          │
│                           │  EVOLUTION CHAIN               │
│                           │                                │
│                           │  [Bulbasaur] → [Ivysaur] →    │
│                           │  → [Venusaur]                  │
└───────────────────────────┴────────────────────────────────┘
│                                                              │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━    │
│  RELATED POKÉMON                                            │
│                                                              │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐                      │
│  │    │ │    │ │    │ │    │ │    │  ◀ ▶                 │
│  └────┘ └────┘ └────┘ └────┘ └────┘                      │
└──────────────────────────────────────────────────────────────┘
```

### Layout Structure (Mobile)
```
┌────────────────────────┐
│   NavBar (64px)        │
├────────────────────────┤
│ ← Back           ♥     │
├────────────────────────┤
│  ┌────────────────┐   │
│  │                │   │
│  │  SPRITE (256px)│   │
│  │                │   │
│  └────────────────┘   │
│  [◀ Prev] [Next ▶]    │
│  [Normal] [Shiny]      │
├────────────────────────┤
│  #001 BULBASAUR        │
│  [GRASS] [POISON]      │
│                         │
│  📏 Height: 0.7m       │
│  ⚖️  Weight: 6.9kg      │
│                         │
│  BASE STATS            │
│  HP:  45  ████░░░      │
│  ATK: 49  ████░░░      │
│  DEF: 49  ████░░░      │
│  SPA: 65  ██████░      │
│  SPD: 65  ██████░      │
│  SPE: 45  ████░░░      │
│                         │
│  ABILITIES             │
│  • Overgrow            │
│  • Chlorophyll (H)     │
│                         │
│  EVOLUTION             │
│  [→] [→] [→]           │
└────────────────────────┘
```

### Container Specifications

#### Page Container
- **Max Width**: 1200px
- **Margin**: 0 auto
- **Padding**: `var(--spacing-8)`
- **Background**: `var(--color-background)`

#### Header Section
- **Display**: Flex
- **Justify**: space-between
- **Margin Bottom**: `var(--spacing-6)`
- **Back Button**: Left aligned
- **Favorite Button**: Right aligned

#### Content Grid (Desktop)
- **Display**: Grid
- **Grid Template Columns**: 1.2fr 1fr
- **Gap**: `var(--spacing-8)`
- **Align Items**: start

#### Left Column (Sprite Section)
- **Display**: Flex column
- **Align Items**: center
- **Gap**: `var(--spacing-6)`

#### Sprite Container
- **Width**: 475px
- **Height**: 475px
- **Background**: Gradient based on primary type
- **Border Radius**: `var(--radius-2xl)`
- **Padding**: `var(--spacing-8)`
- **Box Shadow**: `var(--shadow-lg)`

#### Right Column (Info Section)
- **Display**: Flex column
- **Gap**: `var(--spacing-6)`
- **Background**: `var(--color-surface)`
- **Border Radius**: `var(--radius-xl)`
- **Padding**: `var(--spacing-8)`
- **Box Shadow**: `var(--shadow-md)`

#### Related Pokémon Section
- **Width**: 100%
- **Margin Top**: `var(--spacing-12)`
- **Overflow**: Hidden

### Type-Based Gradients
Apply subtle gradients to sprite container based on primary type:

```css
/* Example gradients */
.type-grass {
  background: linear-gradient(135deg, #78C850 0%, #A8D879 100%);
}

.type-fire {
  background: linear-gradient(135deg, #F08030 0%, #F5AC78 100%);
}

.type-water {
  background: linear-gradient(135deg, #6890F0 0%, #98B8F8 100%);
}
```

### Responsive Behavior

#### Mobile (< 640px)
- Stack layout (single column)
- Sprite size: 256px
- Full-width info sections
- Compact navigation

#### Tablet (640px - 1024px)
- Stack layout maintained
- Sprite size: 320px
- Wider info sections

#### Desktop (> 1024px)
- Side-by-side layout
- Full sprite size: 475px
- Grid layout with 1.2fr/1fr ratio

### Scroll Behavior
- Smooth scroll to top on mount
- Maintain scroll position in related carousel
- Lazy load related Pokémon sprites

### Loading States
- Show full-page skeleton on initial load
- Fade in content when ready
- Progressive image loading (blur-up)

### Error Handling
- 404 for non-existent Pokémon ID
- Retry button for API failures
- Fallback sprites for missing images

---

## Favorites View Layout

### Purpose
Display user's favorited Pokémon in a dedicated view.

### Layout Structure
```
┌────────────────────────────────────────────────────────────┐
│                        NavBar (64px)                        │
├────────────────────────────────────────────────────────────┤
│                                                              │
│  MY FAVORITES (24)                          [Clear All]     │
│                                                              │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐                             │
│  │Card│ │Card│ │Card│ │Card│                             │
│  └────┘ └────┘ └────┘ └────┘                             │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐                             │
│  │Card│ │Card│ │Card│ │Card│                             │
│  └────┘ └────┘ └────┘ └────┘                             │
│                                                              │
└────────────────────────────────────────────────────────────┘
```

### Empty State
```
┌────────────────────────────────────────────────────────────┐
│                        NavBar (64px)                        │
├────────────────────────────────────────────────────────────┤
│                                                              │
│                                                              │
│                      [HEART ICON]                           │
│                                                              │
│                  No Favorites Yet                           │
│                                                              │
│      Click the heart icon on any Pokémon                   │
│            to save it to your favorites                     │
│                                                              │
│                 [Browse Pokémon]                            │
│                                                              │
└────────────────────────────────────────────────────────────┘
```

### Container Specifications

#### Page Container
- **Max Width**: 1440px
- **Margin**: 0 auto
- **Padding**: `var(--spacing-8)`

#### Header Section
- **Display**: Flex
- **Justify**: space-between
- **Align Items**: center
- **Margin Bottom**: `var(--spacing-6)`

#### Title
- **Font**: `var(--font-heading)`
- **Size**: `var(--font-size-4xl)`
- **Weight**: `var(--font-weight-bold)`
- **Color**: `var(--color-text-primary)`

#### Count Badge
- **Font**: `var(--font-mono)`
- **Size**: `var(--font-size-xl)`
- **Color**: `var(--color-text-secondary)`

#### Clear All Button
- **Background**: `var(--color-error)`
- **Color**: white
- **Padding**: `var(--spacing-2) var(--spacing-4)`
- **Border Radius**: `var(--radius-base)`
- **Show**: Only when favorites exist

#### Grid
- Same as Home/List View
- No filters needed
- Show all favorites

### Features
- Sortable by name, number, type
- Filterable by type (client-side)
- Export favorites list
- Share favorites URL

### Persistence
- Store in localStorage (or backend)
- Sync across tabs/windows
- Restore on page reload

---

## Responsive Grid System

### Grid Foundation
Based on CSS Grid with auto-fill and minmax.

### Base Grid Configuration
```css
.pokemon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--card-min-width), 1fr));
  gap: var(--grid-gap);
  padding: var(--grid-padding);
}
```

### Breakpoint Variables

#### Mobile (< 640px)
```css
:root {
  --card-min-width: 100%;
  --grid-gap: 1rem;
  --grid-padding: 1rem;
  --grid-columns: 1;
}
```

#### Tablet (640px - 1024px)
```css
@media (min-width: 640px) {
  :root {
    --card-min-width: 280px;
    --grid-gap: 1.5rem;
    --grid-padding: 1.5rem;
    --grid-columns: auto-fill;
  }
}
```

#### Desktop (> 1024px)
```css
@media (min-width: 1024px) {
  :root {
    --card-min-width: 300px;
    --grid-gap: 1.5rem;
    --grid-padding: 2rem;
    --grid-columns: auto-fill;
  }
}
```

### Grid Utilities

#### Centered Grid
```css
.grid-centered {
  justify-items: center;
}
```

#### Dense Packing
```css
.grid-dense {
  grid-auto-flow: dense;
}
```

### Grid Item Sizing
- Cards expand to fill available space
- Maintain aspect ratio
- Never smaller than min-width
- Never overflow container

---

## Page Templates

### Base Template
All pages share this structure:

```html
<div class="app-container">
  <!-- Navigation -->
  <header class="navbar">
    <NavBar />
  </header>

  <!-- Main Content -->
  <main class="page-content" role="main">
    <slot />
  </main>

  <!-- Optional Footer -->
  <footer class="page-footer">
    <!-- Footer content -->
  </footer>
</div>
```

### Template Styles
```css
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-background);
}

.navbar {
  position: sticky;
  top: 0;
  z-index: var(--z-index-sticky);
}

.page-content {
  flex: 1;
  width: 100%;
  max-width: var(--max-width, 1440px);
  margin: 0 auto;
  padding: var(--spacing-6);
}

.page-footer {
  margin-top: auto;
  padding: var(--spacing-8) var(--spacing-6);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}
```

### Page Transitions
Apply transitions between page changes:

```css
/* Page enter/exit animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideInFromRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.page-transition-enter {
  animation: fadeIn 250ms ease-out;
}

.detail-transition-enter {
  animation: slideInFromRight 350ms ease-out;
}
```

### Accessibility Considerations

#### Skip Links
```html
<a href="#main-content" class="skip-link">
  Skip to main content
</a>
```

#### Landmark Regions
- `<header role="banner">` for navbar
- `<main role="main">` for content
- `<aside role="complementary">` for filters
- `<footer role="contentinfo">` for footer

#### Focus Management
- Focus search on home page load
- Focus back button on detail page load
- Maintain focus on filter changes
- Return focus on modal close

#### Heading Hierarchy
- H1: Page title (only one per page)
- H2: Section headings
- H3: Subsection headings
- Avoid skipping levels

---

## Layout Best Practices

### Container Queries (Modern Approach)
Use container queries for component-level responsiveness:

```css
.card-container {
  container-type: inline-size;
  container-name: card;
}

@container card (min-width: 300px) {
  .card-content {
    /* Adjust layout based on card container width */
  }
}
```

### Responsive Images
```html
<img
  src="sprite-small.png"
  srcset="sprite-small.png 96w,
          sprite-medium.png 256w,
          sprite-large.png 475w"
  sizes="(max-width: 640px) 96px,
         (max-width: 1024px) 256px,
         475px"
  alt="Bulbasaur sprite"
  loading="lazy"
/>
```

### Print Styles
Optimize for printing:

```css
@media print {
  .navbar,
  .filter-panel,
  button {
    display: none;
  }

  .pokemon-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .page-content {
    max-width: 100%;
  }
}
```

---

This layout system ensures consistent, responsive, and accessible page structures across all three framework implementations.
