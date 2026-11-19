"use client";

import { useRef, useState, useEffect } from "react";
import { applyClassicBooth, classicBoothPreset, classicBlackPreset, type LevelsMemory } from "@/lib/vintage";
import { encodeSessionPhoto } from "@/lib/cameraPreview";

type FilterId = "original" | "classic" | "black";
const FILTERS: [string, FilterId][] = [
  ["Original", "original"],
  ["Classic Sepia", "classic"],
  ["Classic B&W", "black"],
];

// Live preview is rendered through the same filter, at the same size, as the saved
// photo (~15fps, slower on weak devices), so what you see is what you get.
const PORTRAIT = 3 / 4; // width / height of every photo

// Centered 3:4 crop of whatever the camera delivers
function portraitCrop(video: HTMLVideoElement) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const sw = vw / vh > PORTRAIT ? vh * PORTRAIT : vw;
  const sh = vw / vh > PORTRAIT ? vh : vw / PORTRAIT;
  return { sx: (vw - sw) / 2, sy: (vh - sh) / 2, sw, sh };
}
const LIVE_FRAME_MS = 66;

interface Props {
  layout: any;
  onComplete: (photos: string[]) => void;
}

export default function CameraCapture({ layout, onComplete }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startingRef = useRef(false);
  const levelsRef = useRef<LevelsMemory>({ lo: 0, hi: 255, ready: false });

  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlash, setIsFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [filter, setFilter] = useState<FilterId>("classic");
  const filtered = filter !== "original";
  const preset = filter === "black" ? classicBlackPreset : classicBoothPreset;
  const [flashOn, setFlashOn] = useState(true);
  const flashRef = useRef(true); // read inside the async session loop

  const totalPhotosNeeded = layout.slots.length;

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Draw the mirrored video through the Classic Booth filter
  useEffect(() => {
    if (!filtered || !cameraReady) return;
    let raf = 0;
    let last = 0;
    let wait = LIVE_FRAME_MS; // grows if the device can't keep up
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      const video = videoRef.current;
      const canvas = liveRef.current;
      if (!video || !canvas || !video.videoWidth || t - last < wait) return;
      last = t;
      const started = performance.now();
      const { sx, sy, sw, sh } = portraitCrop(video);
      // Same pixel size as the saved photo, so the preview has the same sharpness and grain
      const cw = Math.round(sw);
      const ch = Math.round(sh);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      applyClassicBooth(canvas, preset, levelsRef.current);
      wait = Math.max(LIVE_FRAME_MS, (performance.now() - started) * 2.5);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [filtered, preset, cameraReady]);

  // Start camera ONLY after user interaction (mobile-safe)
  const startCamera = async () => {
    if (startingRef.current || streamRef.current) return; // ignore double clicks
    startingRef.current = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      const video = videoRef.current;
      if (!video) {
        // Unmounted while waiting for permission
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      streamRef.current = stream;
      video.srcObject = stream;
      video.muted = true; // iOS requirement
      try {
        await video.play();
      } catch (err) {
        // A newer load interrupted this play(); the video still starts by itself
        if ((err as DOMException).name !== "AbortError") throw err;
      }

      setCameraReady(true);
    } catch (err) {
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      alert("Camera access denied. Please enable camera permissions.");
      console.error(err);
    } finally {
      startingRef.current = false;
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;

    const canvas = document.createElement("canvas");
    const { sx, sy, sw, sh } = portraitCrop(video);
    canvas.width = Math.round(sw);
    canvas.height = Math.round(sh);

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Mirror effect
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (filtered) applyClassicBooth(canvas, preset);

    return encodeSessionPhoto(canvas);
  };

  const startSession = async () => {
    const capturedPhotos: string[] = [];

    for (let i = 0; i < totalPhotosNeeded; i++) {
      for (let count = 3; count > 0; count--) {
        setCountdown(count);
        await new Promise(r => setTimeout(r, 1000));
      }

      setCountdown(null);
      if (flashRef.current) setIsFlash(true);

      const photo = takePhoto();
      if (photo) capturedPhotos.push(photo);
      setPhotos([...capturedPhotos]);

      await new Promise(r => setTimeout(r, 150));
      setIsFlash(false);
      await new Promise(r => setTimeout(r, 1200));
    }

    onComplete(capturedPhotos);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-black text-white p-4">
      
      {/* Camera Container */}
      <div className="relative w-full max-w-sm aspect-[3/4] rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl">
        {/* The video keeps playing (it is the source); the canvas shows the filtered view */}
        <video
          ref={videoRef}
          playsInline
          className={`w-full h-full object-cover scale-x-[-1] ${filtered ? "absolute inset-0 opacity-0 pointer-events-none" : ""}`}
        />
        {filtered && (
          <canvas ref={liveRef} className="absolute inset-0 w-full h-full object-cover" />
        )}

        {/* Countdown */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20">
            <span className="text-8xl font-black italic">{countdown}</span>
          </div>
        )}

        {/* Flash */}
        {isFlash && (
          <div className="absolute inset-0 bg-white z-30" />
        )}

        {/* Enable Camera Overlay */}
        {!cameraReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-40">
            <button
              onClick={startCamera}
              className="px-10 py-4 bg-white text-black rounded-full font-bold uppercase tracking-widest"
            >
              Enable Camera
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs">
          Ready for {totalPhotosNeeded} shots
        </p>

        <div className="flex gap-2 p-1 rounded-full border border-zinc-800">
          {FILTERS.map(([label, value]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              disabled={countdown !== null}
              className={`px-5 py-2 rounded-full text-[10px] uppercase tracking-widest transition ${
                filter === value ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              {label as string}
            </button>
          ))}
        </div>

        <div className="flex gap-2 p-1 rounded-full border border-zinc-800">
          {[["Flash On", true], ["Flash Off", false]].map(([label, value]) => (
            <button
              key={label as string}
              onClick={() => {
                flashRef.current = value as boolean;
                setFlashOn(value as boolean);
              }}
              className={`px-5 py-2 rounded-full text-[10px] uppercase tracking-widest transition ${
                flashOn === value ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              {label as string}
            </button>
          ))}
        </div>

        <button
          onClick={startSession}
          disabled={!cameraReady || countdown !== null}
          className="px-10 py-4 bg-white text-black rounded-full font-bold uppercase tracking-widest hover:bg-zinc-200 transition disabled:opacity-50"
        >
          {photos.length > 0 ? "Retake" : "Start Session"}
        </button>
      </div>

      {/* Thumbnails */}
      <div className="flex gap-2 mt-6">
        {Array.from({ length: totalPhotosNeeded }).map((_, i) => (
          <div
            key={i}
            className="w-12 h-16 bg-zinc-800 rounded border border-zinc-700 overflow-hidden"
          >
            {photos[i] && (
              <img src={photos[i]} className="w-full h-full object-cover" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
