"use client";

import { useRef, useState, useEffect } from "react";

interface Props {
  layout: any;
  onComplete: (photos: string[]) => void;
}

export default function CameraCapture({ layout, onComplete }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlash, setIsFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const totalPhotosNeeded = layout.slots.length;

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Start camera ONLY after user interaction (mobile-safe)
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // iOS requirement
        await videoRef.current.play();
      }

      setCameraReady(true);
    } catch (err) {
      alert("Camera access denied. Please enable camera permissions.");
      console.error(err);
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Mirror effect
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    return canvas.toDataURL("image/png");
  };

  const startSession = async () => {
    const capturedPhotos: string[] = [];

    for (let i = 0; i < totalPhotosNeeded; i++) {
      for (let count = 3; count > 0; count--) {
        setCountdown(count);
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

    onComplete(capturedPhotos);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-black text-white p-4">
      
      {/* Camera Container */}
      <div className="relative w-full max-w-3xl aspect-[4/3] md:aspect-[3/2] rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl">
        <video
          ref={videoRef}
          playsInline
          className="w-full h-full object-cover scale-x-[-1]"
        />

        {/* Countdown */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-20">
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
            className="w-16 h-12 bg-zinc-800 rounded border border-zinc-700 overflow-hidden"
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
