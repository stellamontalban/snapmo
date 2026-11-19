# Strip Route Flow Design

## Intent

Make each photo-booth stage independently identifiable and easier to debug by replacing the single state-driven `/strip` screen with distinct URLs.

## Routes

- `/strip` selects the strip layout.
- `/strip/camera` captures the photos.
- `/strip/collect` prints, previews, and downloads the completed strip.
- There is no customize route or customize action for now.

## Navigation and temporary data

- Selecting a layout stores its ID for the current browser tab and navigates to `/strip/camera`.
- Completing capture stores the photo data for the current browser tab and navigates to `/strip/collect`.
- A refresh keeps the current stage working by reading temporary data from `sessionStorage`.
- Opening `/strip/camera` or `/strip/collect` without the data that stage requires redirects to `/strip`.
- Retaking from the collect stage removes captured photos and returns to `/strip/camera` while preserving the selected layout.
- User photos remain local to the current browser tab and are not persisted beyond the tab session.

## Constraints

- Preserve the current selector, camera, print, preview, download, theme, filter, and watermark behavior.
- Remove the customize button and do not add a customize route.
- Add no dependency; use Next.js App Router, React, and browser `sessionStorage`.
- Do not add a visible breadcrumb; the URL itself provides stage separation.
