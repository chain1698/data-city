import * as THREE from "three";

/**
 * Procedural canvas textures. Everything is generated at runtime so the site
 * ships zero image assets for the 3D world. All functions are client-only —
 * call them inside useMemo within the canvas tree.
 */

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  return { canvas, ctx };
}

/** Grid of lit windows used as map + emissiveMap on skyline towers. */
export function createWindowTexture(seed = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 256);
  ctx.fillStyle = "#05080f";
  ctx.fillRect(0, 0, 128, 256);

  let random = seed;
  const next = () => {
    // Deterministic LCG so both skyline meshes don't get identical patterns.
    random = (random * 16807) % 2147483647;
    return random / 2147483647;
  };

  const cols = 8;
  const rows = 22;
  const cellW = 128 / cols;
  const cellH = 256 / rows;
  const palette = ["#a8d8ff", "#7fb8e8", "#ffd9a8", "#67e8f9"];
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 0; x < cols; x++) {
      const r = next();
      if (r > 0.42) continue; // most windows dark — reads as night offices
      const color = palette[Math.floor(next() * palette.length)];
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.35 + next() * 0.65;
      ctx.fillRect(x * cellW + 2.5, y * cellH + 2, cellW - 5, cellH - 4);
    }
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

/**
 * Distant skyline silhouette with scattered lit specks, drawn once and placed
 * on billboard cards at the fog boundary to fake an endless city.
 */
export function createSkylineCardTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 256);

  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, "rgba(7,11,20,0)");
  sky.addColorStop(0.55, "rgba(10,16,30,0.35)");
  sky.addColorStop(1, "rgba(13,20,36,0.9)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 256);

  let x = 0;
  while (x < 1024) {
    const w = 18 + Math.random() * 46;
    const h = 40 + Math.random() * 150;
    ctx.fillStyle = "rgba(6,10,19,0.92)";
    ctx.fillRect(x, 256 - h, w, h);
    // Sparse lit windows on the silhouette
    const specks = Math.floor((w * h) / 900);
    for (let i = 0; i < specks; i++) {
      ctx.fillStyle = Math.random() > 0.8 ? "rgba(126,224,255,0.8)" : "rgba(150,180,220,0.5)";
      ctx.fillRect(x + 2 + Math.random() * (w - 4), 256 - h + 4 + Math.random() * (h - 8), 1.6, 2.4);
    }
    x += w + 2 + Math.random() * 10;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

/** Subtle circuit-like grid for the plaza floor. */
export function createPlazaTexture(accent = "#37e0ff"): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = "#070c16";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "rgba(70,110,160,0.16)";
  ctx.lineWidth = 1;
  const step = size / 16;
  for (let i = 0; i <= 16; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  // A few accent traces so the floor reads as a circuit board, not a chessboard.
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const sx = Math.floor(Math.random() * 16) * step;
    const sy = Math.floor(Math.random() * 16) * step;
    const len = (1 + Math.floor(Math.random() * 4)) * step;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    if (Math.random() > 0.5) ctx.lineTo(sx + len, sy);
    else ctx.lineTo(sx, sy + len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
