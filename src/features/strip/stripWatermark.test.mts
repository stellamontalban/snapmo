import assert from "node:assert/strict";
import test from "node:test";
import { STRIP_TEMPLATES } from "./stripTemplates.ts";

test("positions the watermark inside the bottom-right strip corner", async () => {
  const watermarkModule = await import("./stripWatermark.ts").catch(() => ({}));
  const getStripWatermark = "getStripWatermark" in watermarkModule
    ? watermarkModule.getStripWatermark
    : undefined;

  assert.equal(typeof getStripWatermark, "function", "getStripWatermark should be implemented");
  const classic = STRIP_TEMPLATES["2x6"];
  assert.deepEqual(
    getStripWatermark!(classic.width, classic.height, classic.slots),
    { x: 275, y: 1372, fontSize: 9, opacity: 0.35 },
  );

  Object.values(STRIP_TEMPLATES).forEach((layout) => {
    const watermark = getStripWatermark!(layout.width, layout.height, layout.slots);
    const lowestPhoto = Math.max(...layout.slots.map((slot) => slot.y + slot.h));
    assert.ok(watermark.y - watermark.fontSize >= lowestPhoto);
    assert.ok(watermark.fontSize <= 12);
  });
});
