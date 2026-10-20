# Floorplan Studio architecture

The repository uses a pnpm workspace and separates the runnable studio from shared design rules.

## Layout

```
apps/studio/                    @floorplan/studio — the runnable app
  index.html                    document shell (header / drawers / stage / dock)
  src/server/
    server.mjs                  native Node HTTP, static files + /api routes
    plan-store.mjs              plan registry, loads data/plans/*.json
    project-store.mjs           versioned, atomic JSON project storage
  src/client/
    editor.mjs                  main orchestration layer (state, render, input)
    app-shell.js                cloud projects, auto-save, design challenges
    scene3d.js                  Three.js r160 scene orchestration (~1070 lines)
    view3d/
      kit.mjs                   3D modelling kit: materials + geometry + furniture parts
    styles.css                  all styling, incl. the responsive/mobile layer
    core/
      geometry.mjs              area / perimeter / bbox / point-in-poly  (pure)
      store.mjs                 state + undo/redo + persistence          (pure)
      view.mjs                  2D viewBox transform / zoom / scalebar   (pure)
      i18n.mjs                  zh / zht / en runtime                    (pure)
      plan-registry.mjs         plan / material / furniture sources
      plugin.mjs                runtime registration of new furniture & materials
    render/
      defs.mjs                  SVG <defs> material patterns              (pure)
      furniture-svg.mjs         2D furniture glyphs                       (pure)
      color.mjs                 hex → rgb / shade                        (pure)
  data/plans/*.json             drop-in extra plans (auto-registered)
  test/*.test.mjs               65 tests
packages/design-domain/        @floorplan/design-domain — reusable rules
  src/plan/                     plan definitions, materials, furniture library
  src/challenges.mjs            declarative challenge goals
  src/validate.mjs              snapshot validation
```

Modules marked *(pure)* have no DOM dependency and are unit-tested directly in Node.

## Integration boundaries

Two frozen globals are the only supported entry points. Feature modules must never
touch editor internals.

- `window.FloorplanCore.api` — business read/write (plans, snapshot, metrics,
  edit operations, language, toast). Consumed by `app-shell.js` and plugins.
- `window.FloorplanCore.view` — render bridge for `scene3d.js` (live state proxy,
  geometry constants, `select` / `snap` / `commit`, `tr` / `nm`).
- `window.FloorplanCore.plugins` — runtime registration of furniture types and materials.
- `window.View3D` — 3D control surface (`enter` / `exit` / `sync` / `shot` /
  `groundAt` / `flyToRoom` / `walking` / `reload` / `available`).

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

`scene3d.js` keeps only the scene orchestration — renderer lifecycle, camera poses and
transitions, building assembly, picking, walk mode, the frame loop. It injects three
things into the kit after the renderer exists:

| Injection | Why |
| --- | --- |
| `bindRenderer(renderer)` | floor textures read `capabilities.getMaxAnisotropy()` |
| `setEnvMap(tex)` | PMREM environment map, attached to metallic / glossy materials |
| `setEnvIntensity(k)` | night mode dims every reflective material at once |

Keep it that way: anything that only *builds geometry* belongs in the kit; anything that
reads or writes scene state belongs in `scene3d.js`.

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

## Extension rules

1. Add new editor capabilities behind `FloorplanCore`; do not mutate editor globals from feature modules.
2. Add server endpoints under `/api/` and keep storage mutations inside `ProjectStore`.
3. Put reusable rules in a workspace package and add it as a `workspace:*` dependency.
4. Version persisted shapes before making incompatible changes.
5. Keep challenge definitions declarative in `packages/design-domain`; the client evaluator supports `gte`, `lte`, `between`, and `eq`.

## Adding a floor plan

Three routes, none of which require editing core code:

1. `packages/design-domain/src/plan/*.mjs` + `registerPlan()` (may provide a `buildFurniture(uid)` factory)
2. `apps/studio/data/plans/*.json` — the server registers these at boot, and the browser pulls them via `/api/plans`
3. `registerPlan()` at runtime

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