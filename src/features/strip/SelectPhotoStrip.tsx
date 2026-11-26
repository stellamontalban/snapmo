"use client";
import { useRouter } from "next/navigation";
import type { StripLayout } from "@/features/strip/stripTemplates";
import StripSelector from "@/features/strip/StripSelector";
import { clearPhotos, saveLayoutId } from "@/features/strip/stripSession";

export default function SelectPhotoStrip() {
  const router = useRouter();

  const handleSelect = (layout: StripLayout) => {
    if (!saveLayoutId(layout.id)) return;
    clearPhotos();
    router.push("/strip/camera");
  };

  return (
    <main className="min-h-screen bg-zinc-100">
      <StripSelector onSelect={handleSelect} />
    </main>
  );
}
