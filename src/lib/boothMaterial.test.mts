import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";

test("creates a tiled non-metal dark wood panel material", async () => {
  const boothMaterial = await import("./boothMaterial.ts").catch(() => ({}));
  const createDarkWoodMaterial = "createDarkWoodMaterial" in boothMaterial
    ? boothMaterial.createDarkWoodMaterial
    : undefined;
  const diffuse = new THREE.Texture();
  const roughness = new THREE.Texture();

  assert.equal(typeof createDarkWoodMaterial, "function", "createDarkWoodMaterial should be implemented");
  const material = createDarkWoodMaterial!(diffuse, roughness);

  assert.equal(material.map, diffuse);
  assert.equal(material.roughnessMap, roughness);
  assert.equal(material.metalness, 0);
  assert.equal(material.roughness, 0.72);
  assert.equal(diffuse.colorSpace, THREE.SRGBColorSpace);
  assert.equal(diffuse.wrapS, THREE.RepeatWrapping);
  assert.equal(diffuse.wrapT, THREE.RepeatWrapping);
  assert.deepEqual(diffuse.repeat.toArray(), [2, 2]);
  assert.deepEqual(roughness.repeat.toArray(), [2, 2]);
  assert.equal(material.color.getHex(), 0x4f382f);
});

test("provides a dark wood fallback before texture maps load", async () => {
  const { createDarkWoodMaterial } = await import("./boothMaterial.ts");

  const material = createDarkWoodMaterial();

  assert.equal(material.map, null);
  assert.equal(material.roughnessMap, null);
  assert.equal(material.color.getHex(), 0x2f1e19);
});
