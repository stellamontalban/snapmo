export function getStripWatermark(
  width: number,
  height: number,
  slots: { y: number; h: number }[],
) {
  const lowestPhoto = Math.max(...slots.map((slot) => slot.y + slot.h));
  const whiteSpace = height - lowestPhoto;

  return {
    x: width - 10,
    y: height - 8,
    fontSize: Math.min(12, Math.max(7, Math.floor(whiteSpace - 8))),
    opacity: 0.35,
  };
}
