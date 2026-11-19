"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import PrintSlot from "@/components/printSlot";
import { STRIP_TEMPLATES } from "@/lib/types";
import { clearPhotos, getStripRedirect, readLayoutId, readPhotos } from "@/lib/stripSession";

export default function StripCollectPage() {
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
    <PrintSlot
      photos={photos}
      layout={layout}
      onRetake={() => {
        clearPhotos();
        router.push("/strip/camera");
      }}
    />
  );
}
