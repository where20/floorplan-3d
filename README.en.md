# Floor Plan Interior Designer

[中文](README.md) | English

A maintainable full-stack interior design studio: edit a 2D floor plan, switch to a Three.js 3D walkthrough, save multiple projects on the server, and play goal-based design challenges scored by budget, completeness, and structural restraint.

## Features

**2D Floor Plan**
- Displays the original floor plan at 1:60 / 1:100 scale, dimensions in mm
- Drag 60+ furniture and appliance items from the library on the left (bedroom, living room, dining & kitchen, bathroom, appliances, study & leisure)
- Move, rotate (hold Shift for free angle), and resize items, with automatic snapping to walls
- Measuring tool (snaps to nearby walls; hold Shift to lock horizontal / vertical)
- Remove or modify non-load-bearing walls; load-bearing walls are marked separately
- Layer toggles: dimensions, room names, furniture, grid, load-bearing walls

**3D Scene**
- Bird's-eye, oblique, and top-down views; click a room in the list to fly to it
- Walkthrough mode: WASD + mouse on desktop, virtual joystick on touch devices; click doors to open / close them
- Toggle between full-height and cut-away walls, time-of-day sunlight slider, night lighting
- Detailed furniture models: cabinet door gaps and handles, upholstered headboards, metal and ceramic materials with environment reflections, and more
- Select and drag furniture in 3D as well, kept in sync with the 2D plan in real time

**Plans & Statistics**
- Automatic calculation of room areas and net usable floor area
- Change the floor material of each room (wood, tiles, marble, terrazzo, carpet, etc.), with cost estimates based on area plus 5% wastage
- Undo / redo; plans are auto-saved in the browser's local storage
- Chinese / English UI toggle (button on the right of the top bar; defaults to Chinese and remembers your choice)
- Export to PNG, export / import plans as JSON

**Full-stack & Playability**
- Server-side project library with create, auto-save, load, and delete flows
- Three live challenges: Balanced Designer, Minimal Space, and Family Move-in
- Real-time goals, scoring, and three-star completion feedback
- Atomic local JSON persistence that can later be replaced by SQLite/PostgreSQL

**Mobile**
- Header collapses to a single row; frequent actions move to a dock at the bottom of the canvas and low-frequency settings into a "More" bottom sheet
- Drawer-style furniture library and properties panel, closed by tapping the backdrop
- Touch targets ≥ 38px, with one-finger panning, pinch zoom, drag-to-place, and a virtual joystick for walk mode
- Dedicated compact layouts for portrait, landscape, and tablet; landscape switches to a compact mode automatically

## Quick Start

```bash
git clone <repository-url>
cd <repository-directory>
```

Run the complete application with Node.js 20+:

```bash
pnpm start
# Visit http://127.0.0.1:3000
```

Use `pnpm dev` during development, `pnpm check` for syntax checks, and `pnpm test` for tests. Opening `apps/studio/index.html` directly still provides the core editor and offline challenge fallback, while the project library requires the server.

> Three.js is loaded from the jsDelivr CDN, so an internet connection is required the first time you open the 3D scene.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `T` | Toggle 2D / 3D |
| `V` / `M` / `X` | Select / Measure / Modify walls |
| `R` / `Shift+R` | Rotate selected furniture 90° clockwise / counterclockwise |
| `Delete` / `Backspace` | Delete selected furniture |
| `Ctrl/⌘ + D` | Duplicate selected furniture |
| `Ctrl/⌘ + Z`, `Ctrl/⌘ + Shift + Z` | Undo, redo |
| `F` | Fit to window |
| `+` / `-` | Zoom in / out |
| `[` / `]` | Show / hide the furniture library (left) and the side panel (right) |
| `Shift + F` | Fullscreen |
| `Esc` | Cancel current action |
| Walkthrough: `WASD` / arrow keys, `Shift`, `E` | Move, walk faster, open / close doors |

## Stack & Architecture

- Browser: modular vanilla JavaScript, SVG 2D editor, and Three.js r160
- Server: dependency-free Node.js HTTP API
- Data: versioned JSON project store with serialized and atomic writes
- Offline fallback: editor state continues to persist in `localStorage`

The repository uses a pnpm workspace with `apps/*` and `packages/*`. See [ARCHITECTURE.md](ARCHITECTURE.md) for module boundaries and extension rules.

## Customizing the Floor Plan

Floor plan data lives in `packages/design-domain/src/plan/`. Two more routes need no core changes: drop a JSON file into `apps/studio/data/plans/` (auto-registered at server boot), or call `registerPlan()` at runtime.

Each plan contains:

- `ROOMS`: room polygons, names, and default floor materials
- `WALLS` / `WINS`: walls and window openings
- `MATS`: floor material names and unit prices
- `LIB`: furniture library (type, name, default size, color)
- `buildFurniture()`: 3D models for each furniture type

> ⚠️ Wall coordinates are the room's *inner* face and have zero thickness. Use net dimensions directly for room rects; draw a separate outer line if you need to show wall depth.
> Default layouts fall back in three steps: `defaultFurniture` → `buildFurniture` factory → empty room. They never inherit the built-in three-bedroom furniture.

Edit this data to use your own floor plan.

## Social Media

- X (Twitter): [@akokoi1](https://x.com/akokoi1)

## License

[MIT](LICENSE)
