"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import Link from "next/link";
import type { StripLayout } from "@/lib/types";
import { getStripWatermark } from "@/lib/stripWatermark";

const EXPORT_SCALE = 2;

interface Props {
  photos: string[];
  layout: StripLayout;
  onClose: () => void;
  onRetake: () => void;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Same paper + slot positions as the Customizer, drawn straight to a canvas
async function composeStrip(photos: string[], layout: StripLayout) {
  const canvas = document.createElement("canvas");
  canvas.width = layout.width * EXPORT_SCALE;
  canvas.height = layout.height * EXPORT_SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const images = await Promise.all(photos.map(loadImage));
  layout.slots.forEach((slot, i) => {
    const img = images[i];
    if (!img) return;
    // object-cover crop into the slot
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
      slot.h * EXPORT_SCALE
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

export default function StripPopup({ photos, layout, onClose, onRetake }: Props) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    composeStrip(photos, layout).then((url) => {
      if (!cancelled) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [photos, layout]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const download = () => {
    if (!src) return;
    const link = document.createElement("a");
    link.download = "snapmophotobooth.png";
    link.href = src;
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your photo strip"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-full flex-col items-center animate-in zoom-in-90 slide-in-from-bottom-6 duration-500 motion-reduce:animate-none"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="snapmo-button snapmo-button-primary absolute -right-1 -top-1 z-10 size-11 rounded-full p-0 sm:-right-14"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex min-h-0 flex-1 items-center justify-center">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt="Your snapmo photo strip"
              className="max-h-[calc(100dvh-15rem)] max-w-[min(82vw,26rem)] w-auto object-contain shadow-[0_25px_60px_rgba(0,0,0,0.7)]"
            />
          ) : (
            <div className="h-64 w-40 animate-pulse bg-zinc-900" />
          )}
        </div>

        <p className="mt-4 text-zinc-500 uppercase tracking-[0.2em] text-[9px] sm:hidden">
          Press and hold to save
        </p>

        <div className="mt-5 grid w-[min(90vw,26.5rem)] grid-cols-3 gap-2 sm:gap-5">
          <Link
            href="/"
            className="snapmo-button snapmo-button-secondary w-full px-3"
          >
            Home
          </Link>
          <button
            onClick={download}
            disabled={!src}
            className="snapmo-button snapmo-button-primary w-full px-3"
          >
            Download
          </button>
          <button
            onClick={onRetake}
            className="snapmo-button snapmo-button-secondary w-full px-3"
          >
            Retake
          </button>
        </div>
      </div>
    </div>
  );
}
