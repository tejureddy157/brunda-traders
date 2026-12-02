/**
 * Non-generative product photo enhancement (runs in the browser).
 * Never redraws the bag: it only isolates it from a plain backdrop, corrects
 * levels and centres the transparent cutout on a consistent 4:5 canvas.
 */
export type EnhanceOptions = {
  /** 0 keeps the original background; higher removes more of the backdrop. */
  tolerance: number;
  /** Space around the bag, percent of canvas. */
  padding: number;
  /** Vertical nudge, percent of canvas (-15..15). */
  offsetY: number;
};

export const defaultEnhance: EnhanceOptions = { tolerance: 38, padding: 9, offsetY: 0 };

export type EnhanceResult = { blob: Blob; url: string; warnings: string[] };

export const OUT_W = 1000;
export const OUT_H = 1250;

/** Require meaningful alpha transparency before an image can be published. */
export function hasTransparentPixels(rgba: ArrayLike<number>, minimumCoverage = 0.005): boolean {
  if (rgba.length < 4 || rgba.length % 4 !== 0) return false;
  let transparent = 0;
  const pixels = rgba.length / 4;
  for (let offset = 3; offset < rgba.length; offset += 4) {
    const alpha = rgba[offset];
    if (alpha !== undefined && alpha < 250) transparent += 1;
  }
  return transparent / pixels >= minimumCoverage;
}

export function hasTransparentEdges(rgba: ArrayLike<number>, width: number, height: number): boolean {
  if (width < 2 || height < 2 || rgba.length !== width * height * 4) return false;
  const samplePoints = [0, 0.25, 0.5, 0.75, 1];
  for (const point of samplePoints) {
    const x = Math.round(point * (width - 1));
    const y = Math.round(point * (height - 1));
    const edgeOffsets = [x * 4 + 3, ((height - 1) * width + x) * 4 + 3, (y * width) * 4 + 3, (y * width + width - 1) * 4 + 3];
    if (edgeOffsets.some((offset) => (rgba[offset] ?? 255) >= 32)) return false;
  }
  return true;
}

export async function blobHasTransparentPixels(blob: Blob): Promise<boolean> {
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return false;
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return hasTransparentPixels(pixels) && hasTransparentEdges(pixels, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
}

export async function enhanceBagPhoto(source: Blob, opts: EnhanceOptions): Promise<EnhanceResult> {
  const bitmap = await createImageBitmap(source);
  const warnings: string[] = [];
  if (Math.min(bitmap.width, bitmap.height) < 500) warnings.push("Low resolution photo — print on the bag may look soft. Consider a closer, sharper photo.");

  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale), h = Math.round(bitmap.height * scale);
  const work = document.createElement("canvas");
  work.width = w; work.height = h;
  const ctx = work.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Image processing is not available in this browser");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const img = ctx.getImageData(0, 0, w, h);
  const px = img.data;

  if (opts.tolerance === 0 && !(hasTransparentPixels(px) && hasTransparentEdges(px, w, h))) {
    throw new Error("Turn on background removal before approving a photo with a backdrop.");
  }

  if (sharpness(px, w, h) < 18) warnings.push("The photo looks blurry — please review the result before approving.");

  // 1. Background isolation by flood fill from the borders (only plain backdrops).
  const mask = new Uint8Array(w * h); // 1 = background
  if (opts.tolerance > 0) {
    const ref = borderColor(px, w, h);
    const tol2 = opts.tolerance * opts.tolerance * 3;
    const stack: number[] = [];
    const push = (i: number) => {
      if (mask[i]) return;
      const o = i * 4;
      const dr = px[o] - ref[0], dg = px[o + 1] - ref[1], db = px[o + 2] - ref[2];
      if (dr * dr + dg * dg + db * db <= tol2 || px[o + 3] < 20) { mask[i] = 1; stack.push(i); }
    };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop();
      if (i === undefined) continue;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) push(i - 1);
      if (x < w - 1) push(i + 1);
      if (y > 0) push(i - w);
      if (y < h - 1) push(i + w);
    }
    let bg = 0; for (let i = 0; i < mask.length; i++) bg += mask[i];
    const share = bg / mask.length;
    if (share < 0.03) throw new Error("The backdrop could not be separated. Use a plain, contrasting surface and try again.");
    if (share > 0.97) throw new Error("Background removal also removed the bag. Lower the background removal setting.");
    // Apply soft-edged alpha (3x3 feather).
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) { s += mask[yy * w + xx]; n++; }
      }
      px[(y * w + x) * 4 + 3] = Math.round(px[(y * w + x) * 4 + 3] * (1 - s / n));
    }
  }

  // 2. Gentle auto-levels on the bag pixels only (white balance + exposure).
  levels(px);
  ctx.putImageData(img, 0, 0);

  // 3. Bounding box of the bag.
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) {
    if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
  }
  if (r < l) throw new Error("No bag was found in the photo.");
  const bw = r - l + 1, bh = b - t + 1;

  // 4. Composite on studio background, centred with padding and soft shadow.
  const out = document.createElement("canvas");
  out.width = OUT_W; out.height = OUT_H;
  const o = out.getContext("2d");
  if (!o) throw new Error("Image processing is not available in this browser");
  const pad = Math.max(0, Math.min(30, opts.padding)) / 100;
  const fit = Math.min((OUT_W * (1 - pad * 2)) / bw, (OUT_H * (1 - pad * 2)) / bh);
  const dw = bw * fit, dh = bh * fit;
  const dx = (OUT_W - dw) / 2;
  const dy = (OUT_H - dh) / 2 + (opts.offsetY / 100) * OUT_H;
  o.imageSmoothingQuality = "high";
  o.filter = "contrast(1.03) saturate(1.03)";
  o.shadowColor = "rgba(20,43,32,0.20)";
  o.shadowBlur = 18;
  o.shadowOffsetY = 4;
  o.drawImage(work, l, t, bw, bh, dx, dy, dw, dh);
  o.filter = "none";
  o.shadowColor = "transparent";
  o.shadowBlur = 0;
  o.shadowOffsetY = 0;

  const blob = await new Promise<Blob>((res, rej) => out.toBlob((x) => (x ? res(x) : rej(new Error("Could not export image"))), "image/webp", 0.86));
  if (!(await blobHasTransparentPixels(blob))) {
    throw new Error("The background is still visible. Use a plain, contrasting surface or adjust background removal before approving.");
  }
  return { blob, url: URL.createObjectURL(blob), warnings };
}

function borderColor(px: Uint8ClampedArray, w: number, h: number): [number, number, number] {
  const rs: number[] = [], gs: number[] = [], bs: number[] = [];
  const add = (x: number, y: number) => { const o = (y * w + x) * 4; rs.push(px[o]); gs.push(px[o + 1]); bs.push(px[o + 2]); };
  const step = Math.max(1, Math.floor((w + h) / 400));
  for (let x = 0; x < w; x += step) { add(x, 0); add(x, h - 1); }
  for (let y = 0; y < h; y += step) { add(0, y); add(w - 1, y); }
  const med = (a: number[]) => a.sort((p, q) => p - q)[a.length >> 1];
  return [med(rs), med(gs), med(bs)];
}

function levels(px: Uint8ClampedArray) {
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
  let n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { hist[0][px[i]]++; hist[1][px[i + 1]]++; hist[2][px[i + 2]]++; n++; }
  if (!n) return;
  const lo: number[] = [], hi: number[] = [];
  for (let c = 0; c < 3; c++) {
    let acc = 0, a = 0, z = 255;
    for (let v = 0; v < 256; v++) { acc += hist[c][v]; if (acc > n * 0.01) { a = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v--) { acc += hist[c][v]; if (acc > n * 0.01) { z = v; break; } }
    lo.push(a); hi.push(Math.max(a + 40, z));
  }
  const k = 0.6; // keep 40% of the original tone so packaging colours stay true
  for (let i = 0; i < px.length; i += 4) for (let c = 0; c < 3; c++) {
    const v = px[i + c];
    const s = ((v - lo[c]) * 255) / (hi[c] - lo[c]);
    px[i + c] = Math.max(0, Math.min(255, v * (1 - k) + s * k));
  }
}

function sharpness(px: Uint8ClampedArray, w: number, h: number): number {
  const step = Math.max(1, Math.floor(Math.max(w, h) / 400));
  let sum = 0, sq = 0, n = 0;
  const gray = (x: number, y: number) => { const o = (y * w + x) * 4; return px[o] * 0.3 + px[o + 1] * 0.59 + px[o + 2] * 0.11; };
  for (let y = step; y < h - step; y += step) for (let x = step; x < w - step; x += step) {
    const lap = 4 * gray(x, y) - gray(x - step, y) - gray(x + step, y) - gray(x, y - step) - gray(x, y + step);
    sum += lap; sq += lap * lap; n++;
  }
  if (!n) return 0;
  const mean = sum / n;
  return Math.sqrt(sq / n - mean * mean);
}
