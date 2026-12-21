"use client";
import { STRIP_TEMPLATES, type StripLayout } from "@/features/strip/stripTemplates";
import { useEffect, useRef, useState } from "react";
import { getLoopedStripState } from "@/features/strip/stripCarousel";
import { getStripPreviewFit } from "@/features/strip/stripLayout";
import { Button } from "@/components/ui/button";

const STRIPS = Object.values(STRIP_TEMPLATES);

interface Props {
  onSelect: (layout: StripLayout) => void;
}

export default function StripSelector({ onSelect }: Props) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState(STRIPS[0].id);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (wheel) {
      const itemWidth = wheel.clientWidth / 3;
      wheel.scrollLeft = wheel.scrollWidth / 3 - itemWidth;
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white text-zinc-950 p-8">
      {/* Aesthetic Header */}
      <h1 className="text-2xl font-extralight tracking-[0.3em] uppercase mb-8 text-zinc-900">
        Select Frame Style
      </h1>

      {/* Horizontal looping strip wheel */}
      <div
        ref={wheelRef}
        onScroll={(event) => {
          const wheel = event.currentTarget;
          const state = getLoopedStripState(wheel.scrollLeft, wheel.clientWidth / 3, STRIPS.length, 3, false);
          setSelectedId(STRIPS[state.index].id);
        }}
        onScrollEnd={(event) => {
          const wheel = event.currentTarget;
          const state = getLoopedStripState(wheel.scrollLeft, wheel.clientWidth / 3, STRIPS.length, 3);
          if (state.scrollOffset !== wheel.scrollLeft) wheel.scrollLeft = state.scrollOffset;
        }}
        role="listbox"
        aria-label="Strip layout"
        tabIndex={0}
        className="mb-8 flex h-[min(58vh,380px)] w-[min(76vw,32rem)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain touch-pan-x outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {[0, 1, 2].flatMap((cycle) => STRIPS.map((strip) => (
          <div
            key={`${cycle}-${strip.id}`}
            aria-hidden={cycle !== 1}
            role={cycle === 1 ? "option" : undefined}
            aria-selected={cycle === 1 ? selectedId === strip.id : undefined}
            className={`flex h-full w-[calc(100%/3)] shrink-0 snap-center flex-col items-center justify-center px-1 transition-[opacity,transform] duration-200 ${
              selectedId === strip.id ? "scale-100 opacity-100" : "scale-95 opacity-45"
            }`}
          >
            <div className="flex h-64 w-full items-center justify-center p-1 sm:px-4">
              <StripPreview layout={strip} />
            </div>
            <span className="mt-4 text-center text-[10px] font-bold uppercase tracking-widest">
              {strip.name}
            </span>
          </div>
        )))}
      </div>

      {/* Action Button */}
      <Button
        variant="default"
        size="sm"
        onClick={() => onSelect(STRIP_TEMPLATES[selectedId])}
        className="min-h-11 px-6 sm:px-8"
      >
        Next
      </Button>
    </div>
  );
}

function StripPreview({ layout }: { layout: StripLayout }) {
  const fit = getStripPreviewFit(layout.width, layout.height);

  return (
    <div
      role="img"
      aria-label={layout.name}
      className="relative max-h-full max-w-full bg-white shadow-sm"
      style={{
        aspectRatio: `${layout.width} / ${layout.height}`,
        width: fit === "width" ? "100%" : "auto",
        height: fit === "height" ? "100%" : "auto",
      }}
    >
      {layout.slots.map((slot, index) => (
        <span
          key={index}
          aria-hidden
          className="absolute flex items-center justify-center overflow-hidden bg-zinc-200 text-sm font-black tabular-nums text-zinc-500 sm:text-lg"
          style={{
            left: `${(slot.x / layout.width) * 100}%`,
            top: `${(slot.y / layout.height) * 100}%`,
            width: `${(slot.w / layout.width) * 100}%`,
            height: `${(slot.h / layout.height) * 100}%`,
          }}
        >
          {index + 1}
        </span>
      ))}
    </div>
  );
}
