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
  // Dimensions are the SVG frames scaled up; every slot is 3:4 portrait.
  "2x6": {
    id: "2x6",
    name: "Classic 2x6",
    file: "/assets/strip2X6.svg",
    width: 285,
    height: 1380,
    slots: [
      { x: 17, y: 17, w: 251, h: 334 },
      { x: 17, y: 354, w: 251, h: 334 },
      { x: 17, y: 692, w: 251, h: 334 },
      { x: 17, y: 1029, w: 251, h: 334 },
    ],
  },
  "4x2": {
    id: "4x2",
    name: "Wide 4x2",
    file: "/assets/strip4x2.svg",
    width: 642,
    height: 948,
    slots: [
      { x: 40, y: 38, w: 275, h: 382 },
      { x: 325, y: 38, w: 275, h: 382 },
      { x: 40, y: 432, w: 275, h: 382 },
      { x: 325, y: 432, w: 275, h: 382 },
    ],
  },
};