import assert from "node:assert/strict";
import test from "node:test";

import * as vintage from "./cameraFilters.ts";

test("Filter 1 produces a visible yellow tint", () => {
  const packed = vintage.tintClassicPixel?.(160, 0.55, 0.88);

  assert.notEqual(packed, undefined);
  const pixel = [(packed >>> 16) & 255, (packed >>> 8) & 255, packed & 255];
  assert.ok(pixel[0] > pixel[2]);
  assert.ok(pixel[1] > pixel[2]);
  assert.ok(pixel[0] - pixel[1] <= 15);
  assert.ok((pixel[0] + pixel[1]) / 2 - pixel[2] >= 25);
});

test("Filter 3 keeps a strong sepia tint without a green cast", () => {
  const softPreset = vintage.filter3Preset;

  assert.ok(softPreset);
  const soft = vintage.tintClassicPixel(160, softPreset.warmth, softPreset.paper, softPreset.greenShift);
  const yellowBias = (pixel) => {
    const red = (pixel >>> 16) & 255;
    const green = (pixel >>> 8) & 255;
    const blue = pixel & 255;
    return (red + green) / 2 - blue;
  };

  assert.ok(yellowBias(soft) >= 25);
  assert.ok(((soft >>> 16) & 255) - ((soft >>> 8) & 255) >= 14);
});
