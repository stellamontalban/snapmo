import assert from "node:assert/strict";
import test from "node:test";

import * as cameraPreview from "./cameraImage.ts";
import * as vintage from "./cameraFilters.ts";

test("each filter resolves one preset for the full captured effect", () => {
  const getPreset = vintage.getPhotoFilterPreset;

  assert.ok(getPreset);
  assert.equal(getPreset("original"), null);
  assert.equal(getPreset("filter1"), vintage.filter1Preset);
  assert.equal(getPreset("filter2"), vintage.filter2Preset);
  assert.equal(getPreset("filter3"), vintage.filter3Preset);
});

test("camera uses a lightweight preview derived from the selected preset", () => {
  const getPreview = cameraPreview.getLightweightPreviewFilter;
  const buildPreview = cameraPreview.buildLightweightPreviewFilter;

  assert.ok(getPreview);
  assert.ok(buildPreview);
  assert.equal(getPreview("original"), "none");
  assert.match(buildPreview({ ...vintage.filter1Preset, warmth: 0.37 }), /sepia\(0\.37\)/);
});
