"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { getBackDestination, shouldShowBackButton } from "@/lib/navigation";

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const destination = getBackDestination(pathname);

  if (!shouldShowBackButton(pathname)) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (destination) router.push(destination);
        else if (window.history.length > 1) router.back();
        else router.push("/");
      }}
      aria-label="Go back"
      title="Go back"
      className="snapmo-button snapmo-button-primary fixed z-[100] size-11 rounded-full p-0"
      style={{
        top: "calc(1rem + env(safe-area-inset-top, 0px))",
        left: "calc(1rem + env(safe-area-inset-left, 0px))",
      }}
    >
      <ArrowLeft aria-hidden className="size-4" />
    </button>
  );
}
