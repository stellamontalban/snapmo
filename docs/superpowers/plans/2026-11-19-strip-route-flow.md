# Strip Route Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the photo-booth flow into `/strip`, `/strip/camera`, and `/strip/collect` while preserving temporary data across refreshes in the same browser tab.

**Architecture:** A focused `stripSession` module owns validated `sessionStorage` reads and writes. Each App Router page owns one stage and redirects to `/strip` when prerequisites are absent; existing UI components remain presentation/interaction units and report completion to their route.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, browser `sessionStorage`, Node test runner

**Spec:** `docs/superpowers/specs/2026-11-19-strip-route-flow-design.md`

## Global Constraints

- Routes are exactly `/strip`, `/strip/camera`, and `/strip/collect`.
- No customize route or customize action.
- Data lasts only for the current browser-tab session.
- Missing or invalid required data redirects to `/strip`.
- Add no dependency.
- Preserve existing UI and capture/download behavior.

## Review Focus

- Direct navigation to `/strip/camera` without a selected layout redirects to `/strip`.
- Direct navigation to `/strip/collect` without both layout and photos redirects to `/strip`.
- Malformed or stale storage values are rejected rather than crashing a route.
- Retake clears photos but keeps the selected layout before returning to `/strip/camera`.
- Storage quota failures do not navigate to a stage that cannot load its required data.

---

### Task 1: Temporary strip-session data

**Files:**
- Create: `src/lib/stripSession.ts`
- Create: `src/lib/stripSession.test.mts`

**Interfaces:**
- Produces: `saveLayoutId(id: string, storage?: Storage): boolean`, `readLayoutId(storage?: Storage): string | null`, `savePhotos(photos: string[], storage?: Storage): boolean`, `readPhotos(storage?: Storage): string[] | null`, `clearPhotos(storage?: Storage): void`, and `getStripRedirect(stage: "camera" | "collect", layoutId: string | null, photos: string[] | null): "/strip" | null`.
- Storage keys: `snapmo.strip.layout` and `snapmo.strip.photos`.

- [ ] **Step 1: Write failing tests for valid round trips, malformed values, unknown layout IDs, photo clearing, and quota failures**

Use an in-memory `Storage` test double. Assert that known IDs from `STRIP_TEMPLATES` round-trip, invalid JSON and unknown IDs return `null`, only non-empty arrays of image data URLs are accepted, `clearPhotos()` leaves the layout intact, and a throwing `setItem` makes the save function return `false`. Assert `getStripRedirect("camera", null, null)` and incomplete collect inputs return `"/strip"`, while complete prerequisites return `null`.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `NODE_OPTIONS=--disable-warning=MODULE_TYPELESS_PACKAGE_JSON node --test src/lib/stripSession.test.mts`

Expected: FAIL because `stripSession.ts` does not exist.

- [ ] **Step 3: Implement the storage API with an injectable storage boundary**

Export the six functions above and keep pure validation helpers module-local. Optional `storage` parameters default to `window.sessionStorage` inside each function, never at module evaluation. Catch unavailable storage, parse errors, and quota errors; return `false` from failed writes and `null` from invalid reads.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `NODE_OPTIONS=--disable-warning=MODULE_TYPELESS_PACKAGE_JSON node --test src/lib/stripSession.test.mts`

Expected: all strip-session tests pass.

### Task 2: Selection and camera routes

**Files:**
- Modify: `src/app/strip/page.tsx`
- Create: `src/app/strip/camera/page.tsx`
- Modify: `src/components/cameraCapture.tsx`

**Interfaces:**
- Consumes: Task 1 session functions.
- Produces: `/strip` selection navigation and `/strip/camera` capture navigation.
- `CameraCapture` becomes `({ layout, onComplete }: { layout: StripLayout; onComplete: (photos: string[]) => void })`.

- [ ] **Step 1: Reduce `/strip` to layout selection**

On selection, save `layout.id`; only call `router.push("/strip/camera")` after a successful write. Remove the local CAMERA/CUSTOMIZE state machine and its component imports.

- [ ] **Step 2: Add `/strip/camera`**

Read the selected layout after mount, call `getStripRedirect("camera", layoutId, null)`, render `CameraCapture` when valid, and `router.replace("/strip")` when redirected. On completion, save photos and push `/strip/collect` only when the write succeeds.

- [ ] **Step 3: Return capture completion to the route**

Remove `PrintSlot`, `printed`, and `onRetake` from `CameraCapture`; after stopping the stream, call `onComplete(capturedPhotos)`.

- [ ] **Step 4: Run session tests, lint, and TypeScript build**

Run: `NODE_OPTIONS=--disable-warning=MODULE_TYPELESS_PACKAGE_JSON node --test src/lib/stripSession.test.mts`, `npm run lint -- src/app/strip/page.tsx src/app/strip/camera/page.tsx src/components/cameraCapture.tsx`, and `npm run build`.

Expected: tests pass, no lint errors, and the new route appears in build output.

### Task 3: Collect route and customize removal

**Files:**
- Create: `src/app/strip/collect/page.tsx`
- Modify: `src/components/printSlot.tsx`
- Modify: `src/components/stripPopup.tsx`

**Interfaces:**
- Consumes: Task 1 session functions and the selected layout from `STRIP_TEMPLATES`.
- `PrintSlot` becomes `({ photos, layout, onRetake }: Props)`.
- `StripPopup` becomes `({ photos, layout, onClose, onRetake }: Props)`.

- [ ] **Step 1: Add `/strip/collect`**

Read layout and photos after mount; call `getStripRedirect("collect", layoutId, photos)` and redirect to `/strip` when it returns that path. Render `PrintSlot` when valid. Retake calls `clearPhotos()` then `router.push("/strip/camera")`.

- [ ] **Step 2: Remove customize actions**

Remove `onCustomize` from `PrintSlot` and `StripPopup`, remove the Customize button, and keep preview/download/retake behavior unchanged.

- [ ] **Step 3: Run all tests and production verification**

Run: `NODE_OPTIONS=--disable-warning=MODULE_TYPELESS_PACKAGE_JSON node --test src/lib/*.test.mts`, focused lint for every changed file, `git diff --check`, and `npm run build`.

Expected: all tests pass, lint has no new errors, diff check is clean, and build output lists `/strip`, `/strip/camera`, and `/strip/collect` with no customize route.
