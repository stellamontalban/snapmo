import assert from "node:assert/strict";
import test from "node:test";

test("rebases a looping strip wheel without changing the active strip", async () => {
  const carouselModule = await import("./stripCarousel.ts").catch(() => ({}));
  const getLoopedStripState = "getLoopedStripState" in carouselModule
    ? carouselModule.getLoopedStripState
    : undefined;

  assert.equal(typeof getLoopedStripState, "function", "getLoopedStripState should be implemented");
  assert.deepEqual(getLoopedStripState!(0, 320, 3), { scrollOffset: 960, index: 0 });
  assert.deepEqual(getLoopedStripState!(1280, 320, 3), { scrollOffset: 1280, index: 1 });
  assert.deepEqual(getLoopedStripState!(1600, 320, 3), { scrollOffset: 640, index: 2 });
});

test("selects the centered strip when three strips are visible", async () => {
  const { getLoopedStripState } = await import("./stripCarousel.ts");

  assert.deepEqual(getLoopedStripState(320, 160, 3, 3), { scrollOffset: 320, index: 0 });
  assert.deepEqual(getLoopedStripState(480, 160, 3, 3), { scrollOffset: 480, index: 1 });
});

test("does not rebase while native scrolling is still active", async () => {
  const { getLoopedStripState } = await import("./stripCarousel.ts");

  assert.deepEqual(getLoopedStripState(160, 160, 3, 3, false), { scrollOffset: 160, index: 2 });
});
