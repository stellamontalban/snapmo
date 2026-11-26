# Feature-First Project Structure

## Intent

Make Snapmo easier to navigate by keeping files that change together in the same feature folder. A developer looking for camera work should find camera capture, filters, image processing, ratios, and tests together; the strip collection and download path should be equally direct.

## Structure

```text
src/
├── app/                         # Next.js route entry points
├── features/
│   ├── booth/
│   │   └── PhotoBooth3D.tsx
│   ├── camera/
│   │   ├── CameraCapture.tsx
│   │   ├── CameraPreviewDemo.tsx
│   │   ├── CapturePhotoStrip.tsx
│   │   ├── cameraFilters.ts
│   │   ├── cameraImage.ts
│   │   ├── captureProgress.ts
│   │   └── related tests
│   └── strip/
│       ├── SelectPhotoStrip.tsx
│       ├── CollectPhotoStrip.tsx
│       ├── StripSelector.tsx
│       ├── PhotoStripPrinter.tsx
│       ├── PhotoStripDialog.tsx
│       ├── photoStripDownload.ts
│       ├── printDevelopment.ts
│       ├── stripTemplates.ts
│       ├── stripLayout.ts
│       ├── stripSession.ts
│       ├── stripCarousel.ts
│       ├── stripWatermark.ts
│       └── related tests
├── components/
│   ├── navigation/
│   │   └── SiteNavigation.tsx
│   └── ui/
│       ├── Accordion.tsx
│       ├── BackButton.tsx
│       ├── button.tsx
│       └── Noise.tsx
└── lib/
    └── utils.ts
```

## Naming

- React modules use `PascalCase.tsx`.
- The existing shadcn-style `button.tsx` keeps its lowercase filename to avoid an unsafe case-only Git rename on macOS.
- Logic modules use descriptive `camelCase.ts` names.
- Tests live beside the logic they verify.
- Next.js route files keep the required `page.tsx` name.
- No barrel files or speculative abstraction layers.

## Behavior

This is a structural refactor only. Routes, visuals, camera behavior, session storage, printing, and downloads must behave exactly as before.
