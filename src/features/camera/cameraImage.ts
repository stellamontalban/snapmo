import { getPhotoFilterPreset, type ClassicBoothSettings, type PhotoFilter } from "./cameraFilters.ts";

const PORTRAIT_RATIO = 3 / 4;

export function getPortraitCrop(width: number, height: number) {
  const sw = width / height > PORTRAIT_RATIO ? height * PORTRAIT_RATIO : width;
  const sh = width / height > PORTRAIT_RATIO ? height : width / PORTRAIT_RATIO;
  return { sx: (width - sw) / 2, sy: (height - sh) / 2, sw, sh };
}

export function encodeSessionPhoto(canvas: Pick<HTMLCanvasElement, "toDataURL">) {
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function buildLightweightPreviewFilter(preset: ClassicBoothSettings) {
  if (preset.warmth === 0) return "grayscale(1) contrast(1.2) brightness(1.08)";
  return `grayscale(1) sepia(${preset.warmth}) saturate(0.9) contrast(1.1) brightness(1.06)`;
}

export function getLightweightPreviewFilter(filter: PhotoFilter) {
  const preset = getPhotoFilterPreset(filter);
  return preset ? buildLightweightPreviewFilter(preset) : "none";
}
