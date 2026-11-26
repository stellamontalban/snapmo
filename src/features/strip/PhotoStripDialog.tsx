"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import Link from "next/link";
import type { StripLayout } from "@/features/strip/stripTemplates";
import { getCollectedStripPreviewClass } from "@/features/strip/stripLayout";
import { composePhotoStrip, downloadPhotoStrip } from "@/features/strip/photoStripDownload";

interface Props {
  photos: string[];
  layout: StripLayout;
  onClose: () => void;
  onRetake: () => void;
}

export default function PhotoStripDialog({ photos, layout, onClose, onRetake }: Props) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    composePhotoStrip(photos, layout).then((url) => {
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
          className="snapmo-button absolute -right-1 -top-1 z-10 size-11 rounded-full border-white bg-white p-0 text-zinc-950 hover:bg-zinc-100 sm:-right-14"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex min-h-0 flex-1 items-center justify-center">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt="Your snapmo photo strip"
              className={`${getCollectedStripPreviewClass()} w-auto object-contain shadow-[0_25px_60px_rgba(0,0,0,0.7)]`}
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
            className="snapmo-button w-full border-white/30 bg-zinc-950 px-2 text-white hover:bg-zinc-800 sm:px-3"
          >
            Home
          </Link>
          <button
            onClick={() => src && downloadPhotoStrip(src)}
            disabled={!src}
            className="snapmo-button w-full border-white bg-white px-2 text-zinc-950 hover:bg-zinc-100 sm:px-3"
          >
            Download
          </button>
          <button
            onClick={onRetake}
            className="snapmo-button w-full border-white/30 bg-zinc-950 px-2 text-white hover:bg-zinc-800 sm:px-3"
          >
            Retake
          </button>
        </div>
      </div>
    </div>
  );
}
