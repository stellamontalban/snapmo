"use client";

import { useRouter } from "next/navigation";
import CameraPreviewDemo from "@/features/camera/CameraPreviewDemo";
import { STRIP_TEMPLATES } from "@/features/strip/stripTemplates";
import { clearPhotos, saveLayoutId, savePhotos } from "@/features/strip/stripSession";

const layout = STRIP_TEMPLATES["2x6"];

export default function PreviewPage() {
  const router = useRouter();

  const handleComplete = (photos: string[]) => {
    if (!saveLayoutId(layout.id) || !savePhotos(photos)) {
      clearPhotos();
      router.replace("/strip");
      return;
    }
    router.push("/strip/collect");
  };

  return <CameraPreviewDemo layout={layout} onComplete={handleComplete} />;
}
