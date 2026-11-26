export function getLoopedStripState(
  scrollOffset: number,
  itemSize: number,
  itemCount: number,
  visibleItems = 1,
  rebase = true,
) {
  const loopSize = itemSize * itemCount;
  let adjustedOffset = scrollOffset;

  if (rebase && adjustedOffset <= itemSize) adjustedOffset += loopSize;
  else if (rebase && adjustedOffset >= loopSize * 2 - itemSize) adjustedOffset -= loopSize;

  return {
    scrollOffset: adjustedOffset,
    index: (Math.round(adjustedOffset / itemSize) + Math.floor(visibleItems / 2)) % itemCount,
  };
}
