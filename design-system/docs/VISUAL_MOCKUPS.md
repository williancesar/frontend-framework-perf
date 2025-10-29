# Pokédex Visual Design Mockups

## Table of Contents
1. [Home Page Layout](#home-page-layout)
2. [Detail Page Layout](#detail-page-layout)
3. [Component Wireframes](#component-wireframes)
4. [User Flows](#user-flows)
5. [Interaction States](#interaction-states)

---

## Home Page Layout

### Desktop View (1440px)
```
╔════════════════════════════════════════════════════════════════════════════╗
║ ┌────┐ POKÉDEX          [     Search Pokémon...     🔍]    ⭐(12)  👤  ║
║ └────┘                                                                     ║
╠════════════════════════════════════════════════════════════════════════════╣
║                                                                             ║
║                  ┌─────────────────────────────────────┐                  ║
║                  │  🔍  Search Pokémon by name or #... │                  ║
║                  └─────────────────────────────────────┘                  ║
║                                                                             ║
╠═══════════════════╦════════════════════════════════════════════════════════╣
║ FILTERS          ║                                                         ║
║ ─────────────    ║  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐         ║
║                  ║  │ ┌────┐ │ │ ┌────┐ │ │ ┌────┐ │ │ ┌────┐ │         ║
║ Types:           ║  │ │ 🌿 │ │ │ │ 🔥 │ │ │ │ 💧 │ │ │ │ ⚡ │ │         ║
║ ☑ Grass          ║  │ └────┘ │ │ └────┘ │ │ └────┘ │ │ └────┘ │         ║
║ ☑ Fire           ║  │ #001   │ │ #004   │ │ #007   │ │ #025   │         ║
║ ☐ Water          ║  │BULBASAUR│ │CHARMANDER│SQUIRTLE│ │PIKACHU│         ║
║ ☐ Electric       ║  │🟢🟣    │ │🔴     │ │💙     │ │⚡     │         ║
║ ☐ Psychic        ║  │HP  ████ │ │HP ████ │ │HP ████ │ │HP ████ │         ║
║ ☐ Dragon         ║  │ATK ████ │ │ATK████ │ │ATK████ │ │ATK████ │         ║
║ ☐ Dark           ║  │DEF ████ │ │DEF████ │ │DEF████ │ │DEF████ │    ♥   ║
║                  ║  └────────┘ └────────┘ └────────┘ └────────┘         ║
║ Stats Range:     ║                                                         ║
║ HP: [====|====]  ║  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐         ║
║     0 ──── 255   ║  │ ┌────┐ │ │ ┌────┐ │ │ ┌────┐ │ │ ┌────┐ │         ║
║                  ║  │ │ 🦎 │ │ │ │ 🐉 │ │ │ │ 👁️ │ │ │ │ 🌟 │ │         ║
║ ATK: [====|====] ║  │ └────┘ │ │ └────┘ │ │ └────┘ │ │ └────┘ │         ║
║      0 ──── 255  ║  │ #150   │ │ #151   │ │ #094   │ │ #006   │         ║
║                  ║  │ MEWTWO │ │  MEW   │ │ GENGAR │ │CHARIZARD│         ║
║                  ║  │🔮     │ │🔮     │ │👻🟣   │ │🔥🐉   │         ║
║ [Clear Filters]  ║  │HP  ████ │ │HP ████ │ │HP ████ │ │HP ████ │         ║
║                  ║  │ATK ████ │ │ATK████ │ │ATK████ │ │ATK████ │         ║
║                  ║  │DEF ████ │ │DEF████ │ │DEF████ │ │DEF████ │    ♥   ║
║                  ║  └────────┘ └────────┘ └────────┘ └────────┘         ║
║                  ║                                                         ║
║                  ║  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐         ║
║                  ║  │  ...   │ │  ...   │ │  ...   │ │  ...   │         ║
║                  ║  └────────┘ └────────┘ └────────┘ └────────┘         ║
║                  ║                                                         ║
║                  ║              [ ← ]  1  2  3  4  [ → ]                  ║
║                  ║              or [Load More Pokémon]                    ║
╚═══════════════════╩════════════════════════════════════════════════════════╝
```

### Mobile View (375px)
```
┌─────────────────────────────────┐
│ ┌──┐ Pokédex    🔍  ⭐(12)  ≡  │
│ └──┘                            │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │  🔍  Search...          [×] │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│  [🔽 Filters (2 active)]        │
├─────────────────────────────────┤
│                                  │
│     ┌───────────────────┐       │
│     │   ┌───────────┐   │       │
│     │   │    🌿     │   │       │
│     │   └───────────┘   │       │
│     │                   │       │
│     │      #001         │       │
│     │    BULBASAUR      │       │
│     │                   │       │
│     │   🟢GRASS  🟣POISON│      │
│     │                   │       │
│     │ HP:  45  ████░░░  │       │
│     │ ATK: 49  ████░░░  │  ♥   │
│     │ DEF: 49  ████░░░  │       │
│     └───────────────────┘       │
│                                  │
│     ┌───────────────────┐       │
│     │   ┌───────────┐   │       │
│     │   │    🔥     │   │       │
│     │   └───────────┘   │       │
│     │                   │       │
│     │      #004         │       │
│     │   CHARMANDER      │       │
│     │                   │       │
│     │    🔴 FIRE        │       │
│     │                   │       │
│     │ HP:  39  ███░░░░  │       │
│     │ ATK: 52  █████░░  │  ♥   │
│     │ DEF: 43  ████░░░  │       │
│     └───────────────────┘       │
│                                  │
│     ┌───────────────────┐       │
│     │   ┌───────────┐   │       │
│     │   │    💧     │   │       │
│     │   └───────────┘   │       │
│     │                   │       │
│     │      #007         │       │
│     │    SQUIRTLE       │       │
│     │                   │       │
│     │    💙 WATER       │       │
│     │                   │       │
│     │ HP:  44  ████░░░  │       │
│     │ ATK: 48  ████░░░  │  ♥   │
│     │ DEF: 65  ██████░  │       │
│     └───────────────────┘       │
│                                  │
│      [ Load More Pokémon ]      │
│                                  │
└─────────────────────────────────┘
```

---

## Detail Page Layout

### Desktop View
```
╔═══════════════════════════════════════════════════════════════════════════╗
║ ← Back to List                                      ♥ Add to Favorites    ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                            ║
║  ┌──────────────────────────┐   ┌────────────────────────────────────┐  ║
║  │                          │   │  #001                              │  ║
║  │                          │   │  BULBASAUR                         │  ║
║  │        ┌──────┐          │   │  ┌────────┐  ┌────────┐           │  ║
║  │        │      │          │   │  │  GRASS │  │ POISON │           │  ║
║  │        │  🌿  │          │   │  └────────┘  └────────┘           │  ║
║  │        │      │          │   │                                    │  ║
║  │        │      │          │   │  📏 Height: 0.7m                   │  ║
║  │        └──────┘          │   │  ⚖️  Weight: 6.9kg                 │  ║
║  │      (475 x 475)         │   │                                    │  ║
║  │                          │   │  ════════════════════════════════  │  ║
║  │   Gradient Background    │   │  BASE STATS                        │  ║
║  │   Based on Primary Type  │   │                                    │  ║
║  │                          │   │  HP:  45   ████████░░░░░░  18%    │  ║
║  │                          │   │  ATK: 49   █████████░░░░░  19%    │  ║
║  │                          │   │  DEF: 49   █████████░░░░░  19%    │  ║
║  └──────────────────────────┘   │  SPA: 65   ████████████░░  25%    │  ║
║                                  │  SPD: 65   ████████████░░  25%    │  ║
║  ┌──────────────────────────┐   │  SPE: 45   ████████░░░░░░  18%    │  ║
║  │  [◀ #150]      [#002 ▶]  │   │  Total: 318                        │  ║
║  └──────────────────────────┘   │                                    │  ║
║                                  │  ════════════════════════════════  │  ║
║  ┌──────────────────────────┐   │  ABILITIES                         │  ║
║  │  [Normal]  [✓ Shiny]     │   │                                    │  ║
║  └──────────────────────────┘   │  • Overgrow                        │  ║
║                                  │    Primary ability - increases    │  ║
║         60%                      │    Grass-type move power when HP  │  ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━     │    is low                          │  ║
║                                  │                                    │  ║
║                                  │  • Chlorophyll                     │  ║
║                                  │    Hidden ability - doubles speed │  ║
║                                  │    in sunny weather               │  ║
║                                  │                                    │  ║
║                                  │  ════════════════════════════════  │  ║
║                                  │  EVOLUTION CHAIN                   │  ║
║                                  │                                    │  ║
║                                  │  ┌────┐  Lv16  ┌────┐  Lv32 ┌────┐│  ║
║                                  │  │ 🌿 │  ───→  │ 🌿 │  ───→ │ 🌿 ││  ║
║                                  │  └────┘        └────┘        └────┘│  ║
║                                  │  Bulba-        Ivysaur      Venu- │  ║
║                                  │  saur                       saur  │  ║
║                                  └────────────────────────────────────┘  ║
║                                                                            ║
║  ═══════════════════════════════════════════════════════════════════════  ║
║  RELATED POKÉMON                                                          ║
║                                                                            ║
║  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐                           ║
║  │ 🌿  │  │ 🌿  │  │ 🌿  │  │ 🌿  │  │ 🌿  │  ◀ Grass Types  ▶         ║
║  │#002 │  │#003 │  │#043 │  │#069 │  │#114 │                           ║
║  └─────┘  └─────┘  └─────┘  └─────┘  └─────┘                           ║
║                                                                            ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### Mobile View
```
┌──────────────────────────────────┐
│ ← Back                      ♥   │
├──────────────────────────────────┤
│                                   │
│   ┌───────────────────────────┐  │
│   │                           │  │
│   │       ┌─────────┐         │  │
│   │       │         │         │  │
│   │       │   🌿    │         │  │
│   │       │         │         │  │
│   │       └─────────┘         │  │
│   │      (256x256px)          │  │
│   │                           │  │
│   │  Gradient Background      │  │
│   └───────────────────────────┘  │
│                                   │
│   [◀ Mewtwo]     [Ivysaur ▶]    │
│                                   │
│   [Normal]  [✓ Shiny]            │
│                                   │
├──────────────────────────────────┤
│  #001                            │
│  BULBASAUR                       │
│                                   │
│  ┌────────┐  ┌────────┐         │
│  │ GRASS  │  │ POISON │         │
│  └────────┘  └────────┘         │
│                                   │
│  📏 Height: 0.7m                 │
│  ⚖️  Weight: 6.9kg               │
│                                   │
│  ──────────────────────────────  │
│  BASE STATS                      │
│                                   │
│  HP:  45   ████████░░  18%       │
│  ATK: 49   █████████░  19%       │
│  DEF: 49   █████████░  19%       │
│  SPA: 65   ████████████ 25%      │
│  SPD: 65   ████████████ 25%      │
│  SPE: 45   ████████░░  18%       │
│  Total: 318                      │
│                                   │
│  ──────────────────────────────  │
│  ABILITIES                       │
│                                   │
│  • Overgrow (Primary)            │
│    Increases Grass-type move     │
│    power when HP is low          │
│                                   │
│  • Chlorophyll (Hidden)          │
│    Doubles speed in sun          │
│                                   │
│  ──────────────────────────────  │
│  EVOLUTION                       │
│                                   │
│  ┌────┐ Lv16 ┌────┐ Lv32 ┌────┐ │
│  │ 🌿 │ ───→ │ 🌿 │ ───→ │ 🌿 │ │
│  └────┘      └────┘      └────┘ │
│  #001        #002        #003   │
│                                   │
└──────────────────────────────────┘
```

---

## Component Wireframes

### PokéCard Component
```
┌────────────────────────────┐
│  ┌────────────────────┐ ♥  │  ← Favorite button (top-right)
│  │                    │    │
│  │                    │    │
│  │   Pokémon Sprite   │    │  ← Image (96px mobile, 160px desktop)
│  │                    │    │
│  │                    │    │
│  └────────────────────┘    │
│                             │
│         #001                │  ← Pokédex number (monospace)
│      BULBASAUR             │  ← Name (heading font, uppercase)
│                             │
│   ┌────────┐ ┌─────────┐  │
│   │ GRASS  │ │ POISON  │  │  ← Type badges
│   └────────┘ └─────────┘  │
│                             │
│   HP:  45  ████████░░  18% │  ← Stats with bars
│   ATK: 49  █████████░  19% │
│   DEF: 49  █████████░  19% │
│                             │
└────────────────────────────┘

States:
─────────────────────────────────
Default:  White bg, subtle shadow
Hover:    Scale 1.02x, elevated shadow
Active:   Scale 0.98x
Loading:  Skeleton with pulse
```

### SearchBar Component
```
Normal State:
┌──────────────────────────────────────────┐
│  🔍  Search Pokémon by name or #...  [×] │
└──────────────────────────────────────────┘

Focus State (with autocomplete):
┌──────────────────────────────────────────┐
│  🔍  bul                              [×] │  ← Active cursor
└──────────────────────────────────────────┘
       ↓
┌──────────────────────────────────────────┐
│  #001  Bulbasaur      🟢 GRASS  🟣 POISON │  ← Highlighted suggestion
│  #002  Ivysaur        🟢 GRASS  🟣 POISON │
│  #003  Venusaur       🟢 GRASS  🟣 POISON │
└──────────────────────────────────────────┘

States:
────────────────────────────
Default: Gray border
Focus:   Primary red border, elevated shadow
Error:   Red border (no results)
Loading: Show spinner icon
```

### TypeBadge Component
```
Small (20px height):
┌────────┐
│  FIRE  │
└────────┘

Medium (24px height) - Default:
┌──────────┐
│   FIRE   │
└──────────┘

Large (32px height):
┌────────────┐
│    FIRE    │
└────────────┘

With Icon:
┌────────────┐
│  🔥 FIRE   │
└────────────┘

Color Examples:
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│  GRASS   │  │   FIRE   │  │  WATER   │  │ ELECTRIC │
└──────────┘  └──────────┘  └──────────┘  └──────────┘
  #78C850       #F08030       #6890F0       #F8D030
```

### StatBar Component
```
HP:  45   ████████░░░░░░░░░░  (45/255 = 18%)
          ↑                ↑
          Filled portion   Empty portion
          (Primary color)  (Gray)

Color-coded by value:
HP:  30   ███░░░░░░░░░░░░░░  (Red - Low)
ATK: 75   ██████░░░░░░░░░░░  (Yellow - Medium)
DEF: 150  ████████████░░░░░  (Green - High)

Or stat-specific colors:
HP:  45   ████████░░░░░░░░  (#FF5959)
ATK: 49   █████████░░░░░░░  (#F5AC78)
DEF: 49   █████████░░░░░░░  (#FAE078)
SPA: 65   ████████████░░░░  (#9DB7F5)
SPD: 65   ████████████░░░░  (#A7DB8D)
SPE: 45   ████████░░░░░░░░  (#FA92B2)
```

### FilterPanel Component
```
Desktop (Sidebar):
┌─────────────────────┐
│  FILTERS            │
│  ─────────────      │
│                     │
│  Types:             │
│  ☑ Grass   ☑ Fire  │
│  ☐ Water   ☐ Elec. │
│  ☐ Psychic ☐ Dragon│
│  ☐ Dark    ☐ Steel │
│  + Show 10 more     │
│                     │
│  Stats Range:       │
│  HP:  [====|=====]  │
│       0  ──── 255   │
│                     │
│  ATK: [====|=====]  │
│       0  ──── 255   │
│                     │
│  DEF: [====|=====]  │
│       0  ──── 255   │
│                     │
│  [Clear All]        │
│                     │
└─────────────────────┘

Mobile (Drawer):
Full screen overlay with
same content, plus:

┌─────────────────────┐
│  ...filters...      │
│                     │
│  ─────────────────  │
│  [Apply Filters]    │
└─────────────────────┘
```

### NavBar Component
```
Desktop:
┌──────────────────────────────────────────────────────────┐
│  [Logo] Pokédex   [  Search...  🔍]    ⭐(12)  👤  ≡    │
└──────────────────────────────────────────────────────────┘

Mobile:
┌────────────────────────────┐
│  [Logo]  Pokédex  🔍 ⭐ ≡  │
└────────────────────────────┘

Expanded Mobile Menu:
┌────────────────────────────┐
│  [Logo]  Pokédex  🔍 ⭐ ✕  │
├────────────────────────────┤
│  Home                      │
│  Favorites (12)            │
│  About                     │
│  Settings                  │
└────────────────────────────┘
```

### LoadingSkeleton Component
```
Card Skeleton:
┌────────────────────────┐
│  ┌──────────────────┐  │
│  │  ░░░░░░░░░░░     │  │  ← Pulsing gray rectangles
│  │  ░░░░░░░░░░░     │  │
│  │  ░░░░░░░░░░░     │  │
│  └──────────────────┘  │
│                         │
│  ░░░░░░░               │  ← Pokédex number
│  ░░░░░░░░░░░           │  ← Name
│                         │
│  ░░░░░   ░░░░░         │  ← Type badges
│                         │
│  ░░░  ░░░░░░░░░        │  ← Stats
│  ░░░  ░░░░░░░░░        │
│  ░░░  ░░░░░░░░░        │
└────────────────────────┘

Pulse Animation:
opacity: 0.5 → 1.0 → 0.5 (loop)
```

### EmptyState Component
```
No Results:
┌────────────────────────────┐
│                             │
│         ┌─────┐            │
│         │  ⚠️  │            │
│         └─────┘            │
│                             │
│    No Pokémon Found        │
│                             │
│  Try adjusting your search │
│       or filters            │
│                             │
│    [Clear Filters]         │
│                             │
└────────────────────────────┘

No Favorites:
┌────────────────────────────┐
│                             │
│         ┌─────┐            │
│         │  ♡  │            │
│         └─────┘            │
│                             │
│    No Favorites Yet        │
│                             │
│  Click the ♥ icon on any  │
│  Pokémon to save it here   │
│                             │
│   [Browse Pokémon]         │
│                             │
└────────────────────────────┘

Error State:
┌────────────────────────────┐
│                             │
│         ┌─────┐            │
│         │  ⚠️  │            │
│         └─────┘            │
│                             │
│  Something Went Wrong      │
│                             │
│  Failed to load Pokémon    │
│  Please try again          │
│                             │
│      [Retry]               │
│                             │
└────────────────────────────┘
```

---

## User Flows

### Search Flow
```mermaid
graph TD
    A[Home Page] -->|Click Search| B[Focus Search Bar]
    B -->|Type Query| C[Show Autocomplete]
    C -->|Select Suggestion| D[Navigate to Detail]
    C -->|Press Enter| E[Show Results Grid]
    E -->|Click Card| D
    B -->|Clear Input| A
```

### Favorite Flow
```mermaid
graph TD
    A[Browse Pokémon] -->|Click ♥| B[Add to Favorites]
    B -->|Heart Animation| C[Update Count]
    C -->|Save to Storage| D[Persist Data]
    A -->|Click ⭐| E[View Favorites Page]
    E -->|Click ♥ again| F[Remove from Favorites]
    F -->|Update UI| E
```

### Filter Flow
```mermaid
graph TD
    A[Home Page] -->|Mobile: Click Filter Button| B[Open Filter Drawer]
    A -->|Desktop: Always Visible| C[Select Filters]
    B -->|Select Types/Stats| C
    C -->|Mobile: Click Apply| D[Update Results]
    C -->|Desktop: Auto-update| D
    D -->|No Results| E[Show Empty State]
    D -->|Results Found| F[Display Grid]
    C -->|Click Clear| A
```

### Navigation Flow
```mermaid
graph TD
    A[Home/List View] -->|Click Card| B[Detail View]
    B -->|Click Back| A
    B -->|Click Previous| C[Previous Pokémon Detail]
    B -->|Click Next| D[Next Pokémon Detail]
    C -->|Navigate| B
    D -->|Navigate| B
    A -->|Click Favorites| E[Favorites View]
    E -->|Click Card| B
```

### Detail Page Interaction Flow
```mermaid
graph LR
    A[Load Detail] -->|Fetch Data| B[Show Loading]
    B -->|Data Loaded| C[Display Content]
    C -->|Toggle Shiny| D[Update Sprite]
    D -->|Crossfade Animation| C
    C -->|Click Evolution| E[Navigate to Evolution]
    E -->|Load Detail| A
    C -->|Click Related| F[Navigate to Related]
    F -->|Load Detail| A
```

---

## Interaction States

### Button States
```
Default:
┌──────────────┐
│  Click Me    │
└──────────────┘

Hover (desktop only):
┌──────────────┐
│  Click Me    │  ← Slightly brighter background
└──────────────┘

Active/Pressed:
┌──────────────┐
│  Click Me    │  ← Darker background, scale 0.98x
└──────────────┘

Focus (keyboard):
╔══════════════╗
║  Click Me    ║  ← Red outline
╚══════════════╝

Disabled:
┌──────────────┐
│  Click Me    │  ← Grayed out, not clickable
└──────────────┘
```

### Card States
```
Default:
┌──────────┐
│  Card    │  ← White bg, subtle shadow
└──────────┘

Hover:
┌──────────┐
│  Card    │  ← Scale 1.02x, elevated shadow
└──────────┘

Focus:
╔══════════╗
║  Card    ║  ← Red outline
╚══════════╝

Loading:
┌──────────┐
│  ░░░░    │  ← Skeleton with pulse
└──────────┘

Favorited:
┌──────────┐
│  Card  ♥ │  ← Filled red heart
└──────────┘
```

### Input States
```
Default:
┌──────────────────────┐
│                      │  ← Gray border
└──────────────────────┘

Focus:
┌──────────────────────┐
│ |                    │  ← Red border, cursor
└──────────────────────┘

Filled:
┌──────────────────────┐
│ Pikachu              │  ← Text entered
└──────────────────────┘

Error:
┌──────────────────────┐
│ Invalid input        │  ← Red border
└──────────────────────┘
  ⚠️ Please enter a valid name
```

### Favorite Button Animation
```
Initial (Unfavorited):
  ♡  ← Outline heart

Click Animation:
  ♡ → ♥  ← Fill animation
  Scale: 1.0 → 1.3 → 1.0 (bounce)
  Duration: 500ms

Final (Favorited):
  ♥  ← Filled red heart

Click Again:
  ♥ → ♡  ← Empty animation
  Scale: 1.0 → 0.9 → 1.0
  Duration: 300ms
```

### Loading Animation
```
Spinner:
  ⠋ → ⠙ → ⠹ → ⠸ → ⠼ → ⠴ → ⠦ → ⠧ → ⠇ → ⠏
  (Rotating spinner)

Skeleton:
  ░░░░░  (opacity: 0.5)
     ↓
  █████  (opacity: 1.0)
     ↓
  ░░░░░  (opacity: 0.5)
  (Pulse, 1.5s loop)

Progress Bar:
  ░░░░░░░░░░░░░░░░░░░░
  ████░░░░░░░░░░░░░░░░  (20%)
  ████████░░░░░░░░░░░░  (40%)
  ████████████████████  (100%)
```

### Page Transitions
```
Enter from Right (Detail Page):
  [Card] → Click
  Page slides in from right
  Opacity: 0 → 1
  Transform: translateX(20px) → translateX(0)
  Duration: 350ms

Exit to Left (Back Navigation):
  Page slides out to right
  Opacity: 1 → 0
  Transform: translateX(0) → translateX(-20px)
  Duration: 250ms

Fade (General):
  Opacity: 0 → 1
  Duration: 250ms
```

---

## Color Palette Visual Reference

### Brand Colors
```
Primary Red:
██████████ #EE1515 (Pokédex Red)

Primary Red Light:
██████████ #FF4444

Primary Red Dark:
██████████ #CC0000

Secondary Blue:
██████████ #3B4CCA (Pokéball Blue)

Secondary Blue Light:
██████████ #5A6FE8

Secondary Blue Dark:
██████████ #2A3BA0
```

### Type Colors
```
Normal    ██████████ #A8A878
Fire      ██████████ #F08030
Water     ██████████ #6890F0
Electric  ██████████ #F8D030
Grass     ██████████ #78C850
Ice       ██████████ #98D8D8
Fighting  ██████████ #C03028
Poison    ██████████ #A040A0
Ground    ██████████ #E0C068
Flying    ██████████ #A890F0
Psychic   ██████████ #F85888
Bug       ██████████ #A8B820
Rock      ██████████ #B8A038
Ghost     ██████████ #705898
Dragon    ██████████ #7038F8
Dark      ██████████ #705848
Steel     ██████████ #B8B8D0
Fairy     ██████████ #EE99AC
```

### Stat Colors
```
HP                ██████████ #FF5959
Attack            ██████████ #F5AC78
Defense           ██████████ #FAE078
Special Attack    ██████████ #9DB7F5
Special Defense   ██████████ #A7DB8D
Speed             ██████████ #FA92B2
```

---

This visual guide provides ASCII art mockups and diagrams to help developers implement the Pokédex design system consistently across all three frameworks.
