"use client";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { StripLayout } from "@/lib/types";



export default function Customizer({ layout, photos, onReset }: { layout: StripLayout, photos: string[], onReset: () => void }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("");

  const handleDownload = async () => {
    if (stripRef.current === null) return;
    const dataUrl = await toPng(stripRef.current, { cacheBust: true });
    const link = document.createElement('a');
    link.download = `snapmo-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };
 

  return (
    <div className="flex flex-col items-center py-10 bg-zinc-50">
      {/* The Visual Strip */}
      <div 
        ref={stripRef}
        className="relative bg-white shadow-2xl overflow-hidden"
        style={{ width: layout.width, height: layout.height }}
      >
        {/* The SVG Frame Layer */}
        {/* <img 
          src={layout.file} 
          className="absolute inset-0 w-full h-full z-20 pointer-events-none" 
        /> */}

        {/* The Photos Layer */}
        {layout.slots.map((slot, i) => (
          <div
            key={i}
            className={`absolute z-10 ${filter}`}
            style={{
              left: slot.x,
              top: slot.y,
              width: slot.w,
              height: slot.h,
              backgroundImage: `url(${photos[i]})`,
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
          />
        ))}
      </div>
      

      {/* Control Panel */}
      <div className="mt-8 flex gap-4">
        <button onClick={() => setFilter("grayscale brightness-110")} className="px-4 py-2 bg-zinc-200 rounded">B&W</button>
        <button onClick={handleDownload} className="px-8 py-2 bg-black text-white rounded-full">Download Strip</button>
        

        <button onClick={onReset} className="px-4 py-2 text-zinc-400">Restart</button>
      </div>
    </div>
  );
}