import * as THREE from "three";

export const DARK_WOOD_TEXTURES = {
  diffuse: "/assets/dark-wood-diffuse-512.jpg",
  roughness: "/assets/dark-wood-roughness-512.jpg",
} as const;

export function applyDarkWoodTextures(
  material: THREE.MeshStandardMaterial,
  diffuse: THREE.Texture,
  roughness: THREE.Texture,
) {
  diffuse.colorSpace = THREE.SRGBColorSpace;
  for (const texture of [diffuse, roughness]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
  }

  material.map = diffuse;
  material.roughnessMap = roughness;
  material.color.setHex(0x4f382f);
  material.needsUpdate = true;
}

export function createDarkWoodMaterial(diffuse?: THREE.Texture, roughness?: THREE.Texture) {
  const material = new THREE.MeshStandardMaterial({
    color: 0x2f1e19,
    metalness: 0,
    roughness: 0.72,
  });

  if (diffuse && roughness) applyDarkWoodTextures(material, diffuse, roughness);
  return material;
}
