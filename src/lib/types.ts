// src/lib/types.ts

import { createStripSlots } from "./stripLayout.ts";

export type Step = "SELECT_STRIP" | "CAMERA" | "CUSTOMIZE";

export interface StripLayout {
  id: string;
  name: string;
  width: number;
  height: number;
  slots: { x: number; y: number; w: number; h: number }[];
}

// MAKE SURE THIS IS HERE
export const STRIP_TEMPLATES: Record<string, StripLayout> = {
  // Dimensions are the SVG frames scaled up; every slot is 3:4 portrait.
  "2x6": {
    id: "2x6",
    name: "Vertical Photo Strip",
    width: 285,
    height: 1380,
    slots: createStripSlots({
      width: 285,
      height: 1380,
      rows: 4,
      columns: 1,
      padding: { top: 17, right: 17, bottom: 17, left: 17 },
      rowGap: 3,
      columnGap: 0,
    }),
  },
  "4x2": {
    id: "4x2",
    name: "Grid Photo Strip",
    width: 642,
    height: 948,
    slots: createStripSlots({
      width: 642,
      height: 948,
      rows: 2,
      columns: 2,
      padding: { top: 38, right: 40, bottom: 134, left: 40 },
      rowGap: 12,
      columnGap: 10,
      alignY: "start",
    }),
  },
  "landscape-4": {
    id: "landscape-4",
    name: "Horizontal Photo Strip",
    width: 1380,
    height: 480,
    slots: createStripSlots({
      width: 1380,
      height: 480,
      rows: 1,
      columns: 4,
      padding: { top: 17, right: 17, bottom: 17, left: 17 },
      rowGap: 0,
      columnGap: 8,
    }),
  },
};
