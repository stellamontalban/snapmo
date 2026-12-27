"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import type { StripLayout } from "@/features/strip/stripTemplates";
import { applyClassicBooth, getPhotoFilterPreset, type PhotoFilter } from "@/features/camera/cameraFilters";
import { encodeSessionPhoto, getLightweightPreviewFilter, getPortraitCrop } from "@/features/camera/cameraImage";
import { getCaptureSlots } from "@/features/camera/captureProgress";
import { Button } from "@/components/ui/button";

const FILTERS: [string, PhotoFilter][] = [
  ["Original", "original"],
  ["Filter 1", "filter1"],
  ["Filter 2", "filter2"],
  ["Filter 3", "filter3"],
];

interface Props {
  layout: StripLayout;
  onComplete: (photos: string[]) => void;
}

export default function CameraCapture({ layout, onComplete }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const filterListRef = useRef<HTMLDivElement>(null);
  const filterDragRef = useRef<{
    x: number;
    y: number;
    scrollTop: number;
    axis: "horizontal" | "vertical" | null;
  } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownSoundRef = useRef<HTMLAudioElement>(null);
  const startingRef = useRef(false);

  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlash, setIsFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [filter, setFilter] = useState<PhotoFilter>("filter1");
  const preset = getPhotoFilterPreset(filter);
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
    const { sx, sy, sw, sh } = getPortraitCrop(video.videoWidth, video.videoHeight);
    canvas.width = Math.round(sw);
    canvas.height = Math.round(sh);

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Mirror effect
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (preset) applyClassicBooth(canvas, preset);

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
  return (
    <div className="flex items-center justify-center min-h-dvh bg-zinc-100 p-4 pb-2 text-zinc-950">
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
                      : "bg-zinc-300"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Camera window flanked by eye-level cues */}

        <div className="relative flex w-full items-center justify-center">
          <div className="absolute right-[calc(50%+7rem)] top-[38%] -translate-y-1/2 sm:right-[calc(50%+11.5rem)]">
            <EyeLevel direction="right" />
          </div>
          <div className="relative w-full max-w-[13rem] sm:max-w-xs aspect-[3/4] rounded-3xl overflow-hidden bg-white border-5 border-zinc-300">
            <video
              ref={videoRef}
              playsInline
              className="h-full w-full object-cover scale-x-[-1]"
              style={{ filter: getLightweightPreviewFilter(filter) }}
            />

            {/* Countdown */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20">
                <span className="text-8xl font-black italic text-white">{countdown}</span>
              </div>
            )}

            {/* Flash */}
            {isFlash && <div className="absolute inset-0 bg-white z-30" />}

            {/* Enable Camera Overlay */}
            {!cameraReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-40">
                <Button
                  variant="default"
                  size="default"
                  onClick={startCamera}
                  className="px-3 text-[0.54rem] tracking-[0.12em] sm:px-4"
                >
                  Enable Camera
                </Button>
              </div>
            )}
          </div>

        </div>

        {/* Captured photos land directly below the camera frame */}
        <div className="mt-4 flex flex-col items-center">
          <div className="flex gap-2">
            {getCaptureSlots(totalPhotosNeeded, photos, running).map((slot) => (
              <div
                key={slot.number}
                aria-current={slot.active ? "step" : undefined}
                className={`flex h-[3.25rem] w-10 items-center justify-center overflow-hidden rounded border font-black tabular-nums transition-colors sm:h-16 sm:w-12 ${
                  slot.active
                    ? "border-zinc-950 bg-zinc-950 text-white"
                    : "border-zinc-300 bg-white text-zinc-500"
                }`}
              >
                {slot.photo
                  ? (
                    // Captured photos are already compressed client-side data URLs.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={slot.photo} alt={`Photo ${slot.number}`} className="h-full w-full object-cover" />
                  )
                  : <span aria-label={`Photo ${slot.number}`}>{slot.number}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Steps strip */}
        <div className="mt-4 flex w-full flex-col items-center">
        <Button
          variant="default"
          onClick={startSession}
          disabled={!cameraReady || busy}
          className="mb-3"
        >
          {photos.length > 0 && !busy ? "Retake" : "Capture"}
        </Button>
        <ol className="grid w-full grid-cols-2 grid-rows-3 overflow-hidden rounded-3xl border-2 border-zinc-300 sm:grid-cols-4 sm:grid-rows-1">
          <Step n={1} title="Pick a filter" className="relative row-span-3 border-r-2 sm:static sm:row-span-1">
            <div
              ref={filterListRef}
              role="group"
              aria-label="Photo filters"
              onPointerDown={(event) => {
                const list = event.currentTarget;
                if (event.pointerType !== "mouse" || event.button !== 0 || list.scrollHeight <= list.clientHeight) return;
                filterDragRef.current = {
                  x: event.clientX,
                  y: event.clientY,
                  scrollTop: list.scrollTop,
                  axis: null,
                };
              }}
              onPointerMove={(event) => {
                const drag = filterDragRef.current;
                if (!drag) return;
                const deltaX = event.clientX - drag.x;
                const deltaY = event.clientY - drag.y;
                if (!drag.axis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 4) {
                  drag.axis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
                  event.currentTarget.setPointerCapture(event.pointerId);
                }
                if (drag.axis) {
                  const delta = drag.axis === "horizontal" ? deltaX : deltaY;
                  event.currentTarget.scrollTop = drag.scrollTop - delta;
                }
              }}
              onPointerUp={() => { filterDragRef.current = null; }}
              onPointerCancel={() => { filterDragRef.current = null; }}
              onScroll={(event) => {
                const list = event.currentTarget;
                const firstItem = list.firstElementChild;
                const itemHeight = firstItem instanceof HTMLElement
                  ? firstItem.getBoundingClientRect().height + Number.parseFloat(getComputedStyle(list).rowGap || "0")
                  : list.clientHeight / FILTERS.length;
                const loopHeight = itemHeight * FILTERS.length;
                let scrollTop = list.scrollTop;

                if (scrollTop <= itemHeight) scrollTop += loopHeight;
                else if (scrollTop >= loopHeight * 2 - itemHeight) scrollTop -= loopHeight;

                if (scrollTop !== list.scrollTop) list.scrollTop = scrollTop;

                const centeredIndex = Math.round((scrollTop + list.clientHeight / 2 - itemHeight / 2) / itemHeight);
                setFilter(FILTERS[centeredIndex % FILTERS.length][1]);
              }}
              className="absolute inset-x-4 bottom-4 top-[4.625rem] flex cursor-grab select-none flex-col gap-2 overflow-y-auto overscroll-y-contain active:cursor-grabbing touch-pan-y sm:static sm:mt-3 sm:h-24 sm:gap-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {[...FILTERS, ...FILTERS, ...FILTERS].map(([label, value], index) => (
                <Button
                  variant={filter === value ? "default" : "outline"}
                  size="sm"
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
                  className="min-h-11 w-full min-w-0 shrink-0 sm:min-h-8"
                >
                  {label}
                </Button>
              ))}
            </div>
          </Step>
          <Step n={2} title="Eyes on the cues. Wait for green." className="border-b-2 sm:border-b-0 sm:border-r-2" />
          <Step n={3} title="Press Capture. Hold your pose on red." className="border-b-2 sm:border-b-0 sm:border-r-2" />
          <Step n={4} title={`Collect your ${totalPhotosNeeded} shots below.`} />
        </ol>
        </div>
      </div>
    </div>
  );
}

function EyeLevel({ direction }: { direction: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={`flex items-center gap-1 text-zinc-500 sm:gap-2 ${direction === "left" ? "flex-row-reverse" : ""}`}
    >
      <span className="whitespace-nowrap text-[7px] uppercase tracking-[0.2em] sm:text-[9px] sm:tracking-[0.3em]">Eye level</span>
      <span className={`flex items-center ${direction === "left" ? "flex-row-reverse" : ""}`}>
        <span className="h-px w-4 bg-zinc-400 sm:w-10" />
        <span
          className={`h-1.5 w-1.5 border-zinc-400 border-t border-r ${direction === "right" ? "rotate-45 -ml-1.5" : "-rotate-[135deg] -mr-1.5"}`}
        />
      </span>
    </div>
  );
}

function Step({ n, title, children, className = "" }: { n: number; title: string; children?: ReactNode; className?: string }) {
  return (
    <li className={`flex flex-col border-zinc-300 p-4 ${className}`}>
      <span className="text-2xl font-black leading-none text-zinc-950">{n}</span>
      <span className="mt-2 text-zinc-500 uppercase tracking-[0.15em] text-[9px] leading-relaxed">{title}</span>
      {children}
    </li>
  );
}
