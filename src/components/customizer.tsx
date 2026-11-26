"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { StripLayout } from "@/lib/types";
import { getStripWatermark } from "@/lib/stripWatermark";



export default function Customizer({ layout, photos, onReset }: { layout: StripLayout, photos: string[], onReset: () => void }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("");
  const [scale, setScale] = useState(1);
  const watermark = getStripWatermark(layout.width, layout.height, layout.slots);

  // Shrink the on-screen strip to fit the window. Only the preview is scaled;
  // the download below still exports the strip at full size.
  useLayoutEffect(() => {
    const fit = () => {
      const byHeight = (window.innerHeight - 200) / layout.height; // leave room for the buttons
      const byWidth = (window.innerWidth - 32) / layout.width;
      setScale(Math.min(1, byHeight, byWidth));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [layout.width, layout.height]);

  const handleDownload = async () => {
    if (stripRef.current === null) return;
    const dataUrl = await toPng(stripRef.current, {
      cacheBust: true,
      pixelRatio: window.devicePixelRatio || 2,
    });
    
    const link = document.createElement('a');
    link.download = "snapmophotobooth.png";
    link.href = dataUrl;
    link.click();
  };
 

  return (
    <div className="flex min-h-dvh flex-col items-center bg-zinc-50 py-10 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      {/* The Visual Strip (wrapper takes the scaled size; the strip itself stays full size) */}
      <div style={{ width: layout.width * scale, height: layout.height * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
      <div 
        ref={stripRef}
        className="relative bg-white shadow-2xl overflow-hidden"
        style={{ width: layout.width, height: layout.height }}
      >
        {/* The Photos Layer */}
        {layout.slots.map((slot, i) => (
          <img
          key={i}
          alt=""
          src={photos[i]}
          className="absolute z-10 object-cover"
          style={{
            left: slot.x,
            top: slot.y,
            width: slot.w,
            height: slot.h,
          }}
          crossOrigin="anonymous"
        />
        
        ))}
        <span
          aria-hidden
          className="absolute z-20"
          style={{
            right: layout.width - watermark.x,
            bottom: layout.height - watermark.y,
            fontSize: watermark.fontSize,
            lineHeight: 1,
            color: `rgba(0,0,0,${watermark.opacity})`,
          }}
        >
          snapmo
        </span>
      </div>
      </div>
      </div>
      

      {/* Control Panel */}
      <div className="mt-8 flex gap-4">
        <button onClick={() => setFilter("grayscale brightness-110")} className="snapmo-button snapmo-button-secondary snapmo-button-compact">B&W</button>
        <button onClick={handleDownload} className="snapmo-button snapmo-button-primary">Download Strip</button>
        

        <button onClick={onReset} className="snapmo-button snapmo-button-secondary snapmo-button-compact">Restart</button>
      </div>
    </div>
  );
}
