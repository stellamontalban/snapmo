"use client";
import { useRouter } from "next/navigation";
import type { StripLayout } from "@/lib/types";
import StripSelector from "@/components/stripSelector";
import { clearPhotos, saveLayoutId } from "@/lib/stripSession";

export default function StripPage() {
  const router = useRouter();

  const handleSelect = (layout: StripLayout) => {
    if (!saveLayoutId(layout.id)) return;
    clearPhotos();
    router.push("/strip/camera");
  };

  return (
    <main className="min-h-screen bg-zinc-100 dark:bg-[#020202]">
      <StripSelector onSelect={handleSelect} />
    </main>
  );
}
