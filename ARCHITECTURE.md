# Floorplan Studio architecture

The repository uses a pnpm workspace and separates the runnable studio from shared design rules.

- `apps/studio/index.html` is the document shell.
- `apps/studio/src/client/legacy-core.js` owns the 2D editor state, history and SVG renderer. `window.FloorplanCore` is the stable integration boundary.
- `apps/studio/src/client/scene3d.js` owns Three.js rendering and synchronizes with the 2D editor.
- `apps/studio/src/client/app-shell.js` adds cloud projects, auto-save and design challenges.
- `apps/studio/src/server/` owns the HTTP API and versioned, atomic project storage.
- `packages/design-domain/` exports reusable challenge definitions and snapshot validation for other apps and services.

## Extension rules

1. Add new editor capabilities behind `FloorplanCore`; do not mutate editor globals from feature modules.
2. Add server endpoints under `/api/` and keep storage mutations inside `ProjectStore`.
3. Put reusable rules in a workspace package and add it as a `workspace:*` dependency.
4. Version persisted shapes before making incompatible changes.
5. Keep challenge definitions declarative in `packages/design-domain`; the client evaluator supports `gte`, `lte`, `between`, and `eq`.

Run the app from the workspace root with `pnpm dev` or `pnpm start`.

The JSON store is intentionally dependency-free for local use. Its API boundary can later be backed by SQLite/PostgreSQL without changing the browser contract.
