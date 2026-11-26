"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { applyDarkWoodTextures, createDarkWoodMaterial, DARK_WOOD_TEXTURES } from "@/lib/boothMaterial";

type PhotoBooth3DProps = {
  onEnter: () => void;
  displayFont: string;
  scriptFont: string;
  fallback: ReactNode;
  className?: string;
};

// Booth dimensions (scene units ≈ metres), proportioned from the reference photo
const W = 1.7;
const H = 1.94;
const D = 1.0;
const FRONT = D / 2;
const DOOR_L = -0.22;
const DOOR_R = 0.42;
const BASE_H = 0.07;
const HEADER_H = 0.08;

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const redraw = () => {
    ctx.clearRect(0, 0, width, height);
    draw(ctx);
    texture.needsUpdate = true;
  };
  return { texture, redraw };
}

function linen() {
  const { texture } = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#151517";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 2) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
      ctx.fillRect(0, i, 256, 1);
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`;
      ctx.fillRect(i, 0, 1, 256);
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

export default function PhotoBooth3D({
  onEnter,
  displayFont,
  scriptFont,
  fallback,
  className,
}: PhotoBooth3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onEnterRef = useRef(onEnter);
  // Rendered client-only (ssr: false), so probing WebGL here is safe
  const [supported] = useState(() => {
    try {
      return !!document.createElement("canvas").getContext("webgl2");
    } catch {
      return false;
    }
  });

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !supported) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.7;

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    const target = new THREE.Vector3(0, 1.18, 0);

    // ---------- Lights ----------
    scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x101014, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-2.5, 4, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2;
    key.shadow.camera.right = 2;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -1;
    key.shadow.bias = -0.0005;
    key.shadow.radius = 6;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb8c8ff, 1.2);
    rim.position.set(3, 2.5, -3);
    scene.add(rim);

    // ---------- Materials ----------
    const textureLoader = new THREE.TextureLoader();
    const wood = createDarkWoodMaterial();
    let disposed = false;
    Promise.allSettled([
      textureLoader.loadAsync(DARK_WOOD_TEXTURES.diffuse),
      textureLoader.loadAsync(DARK_WOOD_TEXTURES.roughness),
    ]).then(([diffuse, roughness]) => {
      if (diffuse.status === "fulfilled" && roughness.status === "fulfilled" && !disposed) {
        applyDarkWoodTextures(wood, diffuse.value, roughness.value);
        return;
      }
      if (diffuse.status === "fulfilled") diffuse.value.dispose();
      if (roughness.status === "fulfilled") roughness.value.dispose();
    });
    const trim = new THREE.MeshStandardMaterial({
      color: 0xe4e7ea,
      metalness: 0.9,
      roughness: 0.25,
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x2a2c30,
      metalness: 0.6,
      roughness: 0.5,
    });
    const interior = new THREE.MeshStandardMaterial({
      color: 0xeceae6,
      roughness: 0.9,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x9fb2b8,
      roughness: 0.8,
    });

    const booth = new THREE.Group();
    scene.add(booth);
    const interactive: THREE.Object3D[] = [];

    const box = (
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      booth.add(mesh);
      interactive.push(mesh);
      return mesh;
    };

    // ---------- Cabinet ----------
    const T = 0.04; // panel thickness
    box(W, H, T, wood, 0, H / 2, -FRONT + T / 2); // back
    box(T, H, D, wood, -W / 2 + T / 2, H / 2, 0); // left side
    box(T, H, D, wood, W / 2 - T / 2, H / 2, 0); // right side
    box(W, 0.03, D, wood, 0, H + 0.015, 0); // flush roof

    const leftW = DOOR_L + W / 2;
    const rightW = W / 2 - DOOR_R;
    box(leftW, H, T, wood, -W / 2 + leftW / 2, H / 2, FRONT - T / 2);
    box(rightW, H, T, wood, W / 2 - rightW / 2, H / 2, FRONT - T / 2);
    box(DOOR_R - DOOR_L, HEADER_H, T, wood, (DOOR_L + DOOR_R) / 2, H - HEADER_H / 2, FRONT - T / 2);
    box(W, BASE_H, T, wood, 0, BASE_H / 2, FRONT - T / 2); // wood kick plate

    // Hairline reveal around the doorway — the only frame detail
    for (const x of [DOOR_L, DOOR_R]) {
      box(0.008, H - BASE_H - HEADER_H, 0.004, trim, x, BASE_H + (H - BASE_H - HEADER_H) / 2, FRONT + 0.002);
    }

    // ---------- Interior ----------
    const innerW = W / 2 - T - DOOR_L;
    const innerBack = new THREE.Mesh(new THREE.PlaneGeometry(innerW, H - 0.1), interior);
    innerBack.position.set(DOOR_L + innerW / 2, H / 2, -FRONT + T + 0.002);
    innerBack.receiveShadow = true;
    booth.add(innerBack);
    const partition = new THREE.Mesh(new THREE.PlaneGeometry(D - 2 * T, H - 0.1), interior);
    partition.rotation.y = Math.PI / 2;
    partition.position.set(DOOR_L, H / 2, 0);
    booth.add(partition);
    const innerFloor = new THREE.Mesh(new THREE.PlaneGeometry(innerW, D - 2 * T), floorMat);
    innerFloor.rotation.x = -Math.PI / 2;
    innerFloor.position.set(DOOR_L + innerW / 2, BASE_H, 0);
    innerFloor.receiveShadow = true;
    booth.add(innerFloor);

    const boothLight = new THREE.PointLight(0xffe2bf, 2.4, 3, 2);
    boothLight.position.set(0.1, 1.6, 0.05);
    booth.add(boothLight);

    // ---------- Poster ----------
    const poster = canvasTexture(480, 630, (ctx) => {
      ctx.fillStyle = "#f4eeec";
      ctx.fillRect(0, 0, 480, 630);

      ctx.strokeStyle = "rgba(8,8,8,0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, 424, 574);
      ctx.strokeStyle = "rgba(166,125,119,0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(38, 38, 404, 554);

      ctx.fillStyle = "#080808";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 84px ${scriptFont}, cursive`;
      ctx.fillText("Snap", 240, 180);
      ctx.fillText("Your", 240, 285);
      ctx.fillText("Moment", 240, 390);

      ctx.strokeStyle = "rgba(8,8,8,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(180, 470);
      ctx.lineTo(300, 470);
      ctx.stroke();

      ctx.font = `900 34px ${displayFont}, sans-serif`;
      ctx.fillText("by snapmo", 240, 515);
    });
    const posterW = 0.46;
    const posterH = 0.6;
    const posterX = -0.53;
    const posterY = 1.5;
    // Thin, shallow dark-gray frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 0.3, roughness: 0.4 });
    box(posterW + 0.016, posterH + 0.016, 0.006, frameMat, posterX, posterY, FRONT + 0.003);
    const posterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(posterW, posterH),
      new THREE.MeshStandardMaterial({ map: poster.texture, roughness: 0.6 })
    );
    posterMesh.position.set(posterX, posterY, FRONT + 0.0065);
    booth.add(posterMesh);

    // ---------- Photo slot ----------
    const plate = canvasTexture(128, 228, (ctx) => {
      ctx.fillStyle = "#d9dcdf";
      ctx.fillRect(0, 0, 128, 228);
      ctx.strokeStyle = "#8a8f95";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 124, 224);
      ctx.fillStyle = "#1b1c1f";
      ctx.textAlign = "center";
      ctx.font = "800 22px Arial, sans-serif";
      ctx.fillText("PHOTOS", 64, 36);
      ctx.font = "700 13px Arial, sans-serif";
      ctx.fillText("DELIVERED", 64, 56);
      ctx.fillText("HERE", 64, 72);
      ctx.fillRect(40, 92, 48, 6);
      ctx.fillRect(40, 108, 48, 6);
      ctx.fillRect(22, 150, 84, 58);
    });
    const plateMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.13, 0.23),
      new THREE.MeshStandardMaterial({ map: plate.texture, metalness: 0.4, roughness: 0.45 })
    );
    plateMesh.position.set(-0.5, 0.66, FRONT + 0.004);
    booth.add(plateMesh);
    const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 12), darkMetal);
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(-0.36, 0.78, FRONT + 0.004);
    booth.add(keyhole);

    // ---------- Sign ----------
    const sign = canvasTexture(1024, 320, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 320);
      g.addColorStop(0, "#fbfaf6");
      g.addColorStop(1, "#ecebe5");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 320);
      ctx.strokeStyle = "#9b9a94";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 1014, 310);
      ctx.fillStyle = "#0d0d0f";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 230px ${displayFont}, Impact, sans-serif`;
      ctx.fillText("snapmo", 512, 172);
    });
    const signW = 1.08;
    const signH = 0.34;
    const signX = -0.18;
    const signY = H + 0.03 + 0.1 + signH / 2;
    const signMat = new THREE.MeshStandardMaterial({
      map: sign.texture,
      emissive: 0xffffff,
      emissiveMap: sign.texture,
      emissiveIntensity: 0.35,
      roughness: 0.5,
    });
    const signEdge = new THREE.MeshStandardMaterial({ color: 0xd8d6cf, roughness: 0.6 });
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(signW, signH, 0.05), [
      signEdge, signEdge, signEdge, signEdge, signMat, signEdge,
    ]);
    signMesh.position.set(signX, signY, 0.1);
    signMesh.castShadow = true;
    booth.add(signMesh);
    interactive.push(signMesh);
    const postGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8);
    for (const dx of [-0.32, 0.32]) {
      const post = new THREE.Mesh(postGeo, trim);
      post.position.set(signX + dx, H + 0.03 + 0.08, 0.1);
      booth.add(post);
    }
    const signGlow = new THREE.PointLight(0xfff4e0, 0.8, 1.6, 2);
    signGlow.position.set(signX, signY, 0.5);
    booth.add(signGlow);

    // ---------- Curtain ----------
    const curtainTop = H - HEADER_H - 0.01;
    const curtainBottom = 0.78;
    const curtainW = DOOR_R - DOOR_L - 0.02;
    const curtainH = curtainTop - curtainBottom;
    const cols = 90;
    const rows = 24;
    const curtainGeo = new THREE.PlaneGeometry(curtainW, curtainH, cols, rows);
    const curtainPos = curtainGeo.attributes.position as THREE.BufferAttribute;
    const baseUV = curtainGeo.attributes.uv.array.slice();
    const curtain = new THREE.Mesh(
      curtainGeo,
      new THREE.MeshStandardMaterial({
        map: linen(),
        roughness: 0.8,
        side: THREE.DoubleSide,
      })
    );
    curtain.position.set(0, curtainBottom, FRONT - 0.09);
    curtain.castShadow = true;
    booth.add(curtain);
    interactive.push(curtain);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, curtainW + 0.04, 8), trim);
    rod.rotation.z = Math.PI / 2;
    rod.position.set((DOOR_L + DOOR_R) / 2, curtainTop, FRONT - 0.09);
    booth.add(rod);

    let curtainOpen = 0;
    let curtainTarget = 0;
    const updateCurtain = (t: number) => {
      curtainOpen += (curtainTarget - curtainOpen) * 0.08;
      const gather = 1 - curtainOpen * 0.42;
      for (let i = 0; i < curtainPos.count; i++) {
        const u = baseUV[i * 2];
        const v = baseUV[i * 2 + 1];
        const hang = 1 - v; // 0 at rod, 1 at hem
        const x = DOOR_R - 0.01 - (1 - u) * curtainW * gather;
        const pleat = Math.sin(u * Math.PI * 2 * 10) * 0.016 * (1 + curtainOpen * 1.2);
        const ripple = reduceMotion
          ? 0
          : (Math.sin(u * 11 + t * 1.2) * 0.006 + Math.sin(v * 4 + t * 0.8 + u * 3) * 0.004) * hang;
        curtainPos.setXYZ(i, x, v * curtainH, pleat + ripple - hang * curtainOpen * 0.04);
      }
      curtainPos.needsUpdate = true;
      curtainGeo.computeVertexNormals();
    };

    // ---------- Ground shadow ----------
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.ShadowMaterial({ opacity: 0.45 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Fonts arrive asynchronously; repaint the text textures once they load
    Promise.all([
      document.fonts.load(`900 100px ${displayFont}`),
      document.fonts.load(`700 60px ${scriptFont}`),
    ])
      .then(() => {
        sign.redraw();
        poster.redraw();
      })
      .catch(() => {});

    // ---------- Sizing ----------
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
      const objH = 2.75;
      const objW = 2.6; // includes room for the yaw sway
      const dist =
        Math.max(objH / 2 / Math.tan(halfFov), objW / 2 / (Math.tan(halfFov) * camera.aspect)) * 1.08 + D / 2;
      camera.position.set(0.35, target.y + 0.35, dist);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(container);
    fit();

    // ---------- Interaction ----------
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2(10, 10);
    const tilt = { x: 0, y: 0 };
    let hovering = false;

    const toNdc = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
    };
    const hitTest = () => {
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(interactive, false);
      return hits[0]?.object ?? null;
    };
    const onWindowMove = (ev: PointerEvent) => {
      tilt.x = (ev.clientX / window.innerWidth) * 2 - 1;
      tilt.y = (ev.clientY / window.innerHeight) * 2 - 1;
    };
    const onCanvasMove = (ev: PointerEvent) => {
      toNdc(ev);
      const hit = hitTest();
      hovering = !!hit;
      curtainTarget = hit === curtain ? 1 : hit ? 0.25 : 0;
      renderer.domElement.style.cursor = hovering ? "pointer" : "default";
    };
    const onCanvasLeave = () => {
      hovering = false;
      curtainTarget = 0;
      renderer.domElement.style.cursor = "default";
    };
    const onClick = (ev: MouseEvent) => {
      toNdc(ev as PointerEvent);
      if (hitTest()) onEnterRef.current();
    };
    if (finePointer && !reduceMotion) {
      window.addEventListener("pointermove", onWindowMove);
    }
    renderer.domElement.addEventListener("pointermove", onCanvasMove);
    renderer.domElement.addEventListener("pointerleave", onCanvasLeave);
    renderer.domElement.addEventListener("click", onClick);

    // ---------- Loop ----------
    const clock = new THREE.Clock();
    const baseYaw = -0.32;
    let raf = 0;
    const render = () => {
      const t = clock.getElapsedTime();
      if (reduceMotion) {
        booth.rotation.y = baseYaw;
      } else {
        const yaw = baseYaw + Math.sin(t * 0.35) * 0.1 + tilt.x * 0.28;
        booth.rotation.y += (yaw - booth.rotation.y) * 0.05;
        booth.rotation.x += (tilt.y * 0.04 - booth.rotation.x) * 0.05;
        booth.position.y = Math.sin(t * 0.8) * 0.015;
      }
      signMat.emissiveIntensity = 0.32 + (hovering ? 0.15 : 0) + Math.sin(t * 2) * 0.02;
      updateCurtain(t);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onWindowMove);
      renderer.domElement.removeEventListener("pointermove", onCanvasMove);
      renderer.domElement.removeEventListener("pointerleave", onCanvasLeave);
      renderer.domElement.removeEventListener("click", onClick);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            for (const value of Object.values(m)) {
              if (value instanceof THREE.Texture) value.dispose();
            }
            m.dispose();
          }
        }
      });
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [displayFont, scriptFont, supported]);

  if (!supported) return <>{fallback}</>;

  return (
    <div
      ref={containerRef}
      role="link"
      tabIndex={0}
      aria-label="Enter the snapmo photo booth"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onEnter();
        }
      }}
      className={className}
    />
  );
}
