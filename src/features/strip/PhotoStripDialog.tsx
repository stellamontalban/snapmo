"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const portalTarget = useSyncExternalStore(
    () => () => undefined,
    () => document.body,
    () => null,
  );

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
      {portalTarget && createPortal(
        <Button
          variant="outline"
          size="icon"
          onClick={onClose}
          aria-label="Close"
          className="fixed right-4 top-4 z-[60] size-9 min-h-0 min-w-0 border-zinc-300 bg-white p-0 text-zinc-950 hover:bg-zinc-100"
        >
          <X className="h-3.5 w-3.5" />
        </Button>,
        portalTarget,
      )}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-full flex-col items-center animate-in zoom-in-90 slide-in-from-bottom-6 duration-500 motion-reduce:animate-none"
      >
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

        <div className="mt-3 flex w-fit items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => src && downloadPhotoStrip(src)}
            disabled={!src}
            className="border-2 border-red-700 bg-white px-4 py-2 text-zinc-950 hover:bg-zinc-100"
          >
            Download
          </Button>
          <Button asChild variant="outline" size="sm" className="border-white bg-white px-4 py-2 text-zinc-950 hover:bg-zinc-100">
            <Link href="/">Home</Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onRetake}
            className="border-white bg-white px-4 py-2 text-zinc-950 hover:bg-zinc-100"
          >
            Retake
          </Button>
        </div>
      </div>
    </div>
  );
}
