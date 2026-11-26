"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import type { StripLayout } from "@/lib/types";
import { applyClassicBooth, classicBoothPreset, classicBlackPreset, type LevelsMemory } from "@/lib/vintage";
import { encodeSessionPhoto, fitPreview } from "@/lib/cameraPreview";
import { getCaptureSlots } from "@/lib/captureStrip";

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
const LIVE_PREVIEW_WIDTH = 360;

interface Props {
  layout: StripLayout;
  onComplete: (photos: string[]) => void;
}

export default function CameraCapture({ layout, onComplete }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const filterListRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownSoundRef = useRef<HTMLAudioElement>(null);
  const startingRef = useRef(false);
  const levelsRef = useRef<LevelsMemory>({ lo: 0, hi: 255, ready: false });

  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlash, setIsFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [filter, setFilter] = useState<FilterId>("classic");
  const filtered = filter !== "original";
  const preset = filter === "black" ? classicBlackPreset : classicBoothPreset;
  const [running, setRunning] = useState(false);

  const totalPhotosNeeded = layout.slots.length;

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    const list = filterListRef.current;
    if (list) list.scrollTop = list.scrollHeight / 3;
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
      // Keep the live CPU filter cheap; captured photos still use the full camera resolution.
      const { width: cw, height: ch } = fitPreview(sw, sh, LIVE_PREVIEW_WIDTH);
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
    setRunning(true);
    const capturedPhotos: string[] = [];

    const playSound = (sound: HTMLAudioElement | null) => {
      if (!sound) return;
      sound.currentTime = 0;
      void sound.play().catch(() => undefined);
    };

    for (let i = 0; i < totalPhotosNeeded; i++) {
      for (let count = 3; count > 0; count--) {
        setCountdown(count);
        playSound(countdownSoundRef.current);
        await new Promise(r => setTimeout(r, 1000));
      }

      setCountdown(null);
      setIsFlash(true);

      const photo = takePhoto();
      if (photo) capturedPhotos.push(photo);
      setPhotos([...capturedPhotos]);

      await new Promise(r => setTimeout(r, 150));
      setIsFlash(false);
      await new Promise(r => setTimeout(r, 1200));
    }

    setRunning(false);
    // Camera is no longer needed while the strip "prints"
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    onComplete(capturedPhotos);
  };

  const busy = running || countdown !== null;
  const status = !cameraReady ? "off" : busy ? "red" : "green";
  const pill = (active: boolean) =>
    `snapmo-button snapmo-button-compact ${
      active
        ? "snapmo-button-primary"
        : "snapmo-button-secondary"
    }`;

  return (
    <div className="flex items-center justify-center min-h-dvh bg-zinc-100 text-zinc-950 p-4 transition-colors dark:bg-black dark:text-white">
      <audio ref={countdownSoundRef} src="/assets/sounds/camera-countdown.wav" preload="auto" />
      <div className="relative w-full max-w-3xl flex flex-col items-center">

        {/* Camera status (top right) */}
        <div className="self-end flex flex-col items-end gap-2 mb-4 sm:mb-0 sm:absolute sm:right-0 sm:top-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2" role="status">
              <span className="text-zinc-500 uppercase tracking-[0.2em] text-[9px]">
                {status === "green" ? "Ready" : status === "red" ? "Hold pose" : "Camera off"}
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  status === "green"
                    ? "bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.6)]"
                    : status === "red"
                      ? "bg-red-500 shadow-[0_0_10px_2px_rgba(239,68,68,0.6)]"
                      : "bg-zinc-300 dark:bg-zinc-700"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Camera window flanked by eye-level cues */}

        <div className="relative flex w-full items-center justify-center">
          <div className="absolute right-[calc(50%+11.5rem)] top-[38%] -translate-y-1/2">
            <EyeLevel direction="right" />
          </div>
          <div className="relative w-full max-w-[18rem] sm:max-w-xs aspect-[3/4] rounded-3xl overflow-hidden bg-white border-5 border-zinc-300 dark:bg-zinc-900 dark:border-zinc-800">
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
            {isFlash && <div className="absolute inset-0 bg-white z-30" />}

            {/* Enable Camera Overlay */}
            {!cameraReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-40 dark:bg-black/80">
                <button
                  onClick={startCamera}
                  className="snapmo-button snapmo-button-primary"
                >
                  Enable Camera
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Steps strip */}
        <ol className="mt-8 w-full grid grid-cols-2 sm:grid-cols-4 rounded-3xl border-2 border-zinc-300 overflow-hidden dark:border-zinc-800">
          <Step n={1} title="Pick a filter">
            <div
              ref={filterListRef}
              onScroll={(event) => {
                const list = event.currentTarget;
                const loopHeight = list.scrollHeight / 3;
                const itemHeight = loopHeight / FILTERS.length;
                let scrollTop = list.scrollTop;

                if (scrollTop <= itemHeight) scrollTop += loopHeight;
                else if (scrollTop >= loopHeight * 2 - itemHeight) scrollTop -= loopHeight;

                if (scrollTop !== list.scrollTop) list.scrollTop = scrollTop;

                const centeredIndex = Math.round(
                  (scrollTop + (list.clientHeight - itemHeight) / 2) / itemHeight,
                );
                setFilter(FILTERS[centeredIndex % FILTERS.length][1]);
              }}
              className="mt-3 flex h-24 flex-col overflow-y-auto snap-y snap-mandatory overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {[...FILTERS, ...FILTERS, ...FILTERS].map(([label, value], index) => (
                <button
                  key={`${value}-${index}`}
                  onClick={(event) => {
                    setFilter(value);
                    const list = event.currentTarget.parentElement;
                    if (list) {
                      list.scrollTop = event.currentTarget.offsetTop - (list.clientHeight - event.currentTarget.offsetHeight) / 2;
                    }
                  }}
                  disabled={busy}
                  aria-pressed={filter === value}
                  className={`${pill(filter === value)} shrink-0 snap-center`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Step>
          <Step n={2} title="Eyes on the cues. Wait for green." />
          <Step n={3} title="Press start. Hold your pose on red." />
          <Step n={4} title={`Collect your ${totalPhotosNeeded} shots below.`} />
        </ol>

        {/* Prints (left) + start (right) */}
        <div className="mt-6 w-full flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-zinc-500 uppercase tracking-[0.2em] text-[9px]">
              Photos delivered here
            </p>
            <div className="flex gap-2">
              {getCaptureSlots(totalPhotosNeeded, photos, running).map((slot) => (
                <div
                  key={slot.number}
                  aria-current={slot.active ? "step" : undefined}
                  className={`flex w-10 h-[3.25rem] sm:w-12 sm:h-16 items-center justify-center rounded border overflow-hidden font-black tabular-nums transition-colors ${
                    slot.active
                      ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                      : "border-zinc-300 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                  }`}
                >
                  {slot.photo
                    ? (
                      // Captured photos are already compressed client-side data URLs.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={slot.photo} alt={`Photo ${slot.number}`} className="w-full h-full object-cover" />
                    )
                    : <span aria-label={`Photo ${slot.number}`}>{slot.number}</span>}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={startSession}
            disabled={!cameraReady || busy}
            className="snapmo-button snapmo-button-primary"
          >
            {photos.length > 0 && !busy ? "Retake" : "Capture"}
          </button>
        </div>
      </div>
    </div>
  );
}

function EyeLevel({ direction }: { direction: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={`hidden sm:flex items-center gap-2 text-zinc-500 dark:text-zinc-600 ${direction === "left" ? "flex-row-reverse" : ""}`}
    >
      <span className="uppercase tracking-[0.3em] text-[9px] whitespace-nowrap">Eye level</span>
      <span className={`flex items-center ${direction === "left" ? "flex-row-reverse" : ""}`}>
        <span className="h-px w-10 bg-zinc-400 dark:bg-zinc-700" />
        <span
          className={`h-1.5 w-1.5 border-zinc-400 border-t border-r dark:border-zinc-700 ${direction === "right" ? "rotate-45 -ml-1.5" : "-rotate-[135deg] -mr-1.5"}`}
        />
      </span>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <li className="flex flex-col p-4 border-zinc-300 dark:border-zinc-800 [&:not(:last-child)]:sm:border-r-2 max-sm:odd:border-r-2 max-sm:[&:nth-child(-n+2)]:border-b-2">
      <span className="text-2xl font-black leading-none text-zinc-950 dark:text-white">{n}</span>
      <span className="mt-2 text-zinc-500 uppercase tracking-[0.15em] text-[9px] leading-relaxed">{title}</span>
      {children}
    </li>
  );
}
