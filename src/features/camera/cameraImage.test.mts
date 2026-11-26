import assert from "node:assert/strict";
import test from "node:test";

test("encodes captured photos as compressed JPEGs for session storage", async () => {
  const previewModule = await import("./cameraImage.ts");
  const encodeSessionPhoto = "encodeSessionPhoto" in previewModule
    ? previewModule.encodeSessionPhoto
    : undefined;
  const canvas = {
    toDataURL: (type?: string, quality?: number) => `${type};${quality}`,
  };

  assert.equal(typeof encodeSessionPhoto, "function", "encodeSessionPhoto should be implemented");
  assert.equal(encodeSessionPhoto!(canvas), "image/jpeg;0.82");
});

test("calculates a centered 3:4 crop for landscape and portrait cameras", async () => {
  const imageModule = await import("./cameraImage.ts").catch(() => ({}));
  const getPortraitCrop = "getPortraitCrop" in imageModule ? imageModule.getPortraitCrop : undefined;

  assert.equal(typeof getPortraitCrop, "function", "getPortraitCrop should be implemented");
  assert.deepEqual(getPortraitCrop!(1280, 720), { sx: 370, sy: 0, sw: 540, sh: 720 });
  assert.deepEqual(getPortraitCrop!(720, 1280), { sx: 0, sy: 160, sw: 720, sh: 960 });
});
