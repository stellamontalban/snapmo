"use client";

import { useEffect, useRef, useState } from "react";
import type { StripLayout } from "@/lib/types";
import StripPopup from "@/components/stripPopup";
import { getStripPreviewSlots } from "@/lib/stripLayout";
import { getStripWatermark } from "@/lib/stripWatermark";

const PRINT_SECONDS = 3;

interface Props {
  photos: string[];
  layout: StripLayout;
  onRetake: () => void;
}

// "Your pics here in 3 sec": the finished strip feeds out of a slot behind two guard bars
export default function PrintSlot({ photos, layout, onRetake }: Props) {
  const printSoundRef = useRef<HTMLAudioElement>(null);
  const [secondsLeft, setSecondsLeft] = useState(PRINT_SECONDS);
  const [collected, setCollected] = useState(false);
  const ready = secondsLeft === 0;

  useEffect(() => {
    if (ready) return;
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [ready, secondsLeft]);

  useEffect(() => {
    const sound = printSoundRef.current;
    if (!sound) return;

    sound.currentTime = 0;
    sound.volume = 0.35;
    void sound.play().catch(() => undefined);

    const id = setTimeout(() => {
      sound.pause();
      sound.currentTime = 0;
    }, PRINT_SECONDS * 1000);

    return () => {
      clearTimeout(id);
      sound.pause();
      sound.currentTime = 0;
    };
  }, []);

  const previewScale = Math.min(320 / layout.width, 152 / layout.height);
  const previewSlots = getStripPreviewSlots(layout);
  const watermark = getStripWatermark(layout.width, layout.height, layout.slots);

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-zinc-100 text-zinc-950 p-4 dark:bg-black dark:text-white">
      <audio ref={printSoundRef} src="/assets/sounds/printer.mp3" preload="auto" />
      {/* Always three lines, like the sign, so the slot never shifts */}
      <h2
        aria-live="polite"
        className="text-center text-3xl sm:text-5xl font-extralight uppercase tracking-[0.25em] leading-[1.35]"
      >
        <span className="block">Your pics</span>
        <span className="block">{ready ? "are" : "here in"}</span>
        <span className="block">
          {ready ? "ready" : <><span className="tabular-nums">{secondsLeft}</span> sec</>}
        </span>
      </h2>

      {/* Slot opening */}
      <div className="relative mt-10 w-full max-w-md rounded-3xl border border-zinc-300 bg-zinc-200 shadow-[inset_0_18px_30px_-12px_rgba(0,0,0,0.3)] overflow-hidden dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-[inset_0_18px_30px_-12px_rgba(0,0,0,0.95)]">
        <div className="flex items-start justify-center px-6 pt-2 pb-6 min-h-[180px]">
          <div
            className="relative animate-print-feed overflow-hidden bg-white shadow-[0_10px_20px_rgba(0,0,0,0.6)]"
            style={{ width: layout.width * previewScale, height: layout.height * previewScale }}
          >
            {photos.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={src}
                alt={`Print ${i + 1}`}
                className="absolute object-cover animate-print-develop"
                style={{ ...previewSlots[i], animationDelay: `${0.4 + i * 0.25}s` }}
              />
            ))}
            <span
              aria-hidden
              className="absolute"
              style={{
                right: (layout.width - watermark.x) * previewScale,
                bottom: (layout.height - watermark.y) * previewScale,
                fontSize: watermark.fontSize * previewScale,
                lineHeight: 1,
                color: `rgba(0,0,0,${watermark.opacity})`,
              }}
            >
              snapmo
            </span>
          </div>
        </div>

        {/* Guard bars in front of the strip */}
        {["left-[30%]", "left-[70%]"].map((pos) => (
          <span
            key={pos}
            aria-hidden
            className={`absolute ${pos} top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-r from-zinc-500 via-zinc-300 to-zinc-600 shadow-[2px_0_6px_rgba(0,0,0,0.6)]`}
          />
        ))}

        {/* Lip of the tray */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-zinc-800/80 to-transparent" />
      </div>

      <button
        onClick={() => setCollected(true)}
        disabled={!ready}
        className={`snapmo-button snapmo-button-primary mt-10 duration-700 ${
          ready ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        Collect your strip
      </button>

      {collected && (
        <StripPopup
          photos={photos}
          layout={layout}
          onClose={() => setCollected(false)}
          onRetake={onRetake}
        />
      )}
    </div>
  );
}
