# Feature-First Structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganize Snapmo into camera, strip, booth, navigation, and shared-UI modules with consistent names and no behavior changes.

**Architecture:** Keep Next.js route entry points in `src/app`, colocate implementation and tests under `src/features`, and retain only truly shared modules under `src/components` and `src/lib`. Split the mixed `captureStrip.ts` and `stripPopup.tsx` implementations at their existing camera-progress, print-development, dialog, and download seams.

**Tech Stack:** Next.js 16, React 19, TypeScript, Node test runner

**Spec:** `docs/superpowers/specs/2026-11-27-feature-first-structure-design.md`

## Global Constraints

- Preserve all routes and user-visible behavior.
- React modules use `PascalCase.tsx`; logic modules use `camelCase.ts`.
- Keep tests beside the implementation they verify.
- Add no dependencies, barrel files, or extra abstraction layers.
- Preserve the user's existing working-tree changes and do not commit.

## Review Focus

- Camera filters must produce the same preview and captured pixels after moving.
- Captured image encoding and portrait cropping must remain unchanged.
- Session redirects must still guard camera and collection routes.
- Printed and downloaded strips must retain slot placement and watermark position.
- All route and dynamic-import paths must resolve in a production build.

---

### Task 1: Shared UI and navigation names

**Files:**
- Move: `src/components/backButton.tsx` → `src/components/ui/BackButton.tsx`
- Move: `src/components/ui/button.tsx` → `src/components/ui/Button.tsx`
- Move: `src/components/ui/accordion.tsx` → `src/components/ui/Accordion.tsx`
- Move: `src/components/shared/footer.tsx` → `src/components/navigation/SiteNavigation.tsx`
- Move: `src/lib/navigation.ts` → `src/components/ui/backButtonNavigation.ts`
- Move: `src/lib/navigation.test.mts` → `src/components/ui/backButtonNavigation.test.mts`
- Modify: all callers of these modules

**Interfaces:**
- Produces: unchanged `BackButton`, `Button`, accordion exports, `SiteNavigation`, `shouldShowBackButton(pathname)`, and `getBackDestination(pathname)` interfaces.

- [ ] Move the files and update their local imports.
- [ ] Update all application imports to the new paths and exact filename casing.
- [ ] Run `npm test` and `npx tsc --noEmit --pretty false`; expect both to pass.

### Task 2: Camera and booth modules

**Files:**
- Move: `src/components/PhotoBooth3D.tsx` → `src/features/booth/PhotoBooth3D.tsx`
- Move: `src/components/cameraCapture.tsx` → `src/features/camera/CameraCapture.tsx`
- Move: `src/app/preview/page.tsx` implementation → `src/features/camera/CameraPreviewDemo.tsx`
- Move: `src/app/strip/camera/page.tsx` implementation → `src/features/camera/CapturePhotoStrip.tsx`
- Move: `src/lib/vintage.ts` → `src/features/camera/cameraFilters.ts`
- Move: `src/lib/vintage.test.mjs` → `src/features/camera/cameraFilters.test.mjs`
- Move: `src/lib/cameraPreview.ts` → `src/features/camera/cameraImage.ts`
- Move: `src/lib/cameraPreview.test.mjs` → `src/features/camera/cameraImage.test.mjs`
- Move: `src/lib/cameraPreview.test.mts` → `src/features/camera/cameraImage.test.mts`
- Create: `src/features/camera/captureProgress.ts`
- Test: `src/features/camera/captureProgress.test.mts`

**Interfaces:**
- Produces: `CameraCapture`, `CameraPreviewDemo`, `CapturePhotoStrip`, filter presets, `applyClassicBooth`, preview-filter and encoding helpers, and `getCaptureSlots(total, photos, running)`.

- [ ] Move the booth and camera implementations and update callers.
- [ ] Rename the filter and image modules without changing their exports or algorithms.
- [ ] Move `getCaptureSlots` and its existing tests from `captureStrip.ts` into `captureProgress.ts`.
- [ ] Leave each affected `page.tsx` as a one-line re-export from its feature module.
- [ ] Run camera tests and TypeScript; expect all to pass.

### Task 3: Strip selection, collection, and download module

**Files:**
- Move: `src/app/strip/page.tsx` implementation → `src/features/strip/SelectPhotoStrip.tsx`
- Move: `src/app/strip/collect/page.tsx` implementation → `src/features/strip/CollectPhotoStrip.tsx`
- Move: `src/components/stripSelector.tsx` → `src/features/strip/StripSelector.tsx`
- Move: `src/components/printSlot.tsx` → `src/features/strip/PhotoStripPrinter.tsx`
- Move: `src/components/stripPopup.tsx` → `src/features/strip/PhotoStripDialog.tsx`
- Create: `src/features/strip/photoStripDownload.ts`
- Create: `src/features/strip/printDevelopment.ts`
- Move: `src/lib/types.ts` → `src/features/strip/stripTemplates.ts`
- Move: `src/lib/stripLayout.ts`, `stripSession.ts`, `stripCarousel.ts`, and `stripWatermark.ts` → `src/features/strip/`
- Move: their tests and `stripPopup.test.mjs` → `src/features/strip/`

**Interfaces:**
- Produces: unchanged strip templates, layout/session/carousel/watermark helpers; `composePhotoStrip(photos, layout)` for PNG creation; and `getPrintDevelopment(ready, index)`.

- [ ] Move selection and collection route implementations, leaving route files as re-exports.
- [ ] Rename the three strip UI modules and update their imports and rendered names.
- [ ] Extract image loading, canvas composition, and PNG creation from the dialog into `photoStripDownload.ts` without changing output.
- [ ] Move `getPrintDevelopment` and its existing test from `captureStrip.ts` into `printDevelopment.ts`, then delete `captureStrip.ts` and its old tests.
- [ ] Move strip logic and tests together, updating all imports.
- [ ] Run strip tests and TypeScript; expect all to pass.

### Task 4: Test discovery and full verification

**Files:**
- Modify: `package.json`

**Interfaces:**
- Consumes: colocated `src/features/*/*.test.mjs`, `src/features/*/*.test.mts`, and shared-module tests.

- [ ] Update `npm test` to include tests under `src/features/*/` and `src/components/*/` as well as any remaining `src/lib/` tests.
- [ ] Run `npm test`; expect 25 tests and zero failures.
- [ ] Run `npm run lint`; expect zero errors and warnings.
- [ ] Run `npx tsc --noEmit --pretty false`; expect exit code 0.
- [ ] Run `npm run build`; expect all existing routes to build.
- [ ] Run `npx --yes knip --reporter compact`; expect no unused or unresolved files, dependencies, or exports.
- [ ] Run `git diff --check`; expect no whitespace errors.
