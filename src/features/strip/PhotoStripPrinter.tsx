"use client";

import { useEffect, useRef, useState } from "react";
import type { StripLayout } from "@/features/strip/stripTemplates";
import PhotoStripDialog from "@/features/strip/PhotoStripDialog";
import { getStripPreviewSlots } from "@/features/strip/stripLayout";
import { getStripWatermark } from "@/features/strip/stripWatermark";
import { getPrintDevelopment } from "@/features/strip/printDevelopment";
import styles from "@/features/strip/PhotoStripPrinter.module.css";
import { Button } from "@/components/ui/button";

const PRINT_SECONDS = 3;

interface Props {
  photos: string[];
  layout: StripLayout;
  onRetake: () => void;
}

// "Your pics here in 3 sec": the finished strip feeds out of a slot behind two guard bars
export default function PhotoStripPrinter({ photos, layout, onRetake }: Props) {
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
    <div className="flex flex-col items-center justify-center min-h-dvh bg-black p-4 text-white">
      <audio ref={printSoundRef} src="/assets/sounds/printer.mp3" preload="auto" />
      <div className="flex w-full max-w-xl flex-col items-center rounded-[2rem] border-2 border-zinc-300 bg-white p-6 text-zinc-950 sm:p-10">
      {/* Always three lines, like the sign, so the slot never shifts */}
      <h2
        aria-live="polite"
        className="text-center text-3xl font-bold uppercase leading-[1.35] tracking-[0.25em] text-zinc-950 sm:text-5xl"
      >
        <span className="block">Your pics</span>
        <span className="block">{ready ? "are" : "here in"}</span>
        <span className="block">
          {ready ? "ready" : <><span className="tabular-nums">{secondsLeft}</span> sec</>}
        </span>
      </h2>

      {/* Slot opening */}
      <div className="relative mt-10 w-full max-w-md overflow-hidden rounded-3xl border border-zinc-800 bg-black shadow-[inset_0_18px_30px_-12px_rgba(0,0,0,0.9)]">
        <div className="flex min-h-[180px] items-start justify-center bg-gradient-to-t from-white/20 via-white/5 to-black px-6 pb-6 pt-2">
          <div
            className={`relative ${styles.feed} overflow-hidden bg-white shadow-[0_10px_20px_rgba(0,0,0,0.6)]`}
            style={{ width: layout.width * previewScale, height: layout.height * previewScale }}
          >
            {photos.map((src, i) => {
              const development = getPrintDevelopment(ready, i);
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt={`Print ${i + 1}`}
                  className={`absolute object-cover ${development.className === "animate-print-develop" ? styles.develop : ""}`}
                  style={{ ...previewSlots[i], animationDelay: development.animationDelay }}
                />
              );
            })}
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
            aria-hidden="true"
            className={`absolute ${pos} top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-r from-zinc-500 via-zinc-300 to-zinc-600 shadow-[2px_0_6px_rgba(0,0,0,0.6)]`}
          />
        ))}

        {/* Lip of the tray */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-zinc-800/80 to-transparent" />
      </div>

      <Button
        variant="default"
        onClick={() => setCollected(true)}
        disabled={!ready}
        className={`mt-10 duration-700 ${
          ready ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        Collect your strip
      </Button>
      </div>

      {collected && (
        <PhotoStripDialog
          photos={photos}
          layout={layout}
          onClose={() => setCollected(false)}
          onRetake={onRetake}
        />
      )}
    </div>
  );
}
