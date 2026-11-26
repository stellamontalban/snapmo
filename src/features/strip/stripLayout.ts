export interface StripGrid {
  width: number;
  height: number;
  rows: number;
  columns: number;
  padding: { top: number; right: number; bottom: number; left: number };
  rowGap: number;
  columnGap: number;
  alignY?: "start" | "center";
}

const PHOTO_RATIO = 3 / 4;

export function getStripPreviewFit(width: number, height: number) {
  return width / height < 0.5 ? "height" : "width";
}

export function getCollectedStripPreviewClass() {
  return "max-h-[min(56dvh,30rem)] max-w-[min(68vw,18rem)]";
}

export function getStripPreviewSlots(layout: {
  width: number;
  height: number;
  slots: { x: number; y: number; w: number; h: number }[];
}) {
  return layout.slots.map((slot) => ({
    left: `${(slot.x / layout.width) * 100}%`,
    top: `${(slot.y / layout.height) * 100}%`,
    width: `${(slot.w / layout.width) * 100}%`,
    height: `${(slot.h / layout.height) * 100}%`,
  }));
}

export function createStripSlots(grid: StripGrid) {
  const innerWidth = grid.width - grid.padding.left - grid.padding.right;
  const innerHeight = grid.height - grid.padding.top - grid.padding.bottom;
  const maxWidth = (innerWidth - grid.columnGap * (grid.columns - 1)) / grid.columns;
  const maxHeight = (innerHeight - grid.rowGap * (grid.rows - 1)) / grid.rows;
  const width = Math.min(maxWidth, maxHeight * PHOTO_RATIO);
  const height = width / PHOTO_RATIO;
  const contentWidth = width * grid.columns + grid.columnGap * (grid.columns - 1);
  const contentHeight = height * grid.rows + grid.rowGap * (grid.rows - 1);
  const startX = grid.padding.left + (innerWidth - contentWidth) / 2;
  const startY = grid.padding.top + (grid.alignY === "start" ? 0 : (innerHeight - contentHeight) / 2);

  return Array.from({ length: grid.rows * grid.columns }, (_, index) => {
    const row = Math.floor(index / grid.columns);
    const column = index % grid.columns;
    return {
      x: startX + column * (width + grid.columnGap),
      y: startY + row * (height + grid.rowGap),
      w: width,
      h: height,
    };
  });
}
