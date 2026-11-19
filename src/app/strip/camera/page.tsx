"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import CameraCapture from "@/components/cameraCapture";
import { STRIP_TEMPLATES, type StripLayout } from "@/lib/types";
import { getStripRedirect, readLayoutId, savePhotos } from "@/lib/stripSession";

export default function StripCameraPage() {
  const router = useRouter();
  const layoutId = useSyncExternalStore(
    () => () => undefined,
    readLayoutId,
    () => null,
  );
  const redirect = getStripRedirect("camera", layoutId, null);
  const layout: StripLayout | null = layoutId ? STRIP_TEMPLATES[layoutId] : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  const handleComplete = (photos: string[]) => {
    if (!savePhotos(photos)) return;
    router.push("/strip/collect");
  };

  if (!layout) return null;

  return <CameraCapture layout={layout} onComplete={handleComplete} />;
}
