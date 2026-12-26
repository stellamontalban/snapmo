import assert from "node:assert/strict";
import test from "node:test";
import { STRIP_TEMPLATES } from "./stripTemplates.ts";

const closeTo = (actual: number, expected: number) => {
  assert.ok(Math.abs(actual - expected) < 0.001, `expected ${actual} to be close to ${expected}`);
};

test("generates a centered grid of 3:4 photo slots", async () => {
  const stripLayout = await import("./stripLayout.ts").catch(() => ({}));
  const createStripSlots = "createStripSlots" in stripLayout
    ? stripLayout.createStripSlots
    : undefined;

  assert.equal(typeof createStripSlots, "function", "createStripSlots should be implemented");

  const slots = createStripSlots!({
    width: 285,
    height: 1380,
    rows: 4,
    columns: 1,
    padding: { top: 17, right: 17, bottom: 17, left: 17 },
    rowGap: 3,
    columnGap: 0,
  });

  assert.equal(slots.length, 4);
  slots.forEach((slot) => closeTo(slot.w / slot.h, 3 / 4));
  closeTo(slots[0].x, 17.15625);
  closeTo(slots[0].y, 17);
  closeTo(slots[1].y - slots[0].y - slots[0].h, 3);
});

test("all configured strip templates use consistent 3:4 photo slots", () => {
  Object.values(STRIP_TEMPLATES).forEach((template) => {
    assert.equal(template.slots.length, 4);
    template.slots.forEach((slot) => closeTo(slot.w / slot.h, 3 / 4));
  });
});

test("horizontal frame fits four equal 3:4 photos within the frame", () => {
  const horizontal = STRIP_TEMPLATES["landscape-4"];
  assert.equal(horizontal.slots.length, 4);
  horizontal.slots.forEach((slot) => {
    closeTo(slot.w / slot.h, 3 / 4);
    assert.ok(slot.x >= 0 && slot.y >= 0);
    assert.ok(slot.x + slot.w <= horizontal.width);
    assert.ok(slot.y + slot.h <= horizontal.height);
  });
  horizontal.slots.slice(1).forEach((slot, index) => {
    closeTo(slot.w, horizontal.slots[0].w);
    closeTo(slot.h, horizontal.slots[0].h);
    assert.ok(slot.x > horizontal.slots[index].x + horizontal.slots[index].w);
  });
});

test("includes the three supported four-photo arrangements", () => {
  assert.deepEqual(Object.keys(STRIP_TEMPLATES), [
    "2x6",
    "4x2",
    "landscape-4",
  ]);
});

test("preserves strip slot positions in the collection preview", async () => {
  const stripLayout = await import("./stripLayout.ts").catch(() => ({}));
  const getStripPreviewSlots = "getStripPreviewSlots" in stripLayout
    ? stripLayout.getStripPreviewSlots
    : undefined;

  assert.equal(typeof getStripPreviewSlots, "function", "getStripPreviewSlots should be implemented");
  assert.deepEqual(
    getStripPreviewSlots!({
      width: 200,
      height: 400,
      slots: [{ x: 20, y: 40, w: 100, h: 120 }],
    }),
    [{ left: "10%", top: "10%", width: "50%", height: "30%" }],
  );
});

test("chooses a preview fit that preserves each paper proportion", async () => {
  const { getStripPreviewFit } = await import("./stripLayout.ts");

  assert.equal(getStripPreviewFit(285, 1380), "height");
  assert.equal(getStripPreviewFit(642, 948), "width");
  assert.equal(getStripPreviewFit(1380, 480), "width");
});
