import type { StripLayout } from "./stripTemplates.ts";
import { getStripWatermark } from "./stripWatermark.ts";

const EXPORT_SCALE = 1;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function composePhotoStrip(photos: string[], layout: StripLayout) {
  const canvas = document.createElement("canvas");
  canvas.width = layout.width * EXPORT_SCALE;
  canvas.height = layout.height * EXPORT_SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const images = await Promise.all(photos.map(loadImage));
  layout.slots.forEach((slot, index) => {
    const img = images[index];
    if (!img) return;
    const scale = Math.max(slot.w / img.width, slot.h / img.height);
    const sw = slot.w / scale;
    const sh = slot.h / scale;
    ctx.drawImage(
      img,
      (img.width - sw) / 2,
      (img.height - sh) / 2,
      sw,
      sh,
      slot.x * EXPORT_SCALE,
      slot.y * EXPORT_SCALE,
      slot.w * EXPORT_SCALE,
      slot.h * EXPORT_SCALE,
    );
  });

  const watermark = getStripWatermark(layout.width, layout.height, layout.slots);
  ctx.save();
  ctx.font = `${watermark.fontSize * EXPORT_SCALE}px sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillStyle = `rgba(0,0,0,${watermark.opacity})`;
  ctx.fillText("snapmo", watermark.x * EXPORT_SCALE, watermark.y * EXPORT_SCALE);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

export function downloadPhotoStrip(src: string) {
  const link = document.createElement("a");
  link.download = "snapmophotobooth.png";
  link.href = src;
  link.click();
}
