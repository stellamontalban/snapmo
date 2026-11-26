"use client";
import { useEffect, useRef, useState } from "react";
import { StripLayout } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Noise from "@/components/ui/Noise";

const FILTERS = [
  { name: "Original", style: "" },
  { name: "B&W", style: "grayscale(100%) contrast(1.1)" },
  { name: "Vintage", style: "sepia(60%) contrast(0.9) brightness(1.1)" },
  { name: "Cold", style: "saturate(0.5) hue-rotate(180deg) brightness(1.1)" },
];

export default function CameraCapture({ layout, onComplete }: { layout: StripLayout, onComplete: (photos: string[]) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeFilter, setActiveFilter] = useState(FILTERS[0].style);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    async function setupCamera() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: false });
      if (videoRef.current) videoRef.current.srcObject = stream;
    }
    setupCamera();
  }, []);

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.filter = activeFilter; // Bakes the CSS filter into the image
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1); // Mirroring
      ctx.drawImage(video, 0, 0);
      return canvas.toDataURL("image/png");
    }
    return null;
  };

  const startSequence = async () => {
    setIsCapturing(true);
    const captured: string[] = [];
    
    for (let i = 0; i < layout.slots.length; i++) {
      for (let c = 3; c > 0; c--) {
        setCountdown(c);
        await new Promise(r => setTimeout(r, 1000));
      }
      setCountdown(null);
      const img = takePhoto();
      if (img) captured.push(img);
      await new Promise(r => setTimeout(r, 1500)); // Pause between shots
    }
    onComplete(captured);
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-center bg-zinc-100 p-4 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <Noise patternAlpha={15} />

      <div className="relative z-10 flex flex-col items-center gap-8">
        <h2 className="text-[10px] tracking-[0.5em] uppercase text-black/50 dark:text-white/40">
          {isCapturing ? "Capturing..." : "Live Preview"}
        </h2>

        {/* Camera Feed */}
        <div className="relative overflow-hidden rounded-2xl border border-black/10 shadow-2xl w-[600px] h-[400px] dark:border-white/10">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover scale-x-[-1]"
            style={{ filter: activeFilter }}
          />
          {countdown && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-20">
              <span className="text-9xl font-black italic text-white animate-ping">{countdown}</span>
            </div>
          )}
        </div>

        {/* Filter Selection UI (Only show before capturing) */}
        {!isCapturing && (
          <div className="flex gap-4 p-2 rounded-full border border-black/10 dark:border-white/10">
            {FILTERS.map((f) => (
              <button
                key={f.name}
                onClick={() => setActiveFilter(f.style)}
                className={cn(
                  "snapmo-button snapmo-button-compact",
                  activeFilter === f.style ? "snapmo-button-primary" : "snapmo-button-secondary"
                )}
              >
                {f.name}
              </button>
            ))}
          </div>
        )}

        {!isCapturing && (
          <Button 
            onClick={startSequence}
            className="mt-4 px-12"
          >
            Capture
          </Button>
        )}
      </div>
    </div>
  );
}
