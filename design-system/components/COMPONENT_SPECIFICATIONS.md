# Pokédex Component Specifications

## Table of Contents
1. [PokéCard Component](#pokécard-component)
2. [PokéGrid Component](#pokégrid-component)
3. [DetailView Component](#detailview-component)
4. [SearchBar Component](#searchbar-component)
5. [TypeBadge Component](#typebadge-component)
6. [StatBar Component](#statbar-component)
7. [FilterPanel Component](#filterpanel-component)
8. [NavBar Component](#navbar-component)
9. [LoadingSkeleton Component](#loadingskeleton-component)
10. [EmptyState Component](#emptystate-component)

---

## PokéCard Component

### Purpose
Display individual Pokémon in a card format with essential information and interaction capabilities.

### Visual Structure
```
┌─────────────────────────┐
│  ┌─────────────────┐ ♥  │ <- Favorite button (top-right)
│  │                 │    │
│  │   SPRITE (96px) │    │ <- Pokémon image
│  │                 │    │
│  └─────────────────┘    │
│                          │
│      #001                │ <- Pokédex number (mono font)
│    BULBASAUR            │ <- Name (heading font, uppercase)
│                          │
│  ┌──────┐ ┌──────┐     │ <- Type badges
│  │GRASS │ │POISON│     │
│  └──────┘ └──────┘     │
│                          │
│  HP:  ████████░░  45    │ <- Quick stats preview
│  ATK: ██████████  49    │
│  DEF: ██████████  49    │
└─────────────────────────┘
```

### Props/Attributes
```typescript
interface PokéCardProps {
  pokemon: {
    id: number;
    name: string;
    sprite_url: string;
    types: string[];
    stats: {
      hp: number;
      attack: number;
      defense: number;
    };
  };
  isFavorite: boolean;
  onFavoriteToggle: (id: number) => void;
  onClick: (id: number) => void;
}
```

### States
- **Default**: White background, subtle shadow
- **Hover**: Scale 1.02x, elevated shadow (card-hover)
- **Active/Pressed**: Scale 0.98x
- **Loading**: Show skeleton with pulse animation
- **Favorite**: Heart icon filled with primary-red color

### Styling
- **Background**: `var(--color-surface)`
- **Border Radius**: `var(--radius-lg)` (1rem)
- **Padding**: `var(--spacing-4)` (1rem)
- **Shadow**: `var(--shadow-md)` (default), `var(--shadow-card-hover)` (hover)
- **Transition**: `var(--transition-base)` (250ms)
- **Width**:
  - Mobile: 100% (single column)
  - Tablet: 280px
  - Desktop: 300px
- **Cursor**: pointer

### Typography
- **Pokédex Number**:
  - Font: `var(--font-mono)`
  - Size: `var(--font-size-sm)`
  - Color: `var(--color-text-secondary)`
  - Weight: `var(--font-weight-medium)`
- **Name**:
  - Font: `var(--font-heading)`
  - Size: `var(--font-size-xl)`
  - Color: `var(--color-text-primary)`
  - Weight: `var(--font-weight-bold)`
  - Transform: uppercase
  - Letter-spacing: `var(--letter-spacing-wide)`

### Responsive Behavior
- **Mobile (< 640px)**: Full width cards, stack vertically
- **Tablet (640-1024px)**: Fixed width, 2-3 columns
- **Desktop (> 1024px)**: Fixed width, 4+ columns

### Accessibility
- **Role**: article
- **aria-label**: "Pokémon card: {name}"
- **Keyboard**: Focusable, Enter/Space to activate
- **Focus State**: 2px outline with `var(--color-primary)`
- **Alt Text**: "{name} sprite" for images
- **Screen Reader**: Announce type and stats on focus

### Animations
- **Hover**: Transform scale(1.02) + shadow change
- **Favorite**: Heart bounces using `var(--transition-bounce)`
- **Enter**: Fade in + slide up (50ms stagger for grid)

---

## PokéGrid Component

### Purpose
Container for displaying multiple PokéCards in a responsive grid layout.

### Visual Structure
```
┌──────────────────────────────────────────────┐
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐               │
│  │Card│ │Card│ │Card│ │Card│               │
│  └────┘ └────┘ └────┘ └────┘               │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐               │
│  │Card│ │Card│ │Card│ │Card│               │
│  └────┘ └────┘ └────┘ └────┘               │
│                                              │
│  [Load More] or [Infinite Scroll]           │
└──────────────────────────────────────────────┘
```

### Props/Attributes
```typescript
interface PokéGridProps {
  pokemon: Pokemon[];
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  gridType: 'pagination' | 'infinite-scroll';
}
```

### Layout
- **Display**: CSS Grid
- **Gap**: `var(--spacing-6)` (1.5rem)
- **Columns**:
  - Mobile: 1 column (`grid-template-columns: 1fr`)
  - Tablet: 2-3 columns (`repeat(auto-fill, minmax(280px, 1fr))`)
  - Desktop: 4 columns (`repeat(auto-fill, minmax(300px, 1fr))`)
- **Padding**: `var(--spacing-6)`

### States
- **Loading**: Show 8 skeleton cards
- **Empty**: Display EmptyState component
- **Error**: Display error message with retry button

### Accessibility
- **Role**: list (grid is a list of items)
- **aria-label**: "Pokémon grid"
- **aria-busy**: true when loading

### Performance
- **Lazy Loading**: Images load as they enter viewport
- **Virtual Scrolling**: Consider for 1000+ items
- **Skeleton Count**: Show 8-12 skeletons during load

---

## DetailView Component

### Purpose
Display comprehensive information about a single Pokémon.

### Visual Structure
```
┌────────────────────────────────────────────────────┐
│  ← Back                              ♥ Favorite    │
├────────────────────────────────────────────────────┤
│                          │                          │
│    ┌──────────────┐    │   #001 BULBASAUR         │
│    │              │    │   ┌──────┐ ┌──────┐     │
│    │   SPRITE     │    │   │GRASS │ │POISON│     │
│    │   (475px)    │    │   └──────┘ └──────┘     │
│    │              │    │                          │
│    └──────────────┘    │   Height: 0.7m           │
│                          │   Weight: 6.9kg          │
│    Previous | Next      │                          │
│                          │   STATS                  │
│         60%              │   HP:  45  ████░░░░░░   │
│                          │   ATK: 49  ████░░░░░░   │
│                          │   DEF: 49  ████░░░░░░   │
│                          │   SPA: 65  ██████░░░░   │
│                          │   SPD: 65  ██████░░░░   │
│                          │   SPE: 45  ████░░░░░░   │
│                          │                          │
│                          │   ABILITIES              │
│                          │   • Overgrow (Primary)   │
│                          │   • Chlorophyll (Hidden) │
│                          │                          │
│                          │   EVOLUTION CHAIN        │
│                          │   [→] [→] [→]           │
└────────────────────────────────────────────────────┘
```

### Props/Attributes
```typescript
interface DetailViewProps {
  pokemon: {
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
    abilities: Array<{
      name: string;
      is_hidden: boolean;
    }>;
    evolution_chain?: number[];
  };
  isFavorite: boolean;
  onFavoriteToggle: (id: number) => void;
  onBack: () => void;
  onNavigate: (id: number) => void;
}
```

### Layout
- **Container**: Max-width 1200px, centered
- **Split Layout** (Desktop):
  - Left: 60% width (Sprite + navigation)
  - Right: 40% width (Info + stats)
- **Stack Layout** (Mobile): All content stacks vertically

### Sections

#### 1. Header
- Back button (top-left)
- Favorite toggle (top-right)
- Pokédex number + Name
- Type badges

#### 2. Sprite Display
- Large sprite (475px x 475px)
- Toggle between normal/shiny (if available)
- Previous/Next navigation buttons
- Background gradient based on primary type

#### 3. Basic Info
- Height and Weight with icons
- Description text (if available)

#### 4. Stats Visualization
- Horizontal bar charts for each stat
- Stat name (abbreviated)
- Numeric value
- Bar filled based on value/255 (max stat)
- Color-coded: < 50 (red), 50-100 (yellow), > 100 (green)

#### 5. Abilities
- List format with bullet points
- Hidden abilities marked clearly
- Tooltip with ability description on hover

#### 6. Evolution Chain
- Visual representation with arrows
- Clickable sprites to navigate

### Styling
- **Background**: `var(--color-background)`
- **Content Background**: `var(--color-surface)`
- **Border Radius**: `var(--radius-xl)`
- **Padding**: `var(--spacing-8)`
- **Shadow**: `var(--shadow-lg)`

### Animations
- **Enter**: Fade in + slide from right
- **Sprite Change**: Crossfade between normal/shiny
- **Stats Bars**: Animate width on mount (stagger 50ms)
- **Navigation**: Slide left/right with previous/next

### Accessibility
- **Role**: main
- **aria-label**: "Pokémon details: {name}"
- **Keyboard Navigation**:
  - Arrow keys for previous/next
  - Tab through interactive elements
  - Escape to go back
- **Focus Management**: Focus back button on mount
- **Screen Reader**: Announce stats clearly with values

---

## SearchBar Component

### Purpose
Allow users to search for Pokémon by name or number.

### Visual Structure
```
┌──────────────────────────────────────────────┐
│  🔍  Search Pokémon...              [×]      │
└──────────────────────────────────────────────┘
     ↓ (if autocomplete enabled)
┌──────────────────────────────────────────────┐
│  #001 Bulbasaur              [GRASS][POISON] │
│  #002 Ivysaur                [GRASS][POISON] │
│  #003 Venusaur               [GRASS][POISON] │
└──────────────────────────────────────────────┘
```

### Props/Attributes
```typescript
interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  placeholder?: string;
  autocomplete?: boolean;
  suggestions?: Pokemon[];
  debounceMs?: number; // default 300
}
```

### Features
- **Debounced Input**: Wait 300ms after typing stops
- **Clear Button**: Show when input has value
- **Autocomplete Dropdown**: Show top 5 matches
- **Keyboard Navigation**: Arrow keys to navigate suggestions

### Styling
- **Height**: 48px
- **Border**: 2px solid `var(--color-border)`
- **Border Radius**: `var(--radius-full)`
- **Padding**: `var(--spacing-4) var(--spacing-6)`
- **Font Size**: `var(--font-size-base)`
- **Background**: `var(--color-surface)`
- **Focus**: Border color changes to `var(--color-primary)`

### States
- **Default**: Gray border
- **Focus**: Primary red border, elevated shadow
- **Error**: Red border (no results)
- **Loading**: Show spinner icon

### Accessibility
- **Role**: search
- **aria-label**: "Search Pokémon"
- **aria-expanded**: true when suggestions shown
- **aria-activedescendant**: Current highlighted suggestion
- **Keyboard**:
  - Enter to search
  - Escape to close suggestions
  - Arrow keys to navigate

---

## TypeBadge Component

### Purpose
Display Pokémon type as a styled badge with appropriate color.

### Visual Structure
```
┌──────────┐
│  GRASS   │  <- Type name, uppercase
└──────────┘
```

### Props/Attributes
```typescript
interface TypeBadgeProps {
  type: string; // One of 18 Pokémon types
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
}
```

### Styling
- **Background**: Type-specific color from design tokens
- **Text Color**: Contrast color (white or dark)
- **Border Radius**: `var(--radius-full)`
- **Font**: `var(--font-heading)`
- **Font Weight**: `var(--font-weight-semibold)`
- **Text Transform**: uppercase
- **Letter Spacing**: `var(--letter-spacing-wide)`

### Sizes
- **Small**:
  - Height: 20px
  - Padding: 0 8px
  - Font Size: 10px
- **Medium** (default):
  - Height: 24px
  - Padding: 0 12px
  - Font Size: 12px
- **Large**:
  - Height: 32px
  - Padding: 0 16px
  - Font Size: 14px

### Type Colors
Use colors from `design-tokens.json` under `colors.pokemon-types`.

### Accessibility
- **Role**: badge
- **aria-label**: "Type: {type}"
- **Color Contrast**: All type colors meet WCAG AA standards

### Animations
- **Hover**: Slight scale (1.05x) + brightness increase

---

## StatBar Component

### Purpose
Visualize Pokémon stats as horizontal bar charts.

### Visual Structure
```
HP:  45   ████████░░░░░░░░░░  (45/255 = 18%)
ATK: 120  ████████████████░░  (120/255 = 47%)
```

### Props/Attributes
```typescript
interface StatBarProps {
  label: string; // HP, ATK, DEF, etc.
  value: number; // 0-255
  maxValue?: number; // default 255
  color?: string; // Override default color
  showPercentage?: boolean;
  animated?: boolean;
}
```

### Styling
- **Container**: Flex row with gap
- **Label**:
  - Width: 40px
  - Font: `var(--font-mono)`
  - Font Weight: `var(--font-weight-bold)`
  - Text Align: right
- **Value Display**:
  - Width: 40px
  - Font: `var(--font-mono)`
- **Bar Container**:
  - Height: 20px
  - Background: `var(--color-border)`
  - Border Radius: `var(--radius-full)`
  - Overflow: hidden
- **Bar Fill**:
  - Height: 100%
  - Width: Calculated based on value/maxValue
  - Background: Stat-specific color
  - Transition: `var(--transition-slow)`

### Color Logic
```javascript
function getStatColor(value) {
  if (value < 50) return 'var(--color-stat-low)'; // Red
  if (value < 100) return 'var(--color-stat-medium)'; // Yellow
  return 'var(--color-stat-high)'; // Green
}
```

Or use stat-specific colors:
- HP: `var(--color-stat-hp)`
- ATK: `var(--color-stat-attack)`
- DEF: `var(--color-stat-defense)`
- etc.

### Animations
- **Enter**: Bar width animates from 0 to target value
- **Duration**: `var(--transition-slow)`
- **Easing**: ease-out

### Accessibility
- **Role**: progressbar
- **aria-valuenow**: Current value
- **aria-valuemin**: 0
- **aria-valuemax**: maxValue (default 255)
- **aria-label**: "{label}: {value} out of {maxValue}"

---

## FilterPanel Component

### Purpose
Allow users to filter Pokémon by type and stats.

### Visual Structure
```
┌─────────────────────────┐
│  FILTERS                │
│                          │
│  Types:                  │
│  ☑ Grass   ☐ Fire      │
│  ☐ Water   ☑ Poison    │
│  ☐ Electric ...         │
│                          │
│  Stats Range:            │
│  HP:  [====|=====] 50-150│
│  ATK: [=====|====] 0-255 │
│                          │
│  [Clear All]             │
└─────────────────────────┘
```

### Props/Attributes
```typescript
interface FilterPanelProps {
  selectedTypes: string[];
  onTypeToggle: (type: string) => void;
  statRanges: {
    [key: string]: { min: number; max: number };
  };
  onStatRangeChange: (stat: string, min: number, max: number) => void;
  onClearAll: () => void;
}
```

### Sections

#### 1. Type Filter
- Multi-select checkboxes
- Each checkbox styled as type badge
- Show all 18 types in 2-3 column grid

#### 2. Stat Range Sliders
- Dual-handle range sliders for each stat
- Min and max values displayed
- Default range: 0-255

#### 3. Clear Filters Button
- Reset all filters to default
- Disabled when no filters active

### Layout
- **Desktop**: Sidebar (300px width, sticky position)
- **Mobile**: Bottom drawer or modal
- **Tablet**: Collapsible sidebar

### Styling
- **Background**: `var(--color-surface)`
- **Border**: 1px solid `var(--color-border)`
- **Border Radius**: `var(--radius-lg)`
- **Padding**: `var(--spacing-6)`
- **Shadow**: `var(--shadow-md)`

### Mobile Behavior
- Hamburger button in navbar to open
- Slides in from left or bottom
- Overlay backdrop with dismiss on click
- Apply button at bottom

### Accessibility
- **Role**: form
- **aria-label**: "Filter Pokémon"
- **Keyboard**: All inputs fully keyboard accessible
- **Screen Reader**: Announce filter changes

---

## NavBar Component

### Purpose
Primary navigation for the application.

### Visual Structure
```
┌────────────────────────────────────────────────────┐
│  [LOGO] Pokédex    [Search...]    [☆] [👤] [☰]    │
└────────────────────────────────────────────────────┘
```

### Props/Attributes
```typescript
interface NavBarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  favoriteCount: number;
  userAvatar?: string;
}
```

### Sections

#### 1. Left: Logo + Title
- Pokédex logo (64x64px)
- App title "Pokédex"
- Clickable to return home

#### 2. Center: Search Bar
- Inline search (desktop only)
- Links to dedicated search page on mobile

#### 3. Right: Actions
- Favorites icon with badge count
- User menu (avatar or icon)
- Mobile hamburger menu

### Styling
- **Height**: 64px
- **Background**: `var(--color-surface)`
- **Border Bottom**: 1px solid `var(--color-border)`
- **Shadow**: `var(--shadow-sm)`
- **Position**: Sticky top
- **Z-index**: `var(--z-index-sticky)`
- **Padding**: `var(--spacing-4) var(--spacing-6)`

### Responsive Behavior
- **Desktop**: Full navigation visible
- **Mobile**:
  - Hide search bar (show icon instead)
  - Hide text labels
  - Show hamburger menu

### Accessibility
- **Role**: navigation
- **aria-label**: "Main navigation"
- **Skip Link**: "Skip to main content" at top
- **Keyboard**: Tab navigation, Enter/Space to activate
- **Focus Visible**: Clear focus indicators

---

## LoadingSkeleton Component

### Purpose
Provide visual feedback during content loading.

### Visual Structure (for PokéCard)
```
┌─────────────────────────┐
│  ┌─────────────────┐    │
│  │   ░░░░░░░       │    │ <- Pulsing gray rectangles
│  │   ░░░░░░░       │    │
│  │   ░░░░░░░       │    │
│  └─────────────────┘    │
│  ░░░░░░                 │
│  ░░░░░░░░░░             │
│  ░░░░░ ░░░░░            │
└─────────────────────────┘
```

### Props/Attributes
```typescript
interface LoadingSkeletonProps {
  variant: 'card' | 'detail' | 'list';
  count?: number; // Number of skeleton items
}
```

### Variants

#### 1. Card Skeleton
- Matches PokéCard dimensions
- Rectangular shapes for sprite, text, badges

#### 2. Detail Skeleton
- Large rectangle for sprite
- Multiple text lines
- Bar shapes for stats

#### 3. List Skeleton
- Horizontal rectangles for list items

### Styling
- **Background**: `var(--color-border)`
- **Animation**: Pulse (opacity 0.5 to 1)
- **Duration**: 1.5s infinite
- **Easing**: ease-in-out
- **Border Radius**: Match component being loaded

### Animation
```css
@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}
```

### Accessibility
- **aria-label**: "Loading content"
- **aria-busy**: true
- **role**: status

---

## EmptyState Component

### Purpose
Display helpful message when no content is available.

### Visual Structure
```
┌────────────────────────────────┐
│                                 │
│         [ILLUSTRATION]          │
│                                 │
│      No Pokémon Found           │
│  Try adjusting your filters     │
│                                 │
│      [Clear Filters]            │
└────────────────────────────────┘
```

### Props/Attributes
```typescript
interface EmptyStateProps {
  variant: 'no-results' | 'no-favorites' | 'error';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  illustration?: string;
}
```

### Variants

#### 1. No Search Results
- Title: "No Pokémon Found"
- Description: "Try adjusting your search or filters"
- Action: "Clear Filters"
- Illustration: Empty Pokéball

#### 2. No Favorites
- Title: "No Favorites Yet"
- Description: "Click the heart icon on any Pokémon to save it here"
- Illustration: Heart icon

#### 3. Error State
- Title: "Something Went Wrong"
- Description: Error message
- Action: "Try Again"
- Illustration: Warning icon

### Styling
- **Text Align**: Center
- **Padding**: `var(--spacing-16)`
- **Max Width**: 400px
- **Margin**: 0 auto

### Accessibility
- **Role**: status
- **aria-live**: polite
- **Focus**: Action button focused if present

---

## Cross-Component Patterns

### Favorite Toggle
- **Icon**: Heart outline (unfavorited), filled heart (favorited)
- **Color**: `var(--color-primary)` when favorited
- **Animation**: Bounce effect on toggle
- **Size**: 24x24px
- **Touch Target**: 44x44px minimum

### Loading States
- Show skeleton immediately
- Fade to content when loaded
- Minimum display time: 300ms (avoid flashing)

### Error States
- Display error message clearly
- Provide retry action
- Log error for debugging
- Fallback sprite/data if available

### Transitions
- Page transitions: Fade + slide
- Component mounts: Fade in
- Component updates: Subtle fade
- Hover effects: Immediate (no delay)

---

## Implementation Guidelines

### Component Structure (Framework Agnostic)
1. Define prop interface/type
2. Implement render logic
3. Add event handlers
4. Apply styles (CSS modules or styled components)
5. Add accessibility attributes
6. Test keyboard navigation
7. Test screen reader compatibility

### File Organization
```
components/
├── PokéCard/
│   ├── PokéCard.tsx (or .vue, .svelte)
│   ├── PokéCard.module.css
│   ├── PokéCard.test.tsx
│   └── index.ts
├── PokéGrid/
│   ├── ...
└── ...
```

### CSS Approach
Choose one per framework:
- **Tailwind CSS**: Use utility classes with custom config
- **CSS Modules**: Scoped styles with design token imports
- **Styled Components**: CSS-in-JS with theme provider

### State Management
- **Local State**: Component-specific (favorite toggle, hover)
- **Global State**: App-wide (favorites list, filters)
- **API State**: Loading, error, data (use framework tools)

### Performance
- Lazy load images with `loading="lazy"`
- Memoize components (React.memo, Vue computed)
- Virtual scrolling for large lists (1000+ items)
- Debounce search input
- Cache API responses

---

## Testing Requirements

### Unit Tests
- Component renders correctly
- Props passed correctly
- Events fired correctly
- Accessibility attributes present

### Integration Tests
- Component interactions work
- State updates propagate
- API calls made correctly

### Visual Regression Tests
- Screenshot comparisons
- Cross-browser consistency
- Responsive layouts

### Accessibility Tests
- Automated tools (axe, Lighthouse)
- Keyboard navigation manual test
- Screen reader manual test
- Color contrast verification

---

This specification ensures consistent implementation across Next.js, Angular, and SvelteKit frameworks while maintaining the Pokédex aesthetic and accessibility standards.
