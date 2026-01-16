// src/lib/types.ts

export type Step = "SELECT_STRIP" | "CAMERA" | "CUSTOMIZE";

export interface StripLayout {
  id: string;
  name: string;
  file: string;
  width: number;
  height: number;
  slots: { x: number; y: number; w: number; h: number }[];
}

// MAKE SURE THIS IS HERE
export const STRIP_TEMPLATES: Record<string, StripLayout> = {
  "2x6": {
    id: "2x6",
    name: "Classic 2x6",
    file: "/assets/strip2X6.svg",
    width: 300,
    height: 900,
    slots: [
      { x: 25, y: 50, w: 250, h: 180 },
      { x: 25, y: 250, w: 250, h: 180 },
      { x: 25, y: 450, w: 250, h: 180 },
      { x: 25, y: 650, w: 250, h: 180 },
    ],
  },
  "4x2": {
    id: "4x2",
    name: "Wide 4x2",
    file: "/assets/strip4x2.svg",
    width: 800,
    height: 400,
    slots: [
      { x: 10, y: 10, w: 185, h: 185 },
      { x: 205, y: 10, w: 185, h: 185 },
    ],
  },
};