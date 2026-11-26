"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import PhotoStripPrinter from "@/features/strip/PhotoStripPrinter";
import { STRIP_TEMPLATES } from "@/features/strip/stripTemplates";
import { clearPhotos, getStripRedirect, readLayoutId, readPhotos } from "@/features/strip/stripSession";

export default function CollectPhotoStrip() {
  const router = useRouter();
  const hydrated = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const layoutId = hydrated ? readLayoutId() : null;
  const photos = hydrated ? readPhotos() : null;
  const redirect = hydrated ? getStripRedirect("collect", layoutId, photos) : null;
  const layout = layoutId ? STRIP_TEMPLATES[layoutId] : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (!layout || !photos) return null;

  return (
    <PhotoStripPrinter
      photos={photos}
      layout={layout}
      onRetake={() => {
        clearPhotos();
        router.push("/strip/camera");
      }}
    />
  );
}
