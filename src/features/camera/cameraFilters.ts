// "Classic Booth": a soft, warm-gray monochrome print look, baked into a canvas.
// Pure Canvas 2D (no ctx.filter, which Safari lacks).
// Always run on the freshly captured image so the effect never compounds.

export interface ClassicBoothSettings {
  levels: number; // 0-1, auto-levels strength (0 = off): stretches each photo to deep blacks / bright whites
  contrast: number; // 0-1, strength of the S-shaped tone curve (0 = straight line)
  midtones: number; // gamma on midtones: 1 = unchanged, below 1 brightens (high-key flash look)
  softness: number; // 0-1, how much blurred copy is mixed in
  glow: number; // 0-1, soft-focus glow on highlights and skin
  grain: number; // grain amplitude in 0-255 levels
  warmth: number; // 0-1, warm-gray tint (0 = neutral black and white)
  greenShift: number; // channel adjustment for removing green casts
  paper: number; // 0-1, brightest white of the print (below 1 keeps warm highlights from clipping)
  fade: number; // 0-1, lifts the blacks (matte print)
  vignette: number; // 0-1, edge falloff (centered slightly off-axis, like an uneven flash)
  hotspot: number; // 0-1, soft bright patch where the flash hits hardest (0 = off)
  dust: number; // 0-1, specks and scratches
}

export type PhotoFilter = "original" | "filter1" | "filter2" | "filter3";

export const filter1Preset: ClassicBoothSettings = {
  levels: 1.2,
  contrast: 0.45,
  midtones: 1.1,
  softness: 0.90,
  glow: 0.9,
  grain: 34,
  warmth: 0.40,
  greenShift: 0,
  paper: 0.88,
  fade: 0.07,
  vignette: 0.30,
  hotspot: 0.5,
  dust: 0.4,
};

export const filter3Preset: ClassicBoothSettings = {
  levels: 1.5,
  contrast: 0.35,
  midtones: 1,
  softness: 0.80,
  glow: 0.5,
  grain: 34,
  warmth: 0.85,
  greenShift: -0.07,
  paper: 0.90,
  fade: 0.08,
  vignette: 0.30,
  hotspot: 0.7,
  dust: 0.4,
};

// Hard-flash black and white: neutral, high-key, sharp, deep blacks, fine grain
export const filter2Preset: ClassicBoothSettings = {
  levels: 1.1,
  contrast: 0.50,
  midtones: 0.72,
  softness: 0.2,
  glow: 0.05,
  grain: 30,
  warmth: 0,
  greenShift: 0,
  paper: 1,
  fade: 0,
  vignette: 0.3,
  hotspot: 0,
  dust: 0.25,
};

export function getPhotoFilterPreset(filter: PhotoFilter) {
  if (filter === "filter1") return filter1Preset;
  if (filter === "filter2") return filter2Preset;
  if (filter === "filter3") return filter3Preset;
  return null;
}

// Where the flash lands, as a fraction of the frame. The vignette is centered a little
// off from the middle and the hotspot sits up and to the left, so exposure is uneven.
const VIGNETTE_CENTER = { x: 0.46, y: 0.44 };
const HOTSPOT_CENTER = { x: 0.4, y: 0.34 };

const GRAIN_REF_WIDTH = 360;
const GLOW_START = 0.7; // glow only comes from the brightest 40% of the tone range

// Remembers the auto-levels range between frames so the live preview doesn't pump.
// Omit for single photos (the capture) to use that photo's exact range.
export interface LevelsMemory {
  lo: number;
  hi: number;
  ready: boolean;
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clampChannel = (value: number) => Math.max(0, Math.min(255, Math.round(value)));

export function tintClassicPixel(gray: number, warmth: number, paper: number, greenShift = 0) {
  const base = gray * paper;
  const red = clampChannel(base * (1 + warmth * 0.26));
  const green = clampChannel(base * (1 + warmth * 0.2 + greenShift));
  const blue = clampChannel(base * (1 - warmth * 0.15));
  return (red << 16) | (green << 8) | blue;
}

// Small seeded RNG so dust lands in the same place for the live preview and the capture.
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function applyClassicBooth(
  canvas: HTMLCanvasElement,
  options: Partial<ClassicBoothSettings> = {},
  levelsMemory?: LevelsMemory
) {
  const s = { ...filter1Preset, ...options };
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  // The caller may have left a mirror transform on the context; the layers below must draw unflipped
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const { width: w, height: h } = canvas;

  // 0. Analyse the photo: a small copy gives the tonal range (for auto-levels)
  // and the source for the highlight glow
  const aw = Math.max(1, Math.round(w / 8));
  const ah = Math.max(1, Math.round(h / 8));
  const analysis = document.createElement("canvas");
  analysis.width = aw;
  analysis.height = ah;
  const actx = analysis.getContext("2d");
  let lo = 0;
  let hi = 255;
  let adata: ImageData | null = null;
  if (actx) {
    actx.imageSmoothingQuality = "high";
    actx.drawImage(canvas, 0, 0, aw, ah);
    adata = actx.getImageData(0, 0, aw, ah);
    const ad = adata.data;
    const hist = new Uint32Array(256);
    for (let i = 0; i < ad.length; i += 4) {
      hist[(0.299 * ad[i] + 0.587 * ad[i + 1] + 0.114 * ad[i + 2]) | 0]++;
    }
    const total = aw * ah;
    const percentile = (q: number) => {
      let acc = 0;
      for (let v = 0; v < 256; v++) {
        acc += hist[v];
        if (acc >= total * q) return v;
      }
      return 255;
    };
    // Dark hair/clothes should land on black, skin near white. Don't over-stretch flat or empty frames.
    lo = Math.min(percentile(0.005), 100);
    hi = Math.max(percentile(0.998), lo + 60, 140);
    if (levelsMemory) {
      if (levelsMemory.ready) {
        lo = levelsMemory.lo + (lo - levelsMemory.lo) * 0.15;
        hi = levelsMemory.hi + (hi - levelsMemory.hi) * 0.15;
      }
      levelsMemory.lo = lo;
      levelsMemory.hi = hi;
      levelsMemory.ready = true;
    }
    lo *= s.levels;
    hi = 255 - (255 - hi) * s.levels;
  }

  // 1. Soft optical focus: mix in a third-resolution (so blurred) copy; grain is added afterwards so it stays crisp
  if (s.softness > 0) {
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(w / 3));
    small.height = Math.max(1, Math.round(h / 3));
    const sctx = small.getContext("2d");
    if (sctx) {
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(canvas, 0, 0, small.width, small.height);
      ctx.save();
      ctx.globalAlpha = s.softness;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(small, 0, 0, w, h);
      ctx.restore();
    }
  }

  // 1b. Highlight glow (halation): keep only the brightest tones of the blurred
  // copy and screen them back, so light spreads from skin, not from shadows
  if (s.glow > 0 && actx && adata) {
    const ad = adata.data;
    const start = lo + (hi - lo) * GLOW_START;
    for (let i = 0; i < ad.length; i += 4) {
      const lum = 0.299 * ad[i] + 0.587 * ad[i + 1] + 0.114 * ad[i + 2];
      const v = lum > start ? ((lum - start) / Math.max(1, 255 - start)) * 255 : 0;
      ad[i] = ad[i + 1] = ad[i + 2] = v;
      ad[i + 3] = 255;
    }
    actx.putImageData(adata, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = s.glow;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(analysis, 0, 0, w, h);
    ctx.restore();
  }

  // 2. Monochrome tone: auto-levels -> midtone lift -> S-curve -> matte fade
  // (one lookup table), then grain and the warm-gray tint.
  // Grain is laid out in cells that scale with image width, so a live frame
  // and a full capture get the same apparent grain size.
  const range = Math.max(1, hi - lo);
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    let n = (i - lo) / range;
    n = n < 0 ? 0 : n > 1 ? 1 : n;
    n = Math.pow(n, s.midtones);
    n += s.contrast * (smoothstep(n) - n);
    lut[i] = n * 255 * (1 - s.fade) + 238 * s.fade;
  }

  const cell = Math.max(1, Math.round(w / GRAIN_REF_WIDTH));
  const cw = Math.ceil(w / cell);
  const noise = new Float32Array(cw * Math.ceil(h / cell));
  for (let i = 0; i < noise.length; i++) noise[i] = Math.random() - 0.5;

  const frame = ctx.getImageData(0, 0, w, h);
  const px = frame.data;
  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    const x = p % w;
    const y = (p / w) | 0;
    const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    const base = lut[lum | 0];
    let gray = base + noise[((y / cell) | 0) * cw + ((x / cell) | 0)] * s.grain * (1.15 - 0.7 * (base / 255));
    gray = gray < 0 ? 0 : gray > 255 ? 255 : gray;

    // Golden-yellow print tone; s.paper keeps highlights from clipping
    const tint = tintClassicPixel(gray, s.warmth, s.paper, s.greenShift);
    px[i] = (tint >>> 16) & 255;
    px[i + 1] = (tint >>> 8) & 255;
    px[i + 2] = tint & 255;
  }
  ctx.putImageData(frame, 0, 0);

  // 3. Subtle edge falloff
  if (s.vignette > 0) {
    const grad = ctx.createRadialGradient(
      w * VIGNETTE_CENTER.x, h * VIGNETTE_CENTER.y, Math.min(w, h) * 0.28,
      w * VIGNETTE_CENTER.x, h * VIGNETTE_CENTER.y, Math.max(w, h) * 0.72
    );
    grad.addColorStop(0, "rgba(28,18,10,0)");
    grad.addColorStop(1, `rgba(28,18,10,${s.vignette})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // 3b. Hotspot: a soft patch of extra light, warm on tinted prints and white on neutral ones
  if (s.hotspot > 0) {
    const cx = w * HOTSPOT_CENTER.x;
    const cy = h * HOTSPOT_CENTER.y;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.65);
    const tone = s.warmth > 0 ? "255,244,225" : "255,255,255";
    grad.addColorStop(0, `rgba(${tone},${s.hotspot * 0.3})`);
    grad.addColorStop(1, `rgba(${tone},0)`);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 4. Sparse dust and scratches
  if (s.dust > 0) {
    ctx.save();
    const rand = seededRandom(7);
    const unit = Math.max(w, h) / 1000;
    const specks = Math.round(30 * s.dust);
    for (let i = 0; i < specks; i++) {
      ctx.fillStyle = `rgba(245,240,228,${0.2 + rand() * 0.35})`;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, (0.5 + rand() * 1.4) * unit, 0, Math.PI * 2);
      ctx.fill();
    }
    const scratches = Math.round(3 * s.dust);
    for (let i = 0; i < scratches; i++) {
      const x = rand() * w;
      const y = rand() * h * 0.5;
      ctx.strokeStyle = `rgba(245,240,228,${0.12 + rand() * 0.2})`;
      ctx.lineWidth = unit;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 6 * unit, y + h * (0.15 + rand() * 0.4));
      ctx.stroke();
    }
    ctx.restore();
  }
}
