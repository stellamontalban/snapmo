import { STRIP_TEMPLATES } from "./stripTemplates.ts";

const LAYOUT_KEY = "snapmo.strip.layout";
const PHOTOS_KEY = "snapmo.strip.photos";

function getStorage(storage?: Storage) {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isLayoutId(value: unknown): value is string {
  return typeof value === "string" && Object.hasOwn(STRIP_TEMPLATES, value);
}

function isPhotos(value: unknown): value is string[] {
  return Array.isArray(value)
    && value.length > 0
    && value.every((photo) => typeof photo === "string" && photo.startsWith("data:image/"));
}

export function saveLayoutId(id: string, storage?: Storage) {
  if (!isLayoutId(id)) return false;
  try {
    const target = getStorage(storage);
    if (!target) return false;
    target.setItem(LAYOUT_KEY, id);
    return true;
  } catch {
    return false;
  }
}

export function readLayoutId(storage?: Storage) {
  try {
    const value = getStorage(storage)?.getItem(LAYOUT_KEY);
    return isLayoutId(value) ? value : null;
  } catch {
    return null;
  }
}

export function savePhotos(photos: string[], storage?: Storage) {
  if (!isPhotos(photos)) return false;
  try {
    const target = getStorage(storage);
    if (!target) return false;
    target.setItem(PHOTOS_KEY, JSON.stringify(photos));
    return true;
  } catch {
    return false;
  }
}

export function readPhotos(storage?: Storage) {
  try {
    const value = getStorage(storage)?.getItem(PHOTOS_KEY);
    if (!value) return null;
    const photos: unknown = JSON.parse(value);
    return isPhotos(photos) ? photos : null;
  } catch {
    return null;
  }
}

export function clearPhotos(storage?: Storage) {
  try {
    getStorage(storage)?.removeItem(PHOTOS_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}

export function getStripRedirect(
  stage: "camera" | "collect",
  layoutId: string | null,
  photos: string[] | null,
) {
  if (!isLayoutId(layoutId)) return "/strip" as const;
  if (stage === "collect" && (!isPhotos(photos) || photos.length !== STRIP_TEMPLATES[layoutId].slots.length)) {
    return "/strip" as const;
  }
  return null;
}
