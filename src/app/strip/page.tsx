"use client";
import { useState } from "react";
import { StripLayout } from "@/lib/types";
import StripSelector from "@/components/stripSelector";
import CameraCapture from "@/components/cameraCapture"; // This will now contain your preview logic
import Customizer from "@/components/customizer";

type Step = "SELECT" | "CAMERA" | "CUSTOMIZE";

export default function StripPage() {
  const [step, setStep] = useState<Step>("SELECT");
  const [selectedLayout, setSelectedLayout] = useState<StripLayout | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);

  const handleSelect = (layout: StripLayout) => {
    setSelectedLayout(layout);
    setStep("CAMERA"); // Moves to the preview/capture screen
  };

  const handleCameraComplete = (capturedPhotos: string[]) => {
    setPhotos(capturedPhotos);
    setStep("CUSTOMIZE"); // Moves to the final editing screen
  };

  return (
    <main className="min-h-screen bg-[#020202]">
      {step === "SELECT" && <StripSelector onSelect={handleSelect} />}

      {step === "CAMERA" && selectedLayout && (
        <CameraCapture 
          layout={selectedLayout} 
          onComplete={handleCameraComplete} 
        />
      )}

      {step === "CUSTOMIZE" && selectedLayout && (
        <Customizer 
          layout={selectedLayout} 
          photos={photos} 
          onReset={() => setStep("SELECT")}
        />
      )}
    </main>
  );
}