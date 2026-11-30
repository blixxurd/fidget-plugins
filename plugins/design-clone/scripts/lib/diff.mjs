// The pixel diff behind the self-check score. Two RGBA images are compared over the larger
// of their sizes, so a crop that is taller or wider than the other counts its extra area
// as different. A pixel differs when its perceived color distance (YIQ, as pixelmatch uses)
// is above the threshold. The coarse score compares 8x8 block averages with a looser
// threshold, which forgives anti-aliasing and one-pixel shifts and shows whether the layout
// lines up.

const MAX_YIQ = 35215;

// Colors are blended onto white first, so transparent and white pixels compare equal.
function blend(c, a) {
  return 255 + ((c - 255) * a) / 255;
}

function yiqDelta(r1, g1, b1, a1, r2, g2, b2, a2) {
  if (a1 < 255) {
    r1 = blend(r1, a1); g1 = blend(g1, a1); b1 = blend(b1, a1);
  }
  if (a2 < 255) {
    r2 = blend(r2, a2); g2 = blend(g2, a2); b2 = blend(b2, a2);
  }
  const y = (r1 - r2) * 0.29889531 + (g1 - g2) * 0.58662247 + (b1 - b2) * 0.11448223;
  const i = (r1 - r2) * 0.59597799 - (g1 - g2) * 0.2741761 - (b1 - b2) * 0.32180189;
  const q = (r1 - r2) * 0.21147017 - (g1 - g2) * 0.52261711 + (b1 - b2) * 0.31114694;
  return 0.5053 * y * y + 0.299 * i * i + 0.1957 * q * q;
}

function pixel(img, x, y) {
  if (x >= img.width || y >= img.height) return null;
  const o = (y * img.width + x) * 4;
  return img.data.subarray(o, o + 4);
}

function blocks(img, size, W, H) {
  const bw = Math.ceil(W / size);
  const bh = Math.ceil(H / size);
  const out = new Float64Array(bw * bh * 4);
  const filled = new Uint8Array(bw * bh);
  for (let by = 0; by < bh; by++) {
    for (let bx = 0; bx < bw; bx++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = by * size; y < Math.min(H, (by + 1) * size); y++) {
        for (let x = bx * size; x < Math.min(W, (bx + 1) * size); x++) {
          const p = pixel(img, x, y);
          if (!p) continue;
          r += blend(p[0], p[3]); g += blend(p[1], p[3]); b += blend(p[2], p[3]);
          n++;
        }
      }
      const i = by * bw + bx;
      // A block counts as present only when most of it lies inside the image. A block cut by
      // the edge of the compared area is measured against its own part, so a strip thinner
      // than a block is still compared rather than scored as a match.
      const area = (Math.min(W, (bx + 1) * size) - bx * size) * (Math.min(H, (by + 1) * size) - by * size);
      filled[i] = n * 2 >= area ? 1 : 0;
      if (n) out.set([r / n, g / n, b / n, 255], i * 4);
    }
  }
  return { out, filled, count: bw * bh };
}

// compare(a, b) -> { score, coarse, diffPixels, total, width, height, widthDelta, heightDelta, image }
// score and coarse are percentages of matching pixels and blocks, rounded to 0.1.
export function compare(a, b, { threshold = 0.1, coarseThreshold = 0.2, block = 8, image = true } = {}) {
  const W = Math.max(a.width, b.width);
  const H = Math.max(a.height, b.height);
  const total = W * H;
  const limit = MAX_YIQ * threshold * threshold;
  const out = image ? new Uint8Array(total * 4) : null;
  let diffPixels = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = pixel(a, x, y);
      const q = pixel(b, x, y);
      const o = (y * W + x) * 4;
      const differs = !p || !q || yiqDelta(p[0], p[1], p[2], p[3], q[0], q[1], q[2], q[3]) > limit;
      if (differs) diffPixels++;
      if (out) {
        if (differs) out.set(p && q ? [230, 30, 60, 255] : [250, 160, 0, 255], o);
        else {
          const g = 255 - (255 - (0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2])) * 0.25;
          out.set([g, g, g, 255], o);
        }
      }
    }
  }
  const A = blocks(a, block, W, H);
  const B = blocks(b, block, W, H);
  const coarseLimit = MAX_YIQ * coarseThreshold * coarseThreshold;
  let coarseDiff = 0;
  for (let i = 0; i < A.count; i++) {
    if (!A.filled[i] || !B.filled[i]) {
      if (A.filled[i] !== B.filled[i]) coarseDiff++;
      continue;
    }
    const d = yiqDelta(A.out[i * 4], A.out[i * 4 + 1], A.out[i * 4 + 2], 255, B.out[i * 4], B.out[i * 4 + 1], B.out[i * 4 + 2], 255);
    if (d > coarseLimit) coarseDiff++;
  }
  const pct = (bad, all) => (all ? Math.round((1 - bad / all) * 1000) / 10 : 100);
  return {
    score: pct(diffPixels, total),
    coarse: pct(coarseDiff, A.count),
    diffPixels,
    total,
    width: W,
    height: H,
    widthDelta: b.width - a.width,
    heightDelta: b.height - a.height,
    image: out ? { width: W, height: H, data: out } : null,
  };
}
