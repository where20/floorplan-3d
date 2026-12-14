# Floorplan Studio architecture

The repository uses a pnpm workspace and separates the runnable studio from shared design rules.

## Layout

```
apps/house/                       @floorplan/house — the family service: one process, one port
  server.mjs                      routes one HTTP server to studio / dashboard / agent-server
  test/                           9 tests
apps/studio/                    @floorplan/studio — the runnable app
  index.html                    document shell (header / drawers / stage / dock)
  .env.example                  optional VLM env template for `pnpm start:env`
  src/server/
    server.mjs                  native Node HTTP, static files + /api routes
    vision.mjs                  pluggable VLM proxy (MiniMax preset, off by default)
    plan-store.mjs              plan registry, loads data/plans/*.json
    project-store.mjs           versioned, atomic JSON project storage
  src/client/
    editor.mjs                  main orchestration layer (state, render, input)
    app-shell.js                cloud projects, auto-save, design challenges
    play-panel.js               design-play panel: inspection / styles / auto-layout
    scheme-panel.js             three-scheme comparison card (A storage / B flow / C light)
    ai-compare.js               3D freeze-frame → prompt → uploaded AI render → slider compare
    photo-plan.js               guided 3-step photo workbench + offline auto-detection
    scene3d.js                  Three.js r160 scene orchestration (cameras, lights, picking, render mode)
    view3d/
      home-avatar.mjs           resident avatar animation
      parts-kit-reg.mjs         registers the Parts DSL furniture into the editor
    styles.css                  all styling, incl. the responsive/mobile layer
    core/
      geometry.mjs              area / perimeter / bbox / point-in-poly  (pure)
      store.mjs                 state + undo/redo + persistence          (pure)
      view.mjs                  2D viewBox transform / zoom / scalebar   (pure)
      i18n.mjs                  zh / zht / en runtime                    (pure)
      plan-registry.mjs         plan / material / furniture sources
      plugin.mjs                runtime registration of new furniture & materials
      home-navigation.mjs       room-to-room paths for the resident avatar
    render/
      defs.mjs                  SVG <defs> material patterns              (pure)
      furniture-svg.mjs         2D furniture glyphs                       (pure)
      color.mjs                 hex → rgb / shade                        (pure)
      devices.mjs               which furniture is a switch + its kind   (pure)
  data/plans/*.json             drop-in extra plans (auto-registered)
  test/*.test.mjs               271 tests
apps/dashboard/                 @floorplan/dashboard — the family dashboard (was House 3D for Home Assistant)
  src/config.js                 live-home schema: rooms / openings / furniture / devices
  src/three/                    the live 3D home: world / furniture / lights / cameras
  src/agent/                    the dashboard's own AI tools + the floor-plan edit engine
  src/editor/                   the 2D plan editor
  public/plans/demo.json        the demo home: 6 rooms, 26 furniture, 34 lights
  test/                         45 tests
apps/agent-server/              @floorplan/agent-server — the AI access layer
  server.mjs                    MCP + HTTP + action links + SSE, over both tool families
  test/                         16 tests
packages/design-domain/        @floorplan/design-domain — reusable rules
  src/plan/                     plan definitions, materials, furniture library
  src/challenges.mjs            declarative challenge goals (6 challenges)
  src/play.mjs                  design-play rules (pure): styles / inspect / fix / auto-layout
  src/schedule.mjs              area / flooring / furniture / cost (pure): client-ready list
  src/share.mjs                 share-card data (pure): score / area / cost / style / rooms
  src/schemes.mjs               three differentiated layouts from one brief (pure)
  src/ai-shot.mjs               shot pose → frame analysis → photoreal prompt (pure)
  src/photo-plan.mjs            room spec → plan geometry (pure): scale / walls / dims
  src/photo-vision.mjs          bitmap → wall lines / rooms (pure): grayscale / Otsu / door-gap bridging
packages/view3d-kit/           @floorplan/view3d-kit — the shared 3D modelling layer
  src/kit.mjs                  materials + geometry + furniture parts     (pure)
  src/furniture.mjs            内建家具模型 45 品类（由 scene3d.js 提取）  (pure)
  src/parts.mjs                parts spec → THREE.Group (declarative furniture)
  src/parts-kit.mjs            the 34-piece parts library
  src/parts-spec.mjs           furniture part-program: validate / expand / fingerprint (pure)
  src/mesh-export.mjs          OBJ + binary STL serialisers              (pure)
  src/room-camera.mjs          per-room camera choice + clearance       (pure)
  vendor/three/                three.js r160 — one copy for every app
  test/                        74 tests
packages/plan-bridge/          @floorplan/plan-bridge — live home ↔ design plan
  src/units.mjs                metre ↔ millimetre                       (pure)
  src/aliases.mjs              furniture / floor type tables            (pure)
  src/footprint.mjs            the furniture footprint table           (pure)
  src/geometry.mjs             rectangle-union outline ↔ polygon split (pure)
  src/walls.mjs                rooms + openings → walls                (pure)
  src/openings.mjs             door / window / opening conversion      (pure)
  src/live-to-design.mjs       live home → design plan + state         (pure)
  src/design-to-live.mjs       design plan + state → live home         (pure)
  test/                        42 tests
packages/agent-core/           @floorplan/agent-core — design rules as AI tools
  src/home.mjs                 live home / design plan → one shape     (pure)
  src/tools.mjs                inspect / autolayout / fix / style / schemes / quote / prompt
  src/summary.mjs              the same results, in plain language     (pure)
  test/                        29 tests
skills/floorplan-studio/       Agent Skill: SKILL.md + zero-dependency play.mjs CLI
docs/model-dsl.md              furniture part-program (Parts DSL) reference
llms.txt                       a model-readable index of this codebase
scripts/start-local-ai.mjs     dev-only launcher: local VLM credentials, never used in deploy
```

Modules marked *(pure)* have no DOM dependency and are unit-tested directly in Node.

## One home, three apps

The repository grew out of two projects that now share one model of a home.

| | what it is | what it owns |
|---|---|---|
| `apps/studio` | the design workbench | designing a floor plan: geometry, furniture, styles, cost |
| `apps/dashboard` | the family dashboard (House 3D) | the home as it is: live devices, real state, the 3D stage |
| `apps/agent-server` | the AI access layer | letting an agent read and change both, over MCP / HTTP |

They used to disagree about the same home: the dashboard stored rooms as rectangles in
metres with camelCase furniture types, the studio drew polygons in millimetres with
lowercase types. Three shared packages now make that disagreement go away:

- **`packages/view3d-kit`** — one three.js copy and one set of furniture models
  (45 categories). The dashboard draws with the same models as the studio, so the same
  sofa is the same sofa in both apps.
- **`packages/plan-bridge`** — the conversion between the two schemas (metres ↔
  millimetres, the furniture / flooring type tables, walls and openings, and the
  rotation sign). Round-tripping a home through it is exact: rooms, walls, doors,
  windows, slides and furniture all come back equal.
- **`packages/agent-core`** — the design rules of `design-domain` packaged as tools an
  agent can call (`design_inspect` / `design_autolayout` / `design_fix` /
  `design_style` / `design_schemes` / `design_quote` / `design_shot_prompt`). They take
  a live home, run the design rules on it, and hand the result back in the shape it
  came in.

The rotation sign is the one seam worth spelling out: both apps put the back of a
piece of furniture towards −z, but the studio rotates by `−rot` and the dashboard by
`+rot`. The bridge negates on the way across; without it every piece in the home would
be mirrored.

Three flows tie the apps together:

1. **Agent → home.** `design_autolayout` over MCP rewrites the plan file; an open
   dashboard page updates over SSE, and `undo_floor_plan_edit` puts it back.
2. **Home → studio.** `GET /api/live-home` reads the dashboard's home (and the live
   state of its lights and air conditioners) and converts it to the design layer;
   "File ▾ → Import the real home" opens it in the workbench.
3. **Studio → home.** "File ▾ → Write back to the real home" converts the current design
   back into the live-home schema (`designToLive`, with the current home as the base so
   the device layer comes back untouched) and writes it into the same file. The
   agent-server watches that file, so an open dashboard reloads itself — measured at
   0.4 s from the click to the new furniture count on screen. The button stays grey
   unless the imported real home is the plan being edited: overwriting someone's home
   with an unrelated layout should not be one stray click away.

The same menu carries an **auto-sync** switch. Turned on, every committed change is
written back to the real home on its own (debounced 0.6 s, so a drag is one write);
turned off — the default — nothing leaves the workbench until you press the button.
It refuses to push unless the plan on screen is the imported real home, because
pushing any other layout would overwrite it.

One trap worth naming: the id of the imported plan is generated on the fly
(`live-home`, then `live-home-2` for the second import). Testing `plan.id ===
'live-home'` therefore greys out the write-back button after the second import.
The studio remembers the id the last import produced instead (`markLivePlan()`), and
both the write-back button and the auto-sync switch ask that question.

## One home, one port

Running the three apps meant three terminals, three addresses and a rule about which
one to restart after a change. `apps/house` removes that: **one process, one port**,
with the three apps behind it.

| path | owner | why there |
|---|---|---|
| `/` and the studio's own `/api/*` | `apps/studio` | the workbench page and its endpoints |
| `/house/*` | `apps/dashboard` (served by the agent app) | the dashboard's assets are relative, so it works under any prefix |
| `/plan.json`, `/events`, `/render-result`, `/plan/reset`, `/state`, `/mcp`, `/guide`, `/instructions`, `/openapi.json`, `/do/*`, `/api/tools`, `/api/<tool>` | `apps/agent-server` | the dashboard page uses **absolute** paths — `fetch('/plan.json')`, `EventSource('/events')` — so the dynamic endpoints have to stay at the root |

The split is decided by `agent.owns(pathname)`: the agent app claims its own paths and
the `/house/` prefix, everything else falls through to the studio handler. The two
`/api/*` families do not overlap — the agent only answers for the 17 tool names.

Both halves must point at **one** home file. The service sets `FLOORPLAN_LIVE_HOME`
to the file it manages, so the studio (which reads the real home through that
variable) and the agent (which owns the file) can never disagree about which home is
being edited.

Two seams are worth knowing when working on this:

- `createAppHandler()` in the studio and `createAgentApp()` in the agent-server both
  hand back a plain request handler, so the family service can route instead of
  proxying. Neither app needs to know it is embedded — but the agent app must not
  `process.exit()` when it fails to start: that would take the whole service down.
- `createAgentApp()` only overrides the fields it is given. A default of `port: 7419`
  would overwrite the `--port 0` parsed from the command line, and the test server
  would collide with a real one.

## Integration boundaries

Two frozen globals are the only supported entry points. Feature modules must never
touch editor internals.

- `window.FloorplanCore.api` — business read/write (plans, snapshot, metrics,
  edit operations, language, toast, and the design-play methods
  `inspect` / `listStyles` / `applyStyle` / `autoLayout` / `fixIssues` /
  `focusFurniture`), plus the photo-plan methods
  `setBackdrop` / `getBackdrop` / `registerPlanFromSpec` / `applyBundle` /
  `getPhotoSpec`. Consumed by `app-shell.js`, `play-panel.js`, `photo-plan.js`
  and plugins. `getMetrics()` now reports `inspectScore` / `criticalIssues` / `issueCount`;
  `overlapCount` is taken from the inspection report so the challenge panel
  and the play panel can never disagree about the same layout.
- `window.FloorplanCore.view` — render bridge for `scene3d.js` (live state proxy,
  geometry constants, `select` / `snap` / `commit`, `tr` / `nm`).
- `window.FloorplanCore.plugins` — runtime registration of furniture types and materials.
- `window.View3D` — 3D control surface (`enter` / `exit` / `sync` / `shot` /
  `groundAt` / `flyToRoom` / `walking` / `reload` / `available`), the presentation layer
  (`cinema` / `shotTo` / `setMood` / `shot2x` / `getMood`), the device switches
  (`toggleDevice` / `setDevice` / `deviceState` / `isDevice` / `devices`), diagnostics
  (`debug()` for the transition state machine and live light values, `pickAt(x, y)` for
  hit-testing without guessing pixels, `probe(x, y)` for "what mesh is at this pixel",
  `actorState(fid)` for "did the switch actually change the material"), and the
  model-export trio `modelFile(format)` / `modelStats()` / `formats`. `modelFile` returns
  `{blob, name, stats}` and never downloads by itself, so the menu and any automation
  share one pipeline.

> **Legacy compatibility.** Before the refactor `FloorplanCore` was flat, so old
> scripts call `FloorplanCore.getSnapshot()`. Every `.api` member is now also spread
> onto the top level (`...CORE_API`), so both call styles keep working and resolve
> to the *same* function references. New code should use `.api.*` explicitly — the
> flat aliases are a transition bridge, not a second API.

`scene3d.js` throws if `FloorplanCore.view` is missing, so `index.html` must load
`editor.mjs` first.

### 3D layering

`view3d/kit.mjs` holds everything needed to *model* a piece of furniture — the material
cache, floor textures, primitive builders (`box` / `rbox` / `cyl` / `lathe` / `rod` /
`tube` / `blob` / `ring` / `shell`) and reusable parts (handles, cabinet fronts, vases,
lamps, plates). It contains no state machine: each export is "give it dimensions and a
colour, get a mesh back".

`render/devices.mjs` sits beside it and holds only data: which furniture types are
switches, which `kind` of animation they use, and the on / off wording. No three.js, no
DOM — so `test/devices.test.mjs` runs it in Node.

`scene3d.js` keeps only the scene orchestration — renderer lifecycle, camera poses and
transitions, building assembly, picking, walk mode, device switching, the frame loop. It
injects three things into the kit after the renderer exists:

| Injection | Why |
| --- | --- |
| `bindRenderer(renderer)` | floor textures read `capabilities.getMaxAnisotropy()` |
| `setEnvMap(tex)` | PMREM environment map, attached to metallic / glossy materials |
| `setEnvIntensity(k)` | night mode dims every reflective material at once |

Keep it that way: anything that only *builds geometry* belongs in the kit; anything that
reads or writes scene state belongs in `scene3d.js`.

### Scene bar, mood lighting and render mode

Everything that made the 3D view look good — night lighting, the sun slider, cut-away
walls, PNG export — used to live behind `More ▾`. The first screen therefore showed a
static oblique doll's house, which read as "a sandbox you can only look at". The scene
bar puts the three highest-frequency actions back on the canvas:

| Control | Data source | Notes |
| --- | --- | --- |
| Camera presets | `ROOMS`, top four by polygon area, plus "Whole" | Generated at runtime, never hard-coded room names |
| Lighting moods | `MOODS` (`dawn / noon / dusk / night`) | Each entry carries hour, sky gradient, fog, hemisphere colours, exposure, fill intensity, ceiling glow and lamp intensity |
| Render | `cinema()` + `shot2x()` | Hides every panel, starts a slow orbit, exports at 2× |

Design decisions worth keeping:

- **A mood is more than a sun angle.** Interior walls receive no direct light; they are
  lit entirely by the hemisphere light. Changing only `sun.color` leaves noon and dusk
  looking identical, so `applyLight()` also swaps `hemi.color` / `groundColor` and the
  exposure. Two more knobs are mood-owned, because they decide whether "night" reads as
  night at all: `ceil` (the ceiling's fake bounce light) and `lamp` (per-room point lights).
- **Ceilings and room lights are what actually break night.** Measured on the default
  living room, a night interior used to sit at brightness 157 against noon's 188 — a 17%
  difference, i.e. daylight with a blue window. The culprits were a constant ceiling
  emissive (`.42`) that no light setting could darken and room point lights of `4.2`
  parked 0.25 m under the ceiling, which blew out the slab. Now the ceiling glow is
  per-mood (`.08` at night) and the lamps hang 0.75 m below the ceiling at `1.25`.
  Same room, same camera: **night 106 vs noon 188**, and toggling the floor lamp moves it
  by +28 instead of +7.
- **Eye-level presets stand in a *corner*, not the centre.** Centred eye-level views have
  four equidistant walls and no depth — they look like CCTV. A corner position aimed at
  the opposite corner gives foreground furniture plus a far wall.
- **The corner has to be the empty one *and* the busy one.** Wardrobes and counters are
  placed against walls, so a fixed "16% in from the left" point can land *inside* a
  cabinet: the camera ends up inside a mesh, the interior face is back-facing, and half
  the frame goes black (reproduced on the kitchen preset — the probe reported a mesh
  0.5 m from the lens). `roomEyePose()` therefore scores all four corners and picks the
  one that is genuinely inside the room polygon, clear of furniture, **and** sees the most
  furniture. Clearance alone is not enough: the emptiest corner of a living room is the
  one against the TV wall, which produces a photo of the sofa's back and nothing else.
- **The room lens is 64°, not 56°.** A sofa faces the TV, so they sit on opposite walls;
  at 56° vertical (≈ 74° horizontal at 16:10 — the number the frustum test uses) you can
  stand in one of the two free corners and still lose one of them. 64° is roughly a 24 mm
  lens, the usual choice for interior stills, and it fits both without visible distortion.
- **Only furniture inside the room counts.** Scoring by "how much stuff is in the
  frustum" without that filter made the kitchen preset turn toward the dining table
  (six pieces, bigger total area) and leave its own counters at the edge of the frame.
- **`cineFov()` compensates for portrait screens.** `PerspectiveCamera.fov` is vertical;
  on a 390×844 phone the same 50° leaves a 24° horizontal field, so the render shows one
  wall. Portrait scales the angle up inversely, capped at 86°.
- **`shot2x()` resizes the drawing buffer, not the CSS box** (`setSize(w*2, h*2, false)`),
  renders once, grabs `toDataURL`, then restores. `preserveDrawingBuffer` is already on.
- **Immersive mode is CSS-only** (`body.cinema`): every panel is `display:none` and
  `#stage` is re-placed to `grid-area: 1/1/-1/-1`. No JS layout math, so it cannot drift
  out of sync with the grid. `ui-tests` assert that each panel is actually in that list.

Two bugs this work uncovered, both now covered by `test/ui-contract.test.mjs`:

- `ceilMat` was briefly created with `side: DoubleSide`. Ceilings face down, so from above
  they were invisible; double-siding turned the whole flat into one white slab that hid
  all 47 pieces of furniture. Ceilings must stay single-sided.
- The `TAP` constant (the tap-vs-drag threshold, used in two places) had been dropped in
  an earlier refactor. `node --check` passes and no unit test touches the WebGL layer, so
  clicking furniture and doors threw `ReferenceError` silently for a while. The UI
  contract test now compares every `$('#id')` in `scene3d.js` against `index.html` and
  checks the `View3D` / `CORE_API` method names the scene calls by string.

Furniture recolouring uses one palette, `FABRIC_SWATCHES` in `render/color.mjs`, shared by
the 3D floating bar and the 2D property panel — otherwise the two surfaces drift and the
same sofa offers different colours depending on where you select it.

### Device interaction (switches in the 3D scene)

A plan you can only look at is a sandbox. The 3D scene therefore treats appliances, lamps
and cabinet doors as switches: double-click one (or use the `⏻` button on the floating
bar) and it reacts.

`src/client/render/devices.mjs` is the single source of truth for *what can be toggled*.
It is plain data — no three.js, no DOM — so the server, the CLI and the tests read the
same table:

| `kind` | Effect | Used by |
| --- | --- | --- |
| `screen` | Panel lights up, procedural scenery texture swapped in | TV |
| `lamp` | Shade / bulb goes emissive **and** the fixture gets its own `PointLight` | Floor lamp |
| `door` | Panels swing ~19°, interior light strip turns on | Fridge, wardrobe, cabinet, shoe cabinet, dresser, oven column, dishwasher |
| `drum` | Drum mesh spins every frame while on | Washer, dryer |
| `flap` | Louvres tilt down, status LED lights | Floor AC, wall AC, purifier |
| `flame` | Four cones become visible and flicker | Gas hob |
| `faucet` | Water column becomes visible | Kitchen sink |

Design decisions worth keeping:

- **Parts are marked at build time, not looked up by name.** Models tag the meshes they
  own with `actor(mesh, 'lamp' | 'screen' | 'door' | 'inner' | 'drum' | 'panel' | 'flap' |
  'flame' | 'water')`. `paintDevice()` then collects them with `actorsOf(g, kind)` and
  only touches those meshes, never the whole piece of furniture. `fronts()` in
  `view3d/kit.mjs` marks every cabinet panel, so all six cabinet-like types became
  openable without touching their models.
- **Materials must be cloned per instance.** `mat()` is a global cache keyed by
  colour + options. Without `material.clone()` in `prepareActors()`, switching on one floor
  lamp lights up every lamp in the flat. `prepareActors()` also snapshots the initial
  emissive / opacity / rotation into `userData.base` so "off" restores exactly, instead of
  guessing `0`.
- **Switch state is not design state.** `deviceOn` is a `Map<fid, boolean>` inside
  `scene3d.js`; it is deliberately *not* written into `state`. Turning on a TV is part of
  viewing the flat, not a change to the plan — it must not push an undo entry, mark the
  project dirty, or travel to another device. What it *must* do is survive a rebuild:
  resizing furniture, undoing, or switching plans recreates every mesh, so `buildFurn()`
  ends with `restoreDevices()`, which replays the map onto the new geometry.
- **Double-click is the gesture, single click still selects.** Dragging furniture in 3D
  exists, so a single click must stay a selection. The listener sits on the canvas next to
  the existing tap handler and only fires when `!anim && opt.mode === 'orbit'`.
- **The selection box is hidden in immersive mode.** `updateSel()` keys on
  `opt.cine ? '' : selection`, so the orange `BoxHelper` never ends up in an exported
  image.

`test/devices.test.mjs` guards the part that actually breaks: a device that is listed but
cannot be placed, or listed without a modelling `case` in `scene3d.js` (it would render as
a grey box and the switch would do nothing). It also asserts that every `kind` has a
`paintDevice` branch and that some mesh is actually marked with each actor tag.

### Mounted furniture (TV on a TV stand)

Some items do not stand on the floor. A wall-mounted TV belongs on the TV stand, but the
generic placement search steps through a 240 mm grid and scores by a distance *range*, so
it always ended up a few hundred millimetres beside the cabinet — visibly "floating next
to the TV stand" in both 2D and 3D.

`MOUNT_ON` in `play.mjs` fixes the geometry instead of searching for it: for `tv`, the
candidate set is the centre of every placed `tvstand`, pushed back by
`(stand.d - tv.d) / 2 - 20` along the stand's back vector, keeping the stand's rotation.
Overlap is legal because `tvstand|tv` is in `BUILTIN_PAIRS`, exactly like
`counter|ksink` — otherwise the inspector would flag the default plan for "furniture
overlap" and the score would drop from 100. The built-in three-bedroom layout gets the
same treatment by hand in `default-furniture.mjs`.

## Design play layer

`packages/design-domain/src/play.mjs` is the single source of truth for every
one-tap feature. It has no DOM dependency and never mutates its inputs, so the
same rules run in three places:

| Consumer | Entry | Role |
| --- | --- | --- |
| Browser | `FloorplanCore.api.inspect / listStyles / applyStyle / autoLayout / fixIssues / setAnnot` | play panel + challenge metrics |
| Server | `GET /api/play/styles`, `POST /api/play` (`inspect` / `style` / `auto` / `fix` / `report` / `from-spec` / `schemes` / `shot-prompt` / `schedule` / `share`) | Agent / Skill without a browser |
| CLI | `skills/floorplan-studio/scripts/play.mjs` | zero-dependency Node, reads / writes snapshot JSON |

Inspection rules are `overlap`, `door`, `window`, `outside` and `aisle`.
Embedded pairs (`counter` × `ksink` / `stove` / `dishwasher`) and underlays
(`rug`, `baycushion`) are exempt from overlap; rooms under 6 m² use a looser
aisle threshold so a normal bathroom is not flagged. Every issue carries
`at` (mm coordinates) and `furnitureIds`, which the panel uses with
`focusFurniture()` to centre the 2D view on the offending item.

`autoLayout()` takes furniture from `ROOM_TEMPLATES` in priority order (large
pieces first) and scores every legal candidate instead of taking the first free
slot. Candidates are wall-sliding samples for wall-mounted types (`WALL_TYPES`)
and an interior grid for free-standing ones; `fits()` rejects anything that
leaves the room polygon, collides with another item (60 mm pad, embedded pairs
and underlays exempt), sits in an opening zone or blocks a window. Scoring adds
a wall-contact bonus, a centring term, and the `RELATIONS` table: bed ↔
nightstand, sofa ↔ coffee table ↔ TV unit, table ↔ chairs, sink / hob on the
counter, plants and lamps in corners. Placement stops at the room occupancy cap
(`areaCap`, default `DEFAULT_AREA_CAP` = 55%) so auto-furnish never creates an
`aisle` warning.

### Three schemes from one brief

`schemes.mjs` does not carry a second placement engine. It passes two knobs to
`autoLayout` — `templates` (a per-room-kind item list) and `areaCap` — and runs
it three times:

| Scheme | Levers | Expected signature |
| --- | --- | --- |
| A 隐形收纳优先 | denser storage list, `areaCap 0.62` | most cabinet area, fewest decor items |
| B 动线通透优先 | minimal list, `areaCap 0.40` | fewest pieces, widest circulation |
| C 采光生活感优先 | decor + plants, `areaCap 0.52` | most decor, no tall unit on window walls |

Every scheme is re-inspected with `inspectPlan`, so the panel can show
furniture count / cabinet area / inspection score beside each thumbnail, and the
written trade-offs (`layout` / `storage` / `flow` / `light`) are derived from the
result rather than hard-coded — a different floor plan does not make them lie.
`scheme-panel.js` renders the thumbnails (room polygons + furniture rects, in one
neutral paper palette so the three are compared on layout, not colour) and
applies a scheme through `applyBundle({snapshot})`, i.e. one undoable `replace()`.

### Schedule & quotation (`schedule.mjs`)

The three questions a client asks first — how big, what flooring, how much — used
to live only inside the editor's property panel (`overviewPanel()`), so they were
visible in a browser and invisible everywhere else. The arithmetic now sits in the
domain layer and every consumer reads the same numbers:

| Consumer | Entry |
| --- | --- |
| Browser | `FloorplanCore.api.getSchedule()` → the "方案清单" card (`schedule-panel.js`) |
| Server | `POST /api/play` `{action:'schedule', state, format:'markdown'\|'csv'}` |
| CLI | `play.mjs schedule [--format md\|csv] [--out file]` |

Conventions, kept identical to the old property panel so no number moves:

- area comes from the room polygon in mm, converted to m² (`/ 1e6`);
- net floor area counts only `counted !== false` rooms (bay windows excluded),
  while flooring cost covers every room because a bay window is still floored;
- cost = `area × material price × 1.05` (5 % waste), summed **before** rounding —
  rounding per room and summing afterwards drifts by a few yuan and clients notice;
- wall area = polygon perimeter × 2.8 m ceiling, openings not deducted;
- furniture is attributed to a room by its centre point, and underlays (`rug`,
  `baycushion`) do not count as "furnished" — same rule as the inspection report.

`scheduleToMarkdown()` produces the one-pager a client can read in WeChat or a
post; `scheduleToCsv()` opens in Excel. Both escape quotes and commas, so a room
named `客,厅` does not shift a column.

### Share card (`share.mjs`)

The score, the area, the cost, the style and the drawing all existed, but a
client only ever saw them as separate panels. The share card is the last mile:
one vertical PNG you can send to a client or post to social media.

The data lives in the domain layer and reads the *same* functions as everything
else — `inspectPlan()` for the score, `buildSchedule()` for area and cost — so a
card can never disagree with the panel it came from:

| Consumer | Entry |
| --- | --- |
| Browser | `share-card.js` → the "分享卡" card; renders the PNG with canvas |
| Server | `POST /api/play` `{action:'share', state, lang, author}` |
| CLI | `play.mjs share [--format md\|json] [--lang zh\|en] [--author name]` |

The browser card is 1080 × 1440 (3:4 vertical). It draws the plan through
`api.planCanvas()` — the same rasteriser as "导出图片" — so the drawing in the
card is the drawing on screen, not a second implementation. The server and the
CLI return the data and the share text; neither draws.

### Shot → photoreal prompt (`ai-shot.mjs`)

Realtime WebGL has no true reflections or GI, so the last mile is: freeze a
camera, hand the frame to an image model, and compare the result. The rules live
in a pure module so the browser, the server and the CLI all produce the same
text.

* `frame({pose, furniture, rooms, doors, wins, fovH, onlyRoom})` projects every
  item into camera space and buckets it into 左/中/右 × 前景/中景/远景 using the
  horizontal FOV. `onlyRoom` matters: a camera frustum is a mathematical sector
  that does not know about walls, so without it the prompt describes the
  neighbour room's bed as if it were in frame.
* `prompt()` assembles: shot header → composition lock (eye height, FOV, aspect)
  → structure (walls / openings with clear widths) → itemised furniture with
  real mm dimensions → materials (style swatches mapped to Chinese colour names,
  per-room floor materials) → light (mood + hour) → "do not" list, including an
  explicit no-zoom / keep-proportions clause (models love to reframe, which
  breaks the slider comparison).
* `shots()` returns the suggested camera list (overview + four largest rooms) for
  callers without a 3D scene.

`scene3d.js` owns the camera side: `shotInfo(kind)` converts a pose to plan-mm
eye/look plus FOV metadata, `capture(kind, {width, height, fovH})` renders one
off-screen frame at that aspect (default 1600×800, i.e. 2:1) and returns a
dataURL, restoring the user's camera in a `finally`. `shotPose('camera')` adds a
free camera so a hand-orbited angle can be frozen too.

`ai-compare.js` stores base/AI pairs in IndexedDB (`floorplan-ai-shots`, key
`<planId>:<shotId>`) — several hundred KB of dataURL each would evict the plan
autosave if it went into localStorage. The comparison itself is a `clip-path`
inset controlled by a CSS custom property, so both images keep identical scale;
`compose()` returns the merged PNG (also used by automation, which must not
trigger a real download) and `window.AICompare` exposes the panel for scripts.

### Construction annotations (2D)

`ui.layers.annot` adds a third dimension pass on top of the plan's own dimension
chains: every furniture item gets its finished-face `w×d`, doors / sliders /
windows get clear widths, and `bed / sofa / cornersofa / tvstand / table` also
get the shortest wall gap (measured from the four rotated side midpoints, not
from the centre — a 2 m sofa standing against a wall is not "1 m from the wall").
Labels are sized in screen space (`1/view.s`) and re-rendered on zoom, and the
export path clones the SVG, so "Export image" produces the annotated drawing.

## Photo → plan layer

`applyStyle()` only rewrites `color` and `rooms[].mat`. `fixIssues()` re-inspects
up to four passes; for each conflict it picks the smaller item and calls
`findFreeSpot()`, a spiral search (80 mm rings, up to ~3.8 m) for the nearest
position that stays inside a room, clears every door / window zone and does not
touch other furniture. Free positions are rounded back to integer mm and the
item is only moved when a legal spot exists — the result never lowers the score
and never pushes furniture out of the plan; a genuinely full room is reported as
unfixable instead of silently doing nothing.

> All play writes go through `replace()` in the editor, so one undo restores
> the previous layout. The Skill's `--out` snapshots are ordinary plan JSON
> and can be opened with "More → Import plan".

## Photo → plan layer

`packages/design-domain/src/photo-plan.mjs` is the geometry rule layer: it takes a
`spec` (room rectangles in image pixels + `mmPerPx`) and turns it into exact geometry.
Room detection is **not** left to the user alone — `photo-vision.mjs` is an offline,
dependency-free detector that runs in the browser, and an optional server-side VLM
proxy can refine the result (see below). Every path converges on the same
`validateSpec()` → `buildPlanFromSpec()`, so raw model output never reaches the editor.

| Consumer | Entry | Role |
| --- | --- | --- |
| Browser | `photo-plan.js` → `detectRooms()` → `core.registerPlanFromSpec(spec)` | guided 3 steps: add photo / check rooms / generate |
| Server | `POST /api/play` `{action:'from-spec', spec, styleId}` | same rules over HTTP, returns `bundle` |
| CLI | `play.mjs from-spec --spec <path>` | Agent gives a photo-derived spec, gets an importable bundle |
| VLM (optional) | `POST /api/vision` → `parseSpecFromText()` | model suggests room names / rects, validated before use |

The `spec` holds room rectangles (or polygons) in **image pixels** plus `mmPerPx`
(`mmPerPixelFromReference(p1, p2, actualMm)`). `buildPlanFromSpec()` scales to mm,
derives walls from shared room edges (`wallsFromRooms()`, shared edge → `n`, unique → `e`),
builds outer dimension chains (`dimChainsFromRooms()`), computes `EXTENT`, and sets
`defaultFurniture: []` on purpose — a photo plan must never inherit the built-in
three-bedroom layout. `validateSpec()` is shared by the UI and the API so bad data is
rejected before any state is touched.

Generated plans are registered with `upsertPlan()` in `core/plan-registry.mjs`
(re-generating the same spec replaces the definition). The underlay lives only in
editor memory (`ui.backdrop` + `photoBackdrops` keyed by plan id), never in the
snapshot — a multi-megabyte dataURL would blow through `localStorage`. Export writes
a bundle `{ __plan, snapshot, backdrop }`; `applyBundle()` re-registers the plan
before `replace()`, otherwise `fixState()` would fall back to the built-in rooms.
Switching plans restores / clears the underlay, so a photo never stays on someone
else's floor plan.

| Detail | Rule |
| --- | --- |
| Underlay alignment | image `<image x=0 y=0>` sized `width × mmPerPx`; room rects use the same scale |
| Large images | downscaled to ≤ 2400 px / JPEG before entering SVG; `mmPerPx` is then re-calibrated |
| Sanitising | `sanitizeBackdrop()` accepts only `data:image/(png\|jpeg\|webp\|gif);base64,` |
| Bundle | `--out` of `from-spec` and "Export plan JSON" both produce the same shape |

### Auto-detection (offline, default)

`photo-vision.mjs` treats the bitmap as a binary signal, not a CV model:
RGBA → grayscale → Otsu threshold → `pruneSpecks()` → longest dark runs per
row / column → NMS wall peaks → **two-direction interval scan** → shell filter →
no-wall merge pass. No network, no upload, no dependency, so the workbench
works without any key.

`pruneSpecks()` drops connected components that are small in both directions and
roughly square — room labels, dimension numbers, furniture icons — while keeping
long thin pieces, so a 1.1 m wall stub cut by a door is not mistaken for noise.
The two scan directions matter: scanning by column interval alone slices a room
that spans two columns, and only finds walls that cover the whole interval.
Scanning the same grid both ways yields both the sliced pieces and the whole
frame; the de-duplication step keeps the larger box and drops what it contains.
A candidate may leave exactly one edge without ink (open-plan living rooms), but
never two, and such boxes are only accepted when they do not overlap an already
closed room.

Wall lines alone produce rectangles drawn by dimension chains outside the
building; `spansAll()` finds the lines that run across the whole image (the outer
shell) and boxes with less than 80% of their area inside it are discarded. Lastly
adjacent boxes whose shared seam has no ink (`bridged < 0.55 && solid < 0.5`) are
merged back, so an open living/dining pair is not reported twice.

Door openings are detected as well: along each wall line, a gap of 3–17% of the
image with solid ink on both sides is an opening. `photo-plan.js` converts them to
`DOORS` (only 550–1800 mm widths, swinging toward the nearest room centre), which
feeds the 3D door leaves, the `door` inspection rule and the auto-fix keep-out
zones — a photo plan without doors could never trip a "blocks a door" warning.

`bridgedDarkRun()` is the important detail: a 70 px door gap splits a real wall into
110 px + 200 px segments, both below the 28%-of-width threshold. It allows a few
bounded breaks but requires the bridged span to stay ≥55% solid ink, which keeps
dotted text strokes from becoming phantom walls. Without it the sample plan lost an
entire room (2 detected instead of 3).

A single Otsu threshold is not enough for real photos: faded scans sit at grey 175
and disappear under a low cutoff, while shadows bloom into fake walls under a high
one. `detectRooms()` therefore tries `[otsu, otsu-30, otsu+60, 200]` (clamped to
96–210; `opt.thresholds` forces a list) and keeps the best — converging early when
confidence ≥0.8 and at least two rooms were found. The quality score is
`(0.4 + avgCoverage) × (0.55 + 0.45 × min(1, coveredArea / 45%)) + 0.05 × min(rooms, 6)`
rather than `rooms.length × coverage`: a pass that shatters one room into three gets
no reward for the extra boxes. Surviving boxes are de-duplicated with `iou()` at
`dedupeIou = 0.62`, so a box nested in another (or found twice by two thresholds) is
not double-counted. `roomsToSpec()` names rooms by descending area with the common
Chinese combination (`客厅 → 主卧 → 次卧 → 厨房 → 卫生间`), promotes elongated
low-share boxes to `过道` and very small ones (<8% share) to `卫生间` — suggestions
only; step 2 exposes every box for rename / delete / drag and explicitly asks the
user to verify against the drawing.

Scale comes from one number — "how many metres wide is the home?" — via
`estimateScale(outerWidthPx, totalWidthMm)`. Two-point calibration stays available
under "advanced" for drawings with a printed dimension line.

### Optional VLM channel (MiniMax, local-only by default)

`apps/studio/src/server/vision.mjs` proxies an OpenAI-compatible vision request so
the API key never reaches the browser. MiniMax's current (2026-11) OpenAI-compatible
endpoint is `https://api.minimaxi.com/v1/chat/completions`; image input is supported
by `MiniMax-M3` / `MiniMax-M3.1-Flash` through `image_url` blocks. The older
`MiniMax-VL-01` model and `*.chat` host are no longer in the model list.

| Env | Default | Purpose |
| --- | --- | --- |
| `FLOORPLAN_VLM_API_KEY` | — | explicit key; takes precedence and is **not** flagged `local` |
| `FLOORPLAN_VLM_LOCAL` | unset | `1` unlocks the dev machine's `MINIMAX_API_KEY` / `MINIMAX_API_BASE` |
| `FLOORPLAN_VLM_PROVIDER` | `minimax` | `minimax` / `openai` (label + defaults only) |
| `FLOORPLAN_VLM_BASE_URL` | `MINIMAX_API_BASE` or `https://api.minimaxi.com/v1` | any compatible endpoint |
| `FLOORPLAN_VLM_MODEL` | `MiniMax-M3.1-Flash` | `MiniMax-M3` also works |
| `FLOORPLAN_VLM_PATH` | `/chat/completions` | override for dedicated / proxy endpoints |

The dev machine's `MINIMAX_API_KEY` is **never** picked up implicitly. It is only
read when `FLOORPLAN_VLM_LOCAL=1`, which `npm run start:local`
(`scripts/start-local-ai.mjs`) sets for that one process: it extracts the credential
from `~/.zshenv` in memory, prints only "enabled", and spawns `npm start`. A plain
`npm start` — the deployment path — ignores those variables entirely, so a shared
host that happens to carry a same-named env var still reports `configured:false`
and returns 503. Without an explicitly configured key, offline detection remains the
primary path. Keys live only in the server process, never in the repo.

`GET /api/vision/status` returns only `{configured, provider, label, model, local, hint, setup}`
— no key, no internal base URL. `local:true` tells the UI to tag the button
"仅本地 / local only". `setup` is the machine-readable form of the setup guide
(`envExample`, `localCommand`, `statusPath`, `cautions`): the server publishes facts,
the browser owns the wording, so `photo-plan.js` can render a copy-paste block
without the two drifting apart. Example values are placeholders only — never a key.
`POST /api/vision` sends `{image(dataURL), width,
height, totalWidthM}`, builds the multimodal message, parses markdown-wrapped JSON
with `parseSpecFromText()`, normalises reversed rects / unknown materials /
`mmPerPx:null`, and validates with the same `validateSpec()`. Upstream failures keep
a 5xx status but expose a readable message (`error.exposeMessage`).

**Enabling it on a deployment** (a host has no `~/.zshenv`, so this is the only path):

```bash
FLOORPLAN_VLM_API_KEY=<your key>          # required
FLOORPLAN_VLM_BASE_URL=https://api.minimaxi.com/v1   # optional, this is the default
FLOORPLAN_VLM_MODEL=MiniMax-M3.1-Flash               # optional, this is the default
```

Set them in the platform's env-var panel (`docker -e`, systemd `Environment=`, or the
hosting UI), restart, then confirm `"configured": true` on `/api/vision/status`.
`apps/studio/.env.example` mirrors this list for local use:
`cp apps/studio/.env.example apps/studio/.env` then `pnpm start:env`
(`node --env-file=.env`). `.env` stays gitignored; the example file does not, because
it holds placeholders only. When nothing is set the workbench renders the same guide
inline (step ①, `#ppVisionBox`) so the owner of a deployment sees what to fill in
rather than a dead button.

`MiniMax-M3` is sent `thinking:{type:'disabled'}` so `content` contains only JSON;
`MiniMax-M3.1-Flash` cannot disable thinking (400) and gets `reasoning_effort:'low'`
instead, with reasoning split into `reasoning_content`. `parseSpecFromText()` also
strips `<think>` blocks and picks the first parseable JSON object carrying a `rooms`
array, so a chatty model cannot corrupt the spec. Timeout is 60 s.

### 2D ↔ 3D switching

`editor.mjs` queues the last requested view while a transition is in flight
(`pendingView`). Three.js initialisation takes several seconds on software
rasterisers; without the queue, a quick "3D → 2D" click is silently dropped by the
`switching` guard and the editor appears stuck in 3D. The queued view is applied
once `enter()` / `exit()` settles, and a failed `enter()` still clears `busy`,
`m3d` and `pendingView` so WebGL-less devices fall back to 2D.

Two things were making that wait read as a freeze, both fixed:

- `body.busy .seg{pointer-events:none}` used to disable the 2D/3D buttons for the
  whole transition. Clicks could not even reach `pendingView`, so the queue was
  dead code for the most obvious input path. The rule is gone — clicks now queue.
- Nothing was drawn during the wait, so an empty canvas looked identical to a
  crashed renderer. `#busyVeil` (inside `#stage`, `z-index:70`) now shows a spinner
  and "正在准备 3D 场景… / Back to the 2D plan…" for the duration, dismissed in a
  `finally`-style path plus the failure branch.

three.js is served from `apps/studio/vendor/three/` instead of jsDelivr: the 1.27 MB
module took up to 16 s on a cold CDN connection, which left `window.View3D`
`undefined` long enough to look broken. Local files make 3D work offline too. The
vendor folder is a trimmed copy (r160 + the 5 addons actually imported) — adding a
new `three/addons/...` import means copying that file as well.

## Registering a custom furniture type

Runtime plugins extend the library without editing core code. Register through
`FloorplanCore.plugins`, and the item appears in the furniture drawer immediately
(grouped by its `cat`, creating a new group if the name is new).

```js
FloorplanCore.plugins.registerFurnitureType({
  type: 'sauna',            // unique id
  name: '桑拿房',
  w: 2000, d: 1500,         // real size in mm
  color: '#8c3a2a',
  cat: '自定义',            // drawer group
  // optional: 2D plan glyph, (w, d, color) => SVG fragment, centred on origin
  svg: (w, d, c) => `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="${c}"/>`,
  // optional: 3D model, (furnitureItem, ctx) => THREE.Object3D
  build3d: (f, ctx) => {
    const g = new ctx.kit.THREE.Group();
    g.add(new ctx.kit.THREE.Mesh(
      new ctx.kit.THREE.BoxGeometry(ctx.M(f.w), 1.2, ctx.M(f.d)),
      ctx.kit.ceramic({ color: f.color })));
    return g;
  },
});

// then place it like any built-in item
FloorplanCore.api.addFurniture('sauna', 4200, 4200);
```

`ctx.M` converts mm to metres (all 3D units are metres), and `ctx.kit` exposes the
whole modelling toolchain — `kit.THREE` plus every geometry / material helper.
Both fields are optional: omit `svg` and the type falls back to a plain coloured
rectangle; omit `build3d` and the type falls back to a plain box.

## Furniture part programs (Parts DSL)

Hand-written `build3d` code does not scale: every new piece re-implements boxes, handles
and materials, and an LLM writing it guesses at the API. A piece can instead be declared
as a **part program** — a JSON spec of named parts and how they sit:

```js
registerFurnitureType({
  type: 'my-stool', name: '圆凳', w: 380, d: 380, cat: '自定义',
  parts: {
    material: '#b98f66',
    parts: [
      { name: 'seat', shape: 'cyl', r: 190, h: 42, at: [0, 390, 0] },
      { name: 'leg',  shape: 'cyl', r: 16, r2: 22, h: 390, at: [0, 0, 0], repeat: { count: 4, radius: 120 } },
    ],
  },
});
```

Split across two files on purpose:

| File | Role | Runtime |
| --- | --- | --- |
| `core/parts-spec.mjs` | validate / expand / fingerprint — no `three` import | Node + browser |
| `view3d/parts.mjs` | expanded parts → `THREE.Group`, reuses `kit.mjs` | browser only |

`build3d` and `parts` are mutually exclusive: giving both throws at registration time, so
"the spec was ignored" never becomes a debugging session. Full syntax, shape table and
worked examples: [`docs/model-dsl.md`](docs/model-dsl.md).

### Parametric furniture (`core/parts-param.mjs`)

A part program with hard-coded numbers makes exactly one object. Beds come in 1.8 / 1.5 /
1.2 m, sofas in two- and three-seat, wardrobes in 2.0 / 1.2 m — rewriting the spec per
size is busywork, and exactly where an LLM quietly miscalculates.

So a spec may write **expressions** instead of numbers:

```js
parts: {
  height: 620,
  vars: { pillowN: '$w>1400 ? 2 : 1' },
  parts: [
    { name: 'quilt',  shape: 'rbox', size: ['$w-20', 120, '$d*0.62'], at: [0, 600, '$d*0.16'] },
    { name: 'pillow', shape: 'rbox', size: ['$w-300', 120, 380],
      at: [0, 640, '-200'], repeat: { count: '$pillowN', step: [420, 0, 0] } },
  ],
}
```

`$w` / `$d` / `$h` come from the piece's actual placed size; `spec.vars` may add more
(they may reference `$w` and each other, in order). The expression grammar is deliberately
narrow — arithmetic, comparison, `&&` / `||` / `!`, `cond ? a : b` — and is parsed by
a hand-written recursive-descent parser, **not** `eval` or `new Function`: a spec may come
from an LLM or a user, so it must not be able to reach the host.

A small whitelist of pure functions is available — `min` `max` `abs` `floor` `ceil` `round`
`clamp` — because arithmetic alone cannot express "this dimension may not go below X". A
sofa cushion sized `($w-2*$armW-40)/$seats-20` goes negative on a narrow sofa, and every
validator accepts a negative number, so the model just turns into a ghost. `max(60, …)`
fixes it in one line. Namespaced forms (`Math.max`) are deliberately rejected, and so is any
name outside the whitelist.

| File | Role |
| --- | --- |
| `core/parts-param.mjs` | expression parser + evaluator — no `three` import, pure |
| `view3d/parts-kit.mjs` | 34 ready-made parametric specs + the size→furniture factory |
| `view3d/parts-kit-reg.mjs` | registers them into the plugin table — **the only registration path** |
| `view3d/parts-samples.mjs` | finer 2D glyphs for three of them; registers nothing itself |

**Why the kit is a factory, not a catalogue.** The built-in `buildFurniture` switch already
covers every category the kit does — adding the 34 as library entries would double the
furniture list for no gain. What the built-ins cannot do is *change shape with size*: the
built-in bed is "a 1.8 m bed's appearance", so dragging it to 2200 mm just stretches the
mattress while the pillows stay at two. The DSL bed re-segments. So:

- `buildParametric(type, {w, d, …})` → a `state.furniture` entry sized as asked.
- `parametrizeSpec(type, {w, d, h})` → the evaluated spec, no `three` involved.

**One registration path per type.** `registerFurnitureType` throws on a duplicate, and the
caller catches it — so a second registration of the same type produces a single
`already registered` warning and is then silently dropped. That is how `parts-samples.mjs`
once shadowed three kit pieces (side table / floor lamp / bookshelf) with its own
hard-coded specs: the *parametric* versions never took effect, and the only symptom was a
warning that looked harmless. The samples now contribute glyphs only.

**Counts must follow the count.** Declaring `basins: '$w>1100 ? 2 : 1'` and then writing the
parts as fixed `basin` / `basin2` leaves the variable decorative: a single-basin vanity
grows a second basin and a second tap. Size-dependent multiplicity belongs in
`repeat.count`. `test/parts-count.test.mjs` sweeps all 34 pieces over a 9×4 grid of sizes
to catch both that and negative dimensions.

### 3D verification without a browser (`test/parts-three.test.mjs`)

Expanding a spec proves the *description* is well-formed; it says nothing about the
*geometry*. The real failure mode is silent: a `$h` fallback of `0` makes the fridge
`$h-60` become `-60`, and every validator accepts it — the model just collapses.

`test/three-resolver.mjs` maps the bare specifier `three` onto the vendored copy
(`apps/studio/vendor/three/`) through a loader hook, so Node can run the real
`view3d/parts.mjs` build path. The test then asserts every one of the 34 pieces builds a
non-empty `THREE.Group`, has no non-finite vertex, and measures close to `spec.height`.

`View3D.furnitureBox(fid)` exposes the same measurement in the live scene (world-space
bounding box, metres) — comparing "2.24 m" against "2.08 m" is far more reliable than
eyeballing a screenshot.

## One-click photoreal renders (`server/imagegen.mjs`)

The repository already had "freeze a 3D shot → per-piece furniture prompt"
(`ai-shot.mjs`), but the last mile was manual: copy the prompt, switch to another site,
paste, wait, upload the result back. Losing focus at any step wastes the whole prompt.

`POST /api/image` closes that loop: base image + prompt → one call → a photoreal render
that lands on the right half of the comparison board. The 3D freeze frame is passed as
`reference`, which makes it an **image-to-image** request — the composition stays
anchored to the base image instead of the model re-arranging the room.

```bash
curl -X POST http://127.0.0.1:3000/api/image \
  -H 'content-type: application/json' \
  -d '{"prompt":"…","reference":"data:image/jpeg;base64,…","aspectRatio":"2:1"}'
```

| Endpoint | Purpose |
| --- | --- |
| `GET /api/image/status` | `{configured, provider, model, local, hint, setup}` — never the key |
| `POST /api/image` | `{prompt, reference?, aspectRatio?, n?}` → `{images:[{dataUrl}]}` |

**Credential isolation is the same rule as `vision.mjs`, without exception.** The
endpoint is off by default: an online deployment must inject `FLOORPLAN_IMAGE_API_KEY`,
and only `scripts/start-local-ai.mjs` — which sets `FLOORPLAN_IMAGE_LOCAL=1` — falls back
to the local `MINIMAX_API_KEY`. `npm start` never reads the developer's key. When the
service is not configured the UI shows a **copy-pasteable** env-var recipe, never a bare
"disabled".

Two provider-specific traps are handled in `imagegen.mjs`:

- **A partial failure still returns HTTP 200.** `data[]` is inspected item by item;
  anything carrying `error` is reported as a failure rather than counted as a success.
- **The endpoint is not idempotent.** A client-side timeout does not cancel the upstream
  job, and the upstream still bills it — so `requestImage` never retries.

`readImageConfig` also refuses to hand the local MiniMax key to another provider: with
`FLOORPLAN_IMAGE_PROVIDER=sensenova`, `FLOORPLAN_IMAGE_LOCAL=1` is ignored, because a
MiniMax key against SenseNova is a 401 that looks like a misconfiguration.


## 3D model export

`core/mesh-export.mjs` turns a list of baked world-space meshes into OBJ text or a binary
STL — pure functions, unit-tested against hand-written triangles. `scene3d.js` collects
`archUp` (walls, doors, windows) plus `furnG` (furniture), clones each geometry, applies
its world matrix and hands the flat list to the serialiser.

- **GLB** — three's official `GLTFExporter` (vendored), rebuilt from the same list so the
  exporter never deep-clones the scene: door pivots live in `userData` and would form a
  cycle.
- **OBJ** — vertices + normals (`f v//vn`, so Blender opens it smooth), one `o` per mesh,
  names taken from the DSL part name → furniture type → `architecture_12` fallback.
- **STL** — binary, 84 + 50·triangles bytes, per-face normals recomputed from winding.

Units are metres and Y is up, matching the 3D scene; both facts are written into the OBJ
header. Export is only reachable from the 3D view — `modelFile()` throws a readable error
otherwise instead of emitting an empty file.

## Extension rules

1. Add new editor capabilities behind `FloorplanCore`; do not mutate editor globals from feature modules.
2. Add server endpoints under `/api/` and keep storage mutations inside `ProjectStore`.
3. Put reusable rules in a workspace package and add it as a `workspace:*` dependency.
4. Version persisted shapes before making incompatible changes.
5. Keep challenge definitions declarative in `packages/design-domain`; the client evaluator supports `gte`, `lte`, `between`, and `eq`.

## Adding a floor plan

Four routes, none of which require editing core code:

1. `packages/design-domain/src/plan/*.mjs` + `registerPlan()` (may provide a `buildFurniture(uid)` factory)
2. `apps/studio/data/plans/*.json` — the server registers these at boot, and the browser pulls them via `/api/plans`
3. `registerPlan()` at runtime
4. A photo `spec` (auto-detected, AI-refined or hand-traced) → `buildPlanFromSpec()` → `upsertPlan()` (photo workbench or Skill `from-spec`)

Default-layout resolution is a three-step fallback: the `defaultFurniture` static table,
then the `buildFurniture` factory, then an empty room. **Never fall back to the
built-in three-bedroom 46-piece layout** — that would furnish someone else's plan
with this apartment's furniture.

> Walls are drawn on the room's *inner* face and have zero thickness. Room rects use
> net dimensions directly; draw a separate outer line if you need to show wall depth.

## Responsive layout

- `≥1101px` — three columns, side panels collapsible
- `701–1100px` — panels become overlay drawers, tools move to a bottom dock
- `≤700px` — single-row header, short 2D/3D labels
- landscape with height `<480px` — compact mode so the canvas keeps its space

`syncHeaderHeight()` publishes the real header height as CSS var `--header-h` so
drawers can offset themselves. `body.fab-open` is mirrored from `#fab.show` and is
what keeps the toast, the selection toolbar and the dock from overlapping.

Run the app from the workspace root with `pnpm dev` or `pnpm start`;
`pnpm test` and `pnpm check` cover the pure layers.

The JSON store is intentionally dependency-free for local use. Its API boundary can
later be backed by SQLite/PostgreSQL without changing the browser contract.