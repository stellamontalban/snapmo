import assert from "node:assert/strict";
import test from "node:test";

test("caps live preview width without changing its aspect ratio", async () => {
  const previewModule = await import("./cameraPreview.ts").catch(() => ({}));
  const fitPreview = "fitPreview" in previewModule ? previewModule.fitPreview : undefined;

  assert.equal(typeof fitPreview, "function", "fitPreview should be implemented");
  assert.deepEqual(fitPreview!(960, 1280, 360), { width: 360, height: 480 });
  assert.deepEqual(fitPreview!(240, 320, 360), { width: 240, height: 320 });
});

test("encodes captured photos as compressed JPEGs for session storage", async () => {
  const previewModule = await import("./cameraPreview.ts");
  const encodeSessionPhoto = "encodeSessionPhoto" in previewModule
    ? previewModule.encodeSessionPhoto
    : undefined;
  const canvas = {
    toDataURL: (type?: string, quality?: number) => `${type};${quality}`,
  };

  assert.equal(typeof encodeSessionPhoto, "function", "encodeSessionPhoto should be implemented");
  assert.equal(encodeSessionPhoto!(canvas), "image/jpeg;0.82");
});
