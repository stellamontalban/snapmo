"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import CameraCapture from "@/features/camera/CameraCapture";
import { STRIP_TEMPLATES, type StripLayout } from "@/features/strip/stripTemplates";
import { getStripRedirect, readLayoutId, savePhotos } from "@/features/strip/stripSession";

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
    if (!savePhotos(photos)) {
      alert("The photos could not be saved in this tab. Please choose a frame and try again.");
      router.replace("/strip");
      return;
    }
    router.push("/strip/collect");
  };

  if (!layout) return null;

  return <CameraCapture layout={layout} onComplete={handleComplete} />;
}
