# Floor Plan Interior Designer

[中文](README.md) | English

A maintainable full-stack interior design studio: edit a 2D floor plan, switch to a Three.js 3D walkthrough, save multiple projects on the server, and play goal-based design challenges scored by budget, completeness, and structural restraint.

**▶ Live demo: <https://where20.github.io/floorplan-3d/>** — play the home right in the browser: tap the lamps, air conditioners and scenes, nothing to install (the site rebuilds whenever the code is pushed).
This repository also contains the **design workbench** (2D/3D interior design). It needs a server, so it cannot run on a static host — `pnpm start` gives you the whole thing on one port locally.

## Features

**2D Floor Plan**
- Displays the original floor plan at 1:60 / 1:100 scale, dimensions in mm
- Drag 60+ furniture and appliance items from the library on the left (bedroom, living room, dining & kitchen, bathroom, appliances, study & leisure)
- Move, rotate (hold Shift for free angle), and resize items, with automatic snapping to walls
- Measuring tool (snaps to nearby walls; hold Shift to lock horizontal / vertical)
- Remove or modify non-load-bearing walls; load-bearing walls are marked separately
- Layer toggles: dimensions, room names, furniture, grid, load-bearing walls
- **Construction annotations** (the "Annotate" layer): every item gets its finished-face `w×d`, openings get clear widths, and bed / sofa / dining table / TV unit also show the gap to the nearest wall. Included in PNG export, so the drawing can be handed to a contractor — "how deep is that new cabinet?" stops being a question

**3D Scene**
- **One-tap render**: the `📷 Render` button in the header jumps straight from 2D into 3D with every panel hidden — just the room, a corner caption, and a 2× PNG export that is ready to share
- **Scene bar** (bottom of the 3D canvas): eye-level camera presets (`Whole / Living / Master / …`, 1.5 m high with a wide lens, top four rooms by area), four lighting moods (`Dawn / Noon / Dusk / Night`) and the render button — no more digging through the More menu
- Moods change more than the sun angle: sky gradient, fog colour, hemisphere light, fill light and exposure all switch together; at night every interior light turns on
- Bird's-eye, oblique, and top-down views; click a room in the list to fly to it
- Walkthrough mode: WASD + mouse on desktop, virtual joystick on touch devices; click doors to open / close them. The "Orbit / Walk / Iso / Top" switcher sits in the canvas top-right corner on both wide and narrow screens
- Toggle between full-height and cut-away walls, time-of-day sunlight slider
- Detailed furniture models: cabinet door gaps and handles, upholstered headboards, metal and ceramic materials with environment reflections, and more
- **Tap furniture in 3D** to bring up a floating bar: rotate, **recolour (nine soft-furnishing swatches)**, copy, delete — plus a **⏻ Power** button on appliances, lamps and cabinets
- **Double-click any appliance to toggle it** (double-tap on touch): the TV lights up, the floor lamp glows and lights its corner, fridge / wardrobe / cabinet doors swing ajar, the washer drum spins, AC louvers tilt, the hob ignites, the sink runs water. This is viewing state only — it never enters the undo stack or the saved plan. The built-in plan ships with a wall-mounted TV in the living room, so there is something to click on the first visit
- Drag furniture in 3D as well, kept in sync with the 2D plan in real time
- **Model export**: walls + doors + windows + furniture as `.glb` / `.obj` / `.stl` (1 unit = 1 metre, Y up; opens in Blender, SketchUp and slicers — OBJ carries normals, GLB keeps materials)
- **Live finishes** (`🎨 Finish` in the scene bar): six wall paints swap instantly; floors switch between oak / walnut / 800 tile / terrazzo / marble and only touch dry rooms (bathrooms and balconies keep their tile). Floor changes go into the plan and are undoable, wall paint never leaves the view

**AI render comparison (freeze → generate → slider)**
- Realtime WebGL has no true reflections or GI, so the last mile is: freeze a camera, hand the frame to an image model, compare the result side by side
- **Freeze**: 2:1 banner at 72° horizontal FOV, from the four largest rooms, the overview, or a free camera you orbited to. Pose metadata (eye height, look-at, FOV, mood, hour) is kept with the image
- **Prompt**: generated per shot — composition lock, wall / opening widths, every piece of furniture with its on-screen position and real dimensions (left/centre/right × foreground/mid/background is computed, not adjectives), material colour names, light, and a "do not" list. Tick "use as reference" to keep upholstery consistent across shots of the same home
- **Compare**: upload the AI render and drag the divider; export a merged PNG with corner labels
- **One-click generate**: hit "✨ Generate photoreal render" and the server sends the frozen frame to the image model as a *reference image* (image-to-image, so the composition matches the original). The result lands on the right half with the divider at 50%. **Off by default** — the key only ever lives on the server, the browser never sees it. When it is not configured the panel prints a copy-pasteable snippet: add `FLOORPLAN_IMAGE_API_KEY` online, or run `npm run start:local` locally (that process alone reads `MINIMAX_API_KEY` from `~/.zshenv`, nothing leaves the machine)
- CLI works too: `node skills/floorplan-studio/scripts/play.mjs image --url http://127.0.0.1:3000 --prompt prompt.md --out render.png` (`--url` is required — the key is never handed to the CLI process)
- Base / AI pairs live in IndexedDB per plan + shot, so they survive a reload without touching the localStorage plan autosave

**Plans & Statistics**
- Automatic calculation of room areas and net usable floor area
- Change the floor material of each room (wood, tiles, marble, terrazzo, carpet, etc.), with cost estimates based on area plus 5% wastage
- Undo / redo; plans are auto-saved in the browser's local storage
- Chinese / English UI toggle (button on the right of the top bar; defaults to Chinese and remembers your choice)
- Export to PNG, export / import plans as JSON, export the 3D model (GLB / OBJ / STL)

**Design Play (one rule set for the editor and for Agents)**
- Design check: flags overlaps, blocked door swings, tall units in front of windows, stray items and overcrowded rooms; scores 0–100 (A–D) and lets you click an issue to locate the furniture
- Auto-fix: spirals outward from a conflict to the nearest legal spot (inside a room, clear of doors, windows and other items), moving the smaller item first; never pushes furniture out of the plan, and one undo reverts everything. If the room really is full it says so instead of doing nothing
- Nine one-tap style sets (Warm Oak, Clean Modern, Soft Cream, Nordic Oat, Japandi, Quiet Luxury, New Chinese, Industrial Loft, Sage Green) recolour furniture and flooring together
- Auto-furnish: fills rooms by function and respects furniture relationships — bed with flanking nightstands against a wall, TV unit facing the sofa, coffee table in front of it, chairs around the dining table, sink and hob set into the counter, plants and lamps in corners — while avoiding doors, windows and overlaps (scores a clean 100 / A in the built-in plan)
- Every action is undoable; changing a style never moves or resizes furniture

**Photo → editable floor plan (three guided steps)**
- Open the workbench from "🖼 Photo → floor plan" in the right panel or "More → Photo → floor plan"; click "⚡ One click: generate from the sample" to run detect → generate → auto-furnish in a single step
- ① Add a photo: upload / drop / paste a PNG, JPG, WebP or GIF, or click "Try a sample". Enter just one number — the approximate total width of the home in metres — and the scale is estimated for you; no mm/px knowledge needed
- ② Check rooms: **offline auto-detection** produces editable room boxes with guessed names. Pipeline: grayscale → multi-cutoff Otsu with a quality score that rewards solid edges and floor coverage instead of fragmentation → tiny connected components (room labels, furniture icons) removed → straight wall lines (door gaps count as bridged, so a door in a short wall no longer erases it) → **both scan directions** (rooms spanning two columns stay whole, walls that exist in only one column are still found) → boxes outside the outer wall shell dropped → adjacent boxes with no wall between them merged back. **Door openings are detected too** and written into the plan as real doors (driving the 3D door leaves, the "blocks a door" check and auto-fix keep-out zones). Rename, re-floor, add, delete, or drag extra boxes on the image
- ③ Generate: pick a name / style; shared edges become walls, dimension chains are built, furniture is laid out automatically, and the 2D/3D plan is immediately editable
- The original drawing stays as a translucent underlay with adjustable opacity / visibility; exported JSON carries the plan definition plus the underlay, so importing restores everything
- Detection is pure front-end bitmap signal processing: zero dependencies, no network, images never leave the browser. Complex drawings can still be calibrated manually in the advanced section
- Optional AI refinement via MiniMax-M3.1-Flash (default). It is **off by default**: only `npm run start:local` (reads `MINIMAX_API_KEY` from the local `~/.zshenv` for that one process) or an explicit `FLOORPLAN_VLM_API_KEY` turns it on. `npm start` / any deployment never reads local credentials, and the button is tagged "local only". See [ARCHITECTURE.md](ARCHITECTURE.md); the API key stays in server environment variables only

**Full-stack & Playability**
- **Schedule / quotation**: the "方案清单" card lists net floor area, wall area, furniture count and flooring cost; "Copy client list" gives a share-ready Markdown page, "Download CSV" an Excel-openable quote. The same arithmetic is available as `POST /api/play` and as the Skill CLI's `schedule` command
- **Share card**: the drawing, the inspection score, the area, the furniture count, the cost, the style swatches and the per-room area table become one 1080×1440 vertical PNG you can send to a client; the share text is one click away. It reads the same `inspectPlan` / `buildSchedule` as the panels, so it can never disagree with them
- Server-side project library with create, auto-save, load, and delete flows
- Six live challenges, including "Flawless Handover" scored from the design-check result
- Real-time goals, scoring, and three-star completion feedback
- **Three schemes**: one click yields A hidden storage / B open circulation / C daylight & living, each with a thumbnail, furniture count, cabinet area, inspection score and written trade-offs; "Use this" swaps the layout in one undoable step
- `POST /api/play` lets an Agent / Skill inspect, restyle, auto-furnish, fix a plan, produce the three schemes (`schemes`), generate a shot prompt (`shot-prompt`), or turn a traced `spec` into a plan via `from-spec`
- Bundled Skill at `skills/floorplan-studio/` with a zero-dependency CLI that emits importable plan JSON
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
# Workbench  http://127.0.0.1:3000
# Dashboard  http://127.0.0.1:3000/house/
# MCP        http://127.0.0.1:3000/mcp
```

One command, three apps, one port — no more three terminals and three addresses.

### Running the full version with Docker (recommended for servers)

GitHub Pages can only host the static dashboard demo — it cannot run the workbench + MCP + live-sync stack (that needs a Node server). For the full version use the container:

```bash
docker compose up -d --build
# Workbench http://127.0.0.1:8080/
# Dashboard  http://127.0.0.1:8080/house/
# MCP        http://127.0.0.1:8080/mcp
```

- The home lives in the repository's `data/` directory (gitignored): visible on the host, easy to back up
- The port maps to **8080** by default (to avoid clashing with a local node server on 3000) — change `ports` in `docker-compose.yml` if you want another
- The container runs as a non-root user and ships a health check; `docker logs house3d` shows the logs
- The image is based on `node:22-bookworm-slim` and builds the dashboard demo site inside
- A local node instance can share that same home file, and then it is the same home: `node apps/house/server.mjs --port 3000 --home ./data/plan.json`

Without compose:

```bash
docker build -t house3d/house:local .
docker run -d --name house3d -p 8080:3000 -v house-data:/data house3d/house:local
```

### Syncing to GitHub and the live demo

```bash
git push github master:main   # sync the code; GitHub Actions rebuilds and publishes the live demo
```

`master` is the main line on the self-hosted Gitea, `github` is the public repository on GitHub (`master:main` because GitHub's default branch is called `main`). A push makes CI run the whole test suite, rebuild the demo site and publish it to Pages — **the site updates with the code**, no manual step.

Live demo: <https://where20.github.io/floorplan-3d/>

Use `pnpm dev` during development, `pnpm check` for syntax checks, and `pnpm test` for tests. Opening `apps/studio/index.html` directly still provides the core editor and offline challenge fallback, while the project library requires the server.

> Three.js (r160) ships in `packages/view3d-kit/vendor/three/` and is served by the app itself, so **opening 3D needs no network** — the old jsDelivr CDN path took up to 16 s for the first byte of 1.27 MB.

## One port, one home

The repository holds three applications plus one front door, sharing one domain layer and one modelling layer:

| App | What it is | Where it lives in the unified service |
|---|---|---|
| `apps/house` | the family service: one process, one port, the three apps behind it | http://127.0.0.1:3000 |
| `apps/studio` | the design workbench: furniture on a 2D plan, walls moved, one click to 3D | `/` |
| `apps/dashboard` | the family dashboard: the home as it is — real lights, air conditioners, scenes, 3D stage | `/house/` |
| `apps/agent-server` | the AI access layer: MCP / HTTP / action links, so any agent can read and change the home | `/mcp`, `/api/<tool>` |

Three shared packages hold them together:

- `packages/view3d-kit` — one copy of three.js and one set of 45 furniture models: the dashboard and the workbench draw the same pieces
- `packages/plan-bridge` — the two-way bridge between the live home (metres) and the design plan (millimetres); a round trip comes back identical
- `packages/agent-core` — the design rules packaged as tools an agent can call

Three flows connect the apps:

1. **Agent → home**: `design_autolayout` over MCP rewrites the plan file, an open dashboard page updates over SSE, and `undo_floor_plan_edit` puts it back
2. **Home → workbench**: `GET /api/live-home` reads the dashboard's home (with the live state of its lights and air conditioners). **The workbench loads it on startup** — the 2D plan, the 3D scene and the dashboard are the same home by default. The badge in the top bar says "Real home" (or "Sample plan" when you are on a sample plan), so you can tell at a glance whether the three views show the same home
3. **Workbench → home**: a change in the workbench is **written back to the real home automatically** (0.6 s debounce); the dashboard watches that file and refreshes itself — **measured at 0.4 s**. You can turn auto-sync off under "More ▾ → File", or push once by hand with "Write back to the real home"

> The workbench used to open on a sample plan while the dashboard showed the real home, so the two looked like different homes entirely — that was the "nothing is connected" feeling. Now they are the same home by default.

```bash
pnpm start                                     # the family service: one port, three apps
curl http://127.0.0.1:3000/api/tools          # 17 tools: 9 device + 8 design
curl http://127.0.0.1:3000/guide               # the doc an agent reads first

pnpm start:studio                             # workbench only (3000)
pnpm start:agent                              # AI access layer only (7419)
```

**There is only one home**: `--home <file>` (or `FLOORPLAN_LIVE_HOME`) says where it lives; the default is `~/.house3d/plan.json`. Two services running at once means **two homes** — point both at the same file to make them one home:

```bash
node apps/house/server.mjs --port 3000 --home ./data/plan.json
```

## Optional: enabling AI refinement (works fine without it)

Offline auto-detection is the default path — **no key needed to use the whole workbench**. AI refinement only asks a vision model to re-read room names and sizes, and it is off by default, so you configure it yourself:

**Deployment (recommended)** — add these three variables to your platform's environment settings; only the first one is required:

```bash
FLOORPLAN_VLM_API_KEY=<your-vision-api-key>
FLOORPLAN_VLM_BASE_URL=https://api.minimaxi.com/v1
FLOORPLAN_VLM_MODEL=MiniMax-M3.1-Flash
```

`docker -e`, systemd `Environment=`, or the env-var panel of your hosting platform all work the same way. Restart, then open `/api/vision/status` — `"configured": true` means it took effect and step ① of the workbench shows the "Refine with AI" button.

**Local development** — `pnpm start:local` reads `MINIMAX_API_KEY` from your `~/.zshenv` for that one process only (never printed, never written to disk); the button is tagged "local only".

**Prefer a `.env` file** — `cp apps/studio/.env.example apps/studio/.env`, fill it in, then `pnpm start:env`.

⚠️ Deployments only honour `FLOORPLAN_VLM_*`. A local `MINIMAX_API_KEY` is deliberately ignored under `pnpm start` — **do not copy it to a server**. Keys stay in the server process memory, never in the browser or the repo.

Switching to another OpenAI-compatible vision service only needs `FLOORPLAN_VLM_BASE_URL` / `_MODEL` / `_PATH` — no code change.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `T` | Toggle 2D / 3D |
| `C` | Enter / leave render mode (3D) |
| `V` / `M` / `X` | Select / Measure / Modify walls |
| `R` / `Shift+R` | Rotate selected furniture 90° clockwise / counterclockwise |
| `Delete` / `Backspace` | Delete selected furniture |
| `Ctrl/⌘ + D` | Duplicate selected furniture |
| `Ctrl/⌘ + Z`, `Ctrl/⌘ + Shift + Z` | Undo, redo |
| `F` | Fit to window |
| `+` / `-` | Zoom in / out |
| `[` / `]` | Show / hide the furniture library (left) and the side panel (right) |
| `Shift + F` | Fullscreen |
| `Esc` | Cancel current action / leave render mode |
| Walkthrough: `WASD` / arrow keys, `Shift`, `E` | Move, walk faster, open / close doors |

## Stack & Architecture

- Browser: modular vanilla JavaScript, SVG 2D editor, and Three.js r160
- Play rules: `packages/design-domain/src/play.mjs` (check / styles / layout / fix), `src/photo-plan.mjs` (photo spec → plan geometry) and `src/photo-vision.mjs` (offline auto-detection), pure functions shared by the editor, `/api/play`, and the Skill CLI
- Server: dependency-free Node.js HTTP API; `src/server/vision.mjs` is a pluggable vision-model proxy (MiniMax preset, auto-enabled with local credentials / off on deployments)
- New REST endpoints: `GET /api/vision/status` (public status, no secrets) and `POST /api/vision` (server forwards the image and parses a spec)
- Floor-plan bridge: `packages/plan-bridge` translates the live home (metres, rectangular rooms) into a design plan (millimetres, polygon rooms) and back; the device layer (lights / air conditioners / scenes) is carried across untouched
- Design tool layer: `packages/agent-core` packages the `design-domain` rules as AI tools (`design_inspect` / `design_autolayout` / `design_fix` / `design_style` / `design_schemes` / `design_quote` / `design_shot_prompt`) that work on a real home
- AI access layer: `apps/agent-server` merges the dashboard's device tools and the design tools into one MCP / HTTP tool list (17 tools); a change writes the plan file and pushes it to the open page
- Family service: `apps/house` runs one process on one port and routes by path — workbench (`/`), dashboard (`/house/`), AI access layer (`/mcp`, `/api/<tool>`); all three read and write **the same home** (`FLOORPLAN_LIVE_HOME`)
- Data: versioned JSON project store with serialized and atomic writes
- Offline fallback: editor state continues to persist in `localStorage`

Agent quick start (from the repository root, zero dependencies, no server required):

```bash
S=skills/floorplan-studio/scripts/play.mjs
node "$S" styles
node "$S" from-spec --spec photo-spec.json --style cream --out bundle.json --out-plan plan.json
node "$S" inspect --plan three-bedroom
node "$S" auto --plan three-bedroom --style cream --out plan.json
```

`from-spec` takes a traced `spec` (room rectangles in image pixels + `mmPerPx`) and emits an importable `{__plan, snapshot, backdrop}` bundle.
Open the resulting JSON with "More → Import plan". See `skills/floorplan-studio/SKILL.md` for the spec format and the Agent photo-reading workflow.

The repository uses a pnpm workspace with `apps/*` and `packages/*`. See [ARCHITECTURE.md](ARCHITECTURE.md) for module boundaries and extension rules.

## Custom furniture

Declare a piece as a **part program** (JSON) instead of writing three.js:

```js
FloorplanCore.plugins.registerFurnitureType({
  type: 'my-stool', name: 'Stool', w: 380, d: 380, color: '#b98f66', cat: 'Custom',
  parts: {
    material: '#b98f66',
    parts: [
      { name: 'seat', shape: 'cyl', r: 190, h: 42, at: [0, 390, 0] },
      { name: 'leg',  shape: 'cyl', r: 16, r2: 22, h: 390, at: [0, 0, 0], repeat: { count: 4, radius: 120 } },
    ],
  },
});
```

It shows up in the drawer immediately, and the 2D glyph, 3D model and export all follow.
Eight primitives (`box` / `rbox` / `cyl` / `lathe` / `rod` / `blob` / `ring` / `shell`),
arrays, mirroring, materials and error messages: [`docs/model-dsl.md`](docs/model-dsl.md).
The "参数化 · 零件程序" group in the library (side table / floor lamp / bookshelf) is three
editable samples.

### Parametric part programs (one master → many real sizes)

A spec may hold **expressions** instead of fixed numbers, so the piece reshapes itself to the
width / depth / height it was actually placed at — one master yields both a 1.2 m and a 2.2 m bed:

```js
parts: {
  height: 800,
  vars: { boardH: 1000, doors: '$w>1200 ? 3 : 2' },
  parts: [
    { name: 'board', shape: 'rbox', size: ['$w', '$boardH', 30], at: [0, '$boardH/2', 0] },
    { name: 'door',  shape: 'rbox', size: ['($w-60)/$doors-14', '$h-230', 20],
      at: ['-$w/2+30+($w-60)/$doors/2', 100, '$d/2-8'],
      repeat: { count: '$doors', step: ['($w-60)/$doors', 0, 0] } },
  ],
}
```

- Variables: `$w` and `$d` come from the item's placed size, `$h` defaults to `spec.height` (none of the three can be shadowed by `spec.vars`)
- Syntax: `+ - * / %`, parentheses, comparisons (`< <= > >= == !=`), logic (`&& || !`), ternary (`cond ? a : b`); custom variables live in `spec.vars` and their values may themselves be expressions
- **Whitelisted functions**: `min` `max` `abs` `floor` `ceil` `round` `clamp` — for "this dimension may not go below X" (`max(60, $w-90)`). Namespaced forms like `Math.max` are deliberately not provided
- Usable in scalars (`r/r2/h/t/radius/R/seg/count`), vectors (`size/at/rot/a/b`), `profile` and `repeat.{count,radius,step}`
- The evaluator is a hand-written lexer + recursive-descent parser — **no `eval` / `new Function`**, because a spec may come from an LLM or from user input
- Parts whose count depends on size use `repeat.count`; never hide a part by writing its size as 0 — the expansion check rejects zero-sized parts outright
- The repo ships a **34-piece parametric kit** (`apps/studio/src/client/view3d/parts-kit.mjs`): bed / wardrobe / sofa / dining table / fridge / washer… plus a **factory** `buildParametric(type, {w,d,h})` that builds one on demand

Use `build3d(f, ctx)` only when the shape must react to the item's real
width and depth, or needs textures / emissive materials.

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
