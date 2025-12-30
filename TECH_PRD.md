# Mini Ocean - Technical PRD

> **Status**: Draft
> **Stack**: Nuxt 3 + Nitro
> **Goal**: Simple POC / Demo

## 1. Technical Architecture

### 1.1 Tech Stack

- **Framework**: [Nuxt 3](https://nuxt.com/) (Vue 3)
  - Universal rendering (SSR + Client Hydration) for best performance and SEO (though less critical for a game, good for initial load).
- **Server Engine**: [Nitro](https://nitro.unjs.io/)
  - Built-in server for Nuxt.
  - Handles API routes (`/server/api`) and static asset serving.
- **Language**: **TypeScript** (Strict mode)
- **State Management**: [Pinia](https://pinia.vuejs.org/)
  - Stores: `useGameStore`, `useMapStore`, `useUIStore`
- **Styling**: **Vanilla CSS** (Vue Scoped CSS)
  - Keeping dependencies low.
  - Using CSS Variables for theming (Dark mode, Neon accents).
- **Map Integration**: **Google Maps JavaScript API**
  - Loaded via a Nuxt plugin or a composable.

### 1.2 Directory Structure (Nuxt Standard)

```
/
├── .output/            # Build output
├── .nuxt/              # Nuxt auto-generated files
├── assets/             # Global CSS, Images, Fonts
│   └── css/
│       └── main.css    # Global variables & reset
├── components/         # Vue Components
│   ├── Game/           # Game-specific components (Map, Nodes, Ships)
│   ├── UI/             # HUD, Menus, Dialogs
│   └── Common/         # Reusable buttons, cards
├── composables/        # Game Logic (Hooks)
│   ├── useGameLoop.ts  # Main game ticker
│   ├── useCrisis.ts    # Crisis generation & handling
│   └── useMap.ts       # Google Maps wrapper
├── layouts/            # Page layouts (Default, Game)
├── pages/              # Routes (/, /game, /result)
├── public/             # Static files
├── server/             # Nitro Server Routes
│   ├── api/
│   │   ├── game/       # Game state persistence (optional for POC)
│   │   └── auth/       # Simple session (optional)
│   └── plugins/        # Server plugins
├── stores/             # Pinia Stores
│   └── game.ts         # Main game state
├── types/              # TypeScript Interfaces
│   └── index.ts        # Game interfaces (Ship, Route, Node)
├── app.vue             # Root component
└── nuxt.config.ts      # Configuration
```

## 2. Core Systems Implementation

### 2.1 Game State (Pinia)

The entire game state should be reactive.

```typescript
// stores/game.ts
export const useGameStore = defineStore('game', () => {
  const money = ref(1000)
  const territories = ref<Territory[]>([])
  const routes = ref<Route[]>([])
  const fleet = ref<Ship[]>([])
  
  // Actions
  function addTerritory(t: Territory) { ... }
  function connectRoute(fromId: string, toId: string) { ... }
  
  return { money, territories, routes, fleet, ... }
})
```

### 2.2 Google Maps Integration

- **Wrapper Component**: `<GameMap />`
- **Styling**: Apply the JSON style array defined in the Functional PRD to remove roads/labels and set the dark theme.
- **Overlays**:
  - Use `google.maps.OverlayView` or custom SVG layers on top of the map for Routes and Ships to allow for smooth CSS animations (easier than Canvas for simple POC).
  - **Markers**: Custom HTML Markers for Cities (Nodes) and Crises.

### 2.3 Game Loop

For a simulation game, we need a consistent "tick".

- **`useGameLoop` Composable**:
  - Uses `requestAnimationFrame` or `setInterval` (e.g., 1 tick = 1 in-game hour).
  - Updates ship positions.
  - Triggers random crisis events.
  - Updates resource generation.

### 2.4 Server-Side (Nitro)

For the POC, the backend can be minimal.

- **API**:
  - `GET /api/init`: Returns initial map configuration (cities, distances).
  - `POST /api/save`: Saves current score/state (In-memory or simple JSON file for demo).

## 3. POC Scope (MVP)

To demonstrate the "Mini Ocean" concept quickly:

1. **Map Rendering**: Show the dark map centered on Busan.
2. **Nodes**: Display Busan and 2-3 target cities (Ulsan, Fukuoka).
3. **Route Creation**: Click Busan -> Click Target -> Draw a line (visual only first).
4. **Ship Movement**: A simple dot/icon moving along the line.
5. **Crisis Mockup**: A random "!" appears, clicking it resolves it.

## 4. Development Steps

1. **Setup**: `npx nuxi typecheck` init.
2. **Map**: Get Google Maps working with the custom style.
3. **State**: Define the basic Pinia store.
4. **Interaction**: Implement Click-to-connect logic.
5. **Animation**: Implement basic ship movement.
