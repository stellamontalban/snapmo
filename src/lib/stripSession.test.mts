import assert from "node:assert/strict";
import test from "node:test";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  readonly length = 0;

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

async function loadStripSession() {
  const stripSession = await import("./stripSession.ts").catch(() => ({}));
  assert.ok("saveLayoutId" in stripSession, "strip session API should be implemented");
  return stripSession as typeof import("./stripSession.ts");
}

test("round-trips a known layout and rejects stale layout IDs", async () => {
  const { readLayoutId, saveLayoutId } = await loadStripSession();
  const storage = new MemoryStorage();

  assert.equal(saveLayoutId("2x6", storage), true);
  assert.equal(readLayoutId(storage), "2x6");
  storage.setItem("snapmo.strip.layout", "retired-layout");
  assert.equal(readLayoutId(storage), null);
  assert.equal(saveLayoutId("retired-layout", storage), false);
});

test("accepts only non-empty arrays of image data URLs", async () => {
  const { readPhotos, savePhotos } = await loadStripSession();
  const storage = new MemoryStorage();
  const photos = ["data:image/png;base64,one", "data:image/jpeg;base64,two"];

  assert.equal(savePhotos(photos, storage), true);
  assert.deepEqual(readPhotos(storage), photos);
  storage.setItem("snapmo.strip.photos", JSON.stringify([]));
  assert.equal(readPhotos(storage), null);
  storage.setItem("snapmo.strip.photos", JSON.stringify(["https://example.com/photo.png"]));
  assert.equal(readPhotos(storage), null);
  storage.setItem("snapmo.strip.photos", "not-json");
  assert.equal(readPhotos(storage), null);
});

test("clears photos without clearing the selected layout", async () => {
  const { clearPhotos, readLayoutId, readPhotos, saveLayoutId, savePhotos } = await loadStripSession();
  const storage = new MemoryStorage();
  saveLayoutId("4x2", storage);
  savePhotos(["data:image/png;base64,photo"], storage);

  clearPhotos(storage);

  assert.equal(readLayoutId(storage), "4x2");
  assert.equal(readPhotos(storage), null);
});

test("reports storage quota failures", async () => {
  const { saveLayoutId, savePhotos } = await loadStripSession();
  const storage = new MemoryStorage();
  storage.setItem = () => {
    throw new DOMException("Quota exceeded", "QuotaExceededError");
  };

  assert.equal(saveLayoutId("2x6", storage), false);
  assert.equal(savePhotos(["data:image/png;base64,photo"], storage), false);
});

test("redirects stages whose prerequisites are missing", async () => {
  const { getStripRedirect } = await loadStripSession();
  const photos = ["data:image/png;base64,photo"];
  const completePhotos = Array.from({ length: 4 }, (_, index) => `data:image/png;base64,photo-${index}`);

  assert.equal(getStripRedirect("camera", null, null), "/strip");
  assert.equal(getStripRedirect("camera", "2x6", null), null);
  assert.equal(getStripRedirect("collect", "2x6", null), "/strip");
  assert.equal(getStripRedirect("collect", null, photos), "/strip");
  assert.equal(getStripRedirect("collect", "2x6", photos), "/strip");
  assert.equal(getStripRedirect("collect", "2x6", completePhotos), null);
});
