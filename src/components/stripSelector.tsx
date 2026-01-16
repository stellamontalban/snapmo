"use client";
import { STRIP_TEMPLATES, StripLayout } from "@/lib/types";
import { useState } from "react";

interface Props {
  onSelect: (layout: StripLayout) => void;
}

export default function StripSelector({ onSelect }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-8">
      {/* Aesthetic Header */}
      <h1 className="text-2xl font-extralight tracking-[0.3em] uppercase mb-16 text-zinc-900">
        Select Frame Style
      </h1>
      
      {/* Selection Grid */}
      <div className="flex gap-12 mb-16">
        {Object.values(STRIP_TEMPLATES).map((strip) => (
          <div 
            key={strip.id}
            onClick={() => setSelectedId(strip.id)}
            className={`cursor-pointer transition-all duration-500 group ${
              selectedId === strip.id ? "scale-105" : "opacity-40 hover:opacity-100"
            }`}
          >
            <div className={`p-2 border-2 transition-colors duration-500 ${
              selectedId === strip.id ? "border-black" : "border-transparent"
            }`}>
              <img 
                src={strip.file} 
                alt={strip.name} 
                className="h-[400px] w-auto shadow-sm" 
              />
            </div>
            <p className="mt-4 text-center text-[10px] tracking-widest uppercase font-bold">
              {strip.name}
            </p>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <button
        disabled={!selectedId}
        onClick={() => onSelect(STRIP_TEMPLATES[selectedId!])}
        className="px-16 py-4 bg-black text-white rounded-full text-xs tracking-[0.2em] uppercase transition-all active:scale-95 disabled:bg-zinc-100 disabled:text-zinc-400"
      >
        Enter Booth
      </button>
    </div>
  );
}