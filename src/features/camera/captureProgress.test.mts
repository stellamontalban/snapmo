import assert from "node:assert/strict";
import test from "node:test";

test("numbers pending shots and replaces completed shots with photos", async () => {
  const captureStrip = await import("./captureProgress.ts").catch(() => ({}));
  const getCaptureSlots = "getCaptureSlots" in captureStrip
    ? captureStrip.getCaptureSlots
    : undefined;

  assert.equal(typeof getCaptureSlots, "function", "getCaptureSlots should be implemented");
  assert.deepEqual(getCaptureSlots!(4, ["photo-1", "photo-2"], true), [
    { number: 1, photo: "photo-1", active: false },
    { number: 2, photo: "photo-2", active: false },
    { number: 3, photo: null, active: true },
    { number: 4, photo: null, active: false },
  ]);
});

test("does not highlight a shot before capture starts", async () => {
  const { getCaptureSlots } = await import("./captureProgress.ts");

  assert.deepEqual(getCaptureSlots(4, [], false), [
    { number: 1, photo: null, active: false },
    { number: 2, photo: null, active: false },
    { number: 3, photo: null, active: false },
    { number: 4, photo: null, active: false },
  ]);
});
