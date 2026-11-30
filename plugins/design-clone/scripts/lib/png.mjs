// A small PNG codec on Node's zlib: decodes the non-interlaced 8-bit (and 16-bit) PNGs
// that Chrome's screenshots and most tools write, encodes 8-bit RGBA, and crops. Images are
// { width, height, data } with data as RGBA bytes, row by row.
import { deflateSync, inflateSync } from "node:zlib";

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

export function decode(buf) {
  if (!Buffer.isBuffer(buf)) buf = Buffer.from(buf);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG file");
  let pos = 8;
  let width = 0, height = 0, depth = 0, type = 0, interlace = 0;
  let palette = null, trns = null;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const name = buf.toString("latin1", pos + 4, pos + 8);
    const body = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (name === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      depth = body[8];
      type = body[9];
      interlace = body[12];
    } else if (name === "PLTE") palette = body;
    else if (name === "tRNS") trns = body;
    else if (name === "IDAT") idat.push(body);
    else if (name === "IEND") break;
  }
  if (!width || !height) throw new Error("PNG has no IHDR");
  if (interlace) throw new Error("interlaced PNGs are not supported");
  const channels = CHANNELS[type];
  if (!channels) throw new Error(`PNG color type ${type} is not supported`);
  if (type === 3 ? ![1, 2, 4, 8].includes(depth) : ![8, 16].includes(depth)) {
    throw new Error(`PNG bit depth ${depth} for color type ${type} is not supported`);
  }
  const raw = inflateSync(Buffer.concat(idat));
  const bitsPerPixel = channels * depth;
  const stride = Math.ceil((width * bitsPerPixel) / 8);
  const bpp = Math.max(1, bitsPerPixel >> 3);
  const lines = Buffer.alloc(stride * height);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const off = y * (stride + 1);
    const filter = raw[off];
    const line = raw.subarray(off + 1, off + 1 + stride);
    const out = lines.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) v += paeth(a, b, c);
      else if (filter !== 0) throw new Error(`bad PNG filter ${filter}`);
      out[x] = v & 0xff;
    }
    prev = out;
  }
  const data = new Uint8Array(width * height * 4);
  const sample = (row, i) => (depth === 16 ? row[i * 2] : row[i]);
  for (let y = 0; y < height; y++) {
    const row = lines.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      if (type === 3) {
        const perByte = 8 / depth;
        const byte = row[Math.floor(x / perByte)];
        const shift = 8 - depth * ((x % perByte) + 1);
        const idx = (byte >> shift) & ((1 << depth) - 1);
        data[o] = palette ? palette[idx * 3] : 0;
        data[o + 1] = palette ? palette[idx * 3 + 1] : 0;
        data[o + 2] = palette ? palette[idx * 3 + 2] : 0;
        data[o + 3] = trns && idx < trns.length ? trns[idx] : 255;
      } else if (type === 0) {
        const g = sample(row, x);
        data[o] = data[o + 1] = data[o + 2] = g;
        data[o + 3] = 255;
      } else if (type === 4) {
        const g = sample(row, x * 2);
        data[o] = data[o + 1] = data[o + 2] = g;
        data[o + 3] = sample(row, x * 2 + 1);
      } else if (type === 2) {
        data[o] = sample(row, x * 3);
        data[o + 1] = sample(row, x * 3 + 1);
        data[o + 2] = sample(row, x * 3 + 2);
        data[o + 3] = 255;
      } else {
        data[o] = sample(row, x * 4);
        data[o + 1] = sample(row, x * 4 + 1);
        data[o + 2] = sample(row, x * 4 + 2);
        data[o + 3] = sample(row, x * 4 + 3);
      }
    }
  }
  return { width, height, data };
}

function chunk(name, body) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(name, 4, "latin1");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, crc]);
}

// 8-bit RGBA, each row with the Sub filter, which suits screenshots' flat runs of color.
export function encode({ width, height, data }) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const off = y * (stride + 1);
    raw[off] = 1;
    for (let x = 0; x < stride; x++) {
      const v = data[y * stride + x];
      const a = x >= 4 ? data[y * stride + x - 4] : 0;
      raw[off + 1 + x] = (v - a) & 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([SIGNATURE, chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]);
}

export function blank(width, height, rgba = [255, 255, 255, 255]) {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set(rgba, i);
  return { width, height, data };
}

// The part of img inside the rectangle, clamped to the image. Rounds to whole pixels.
export function crop(img, x, y, w, h) {
  const x0 = Math.max(0, Math.round(x));
  const y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(img.width, Math.round(x + w));
  const y1 = Math.min(img.height, Math.round(y + h));
  const cw = Math.max(0, x1 - x0);
  const ch = Math.max(0, y1 - y0);
  const data = new Uint8Array(cw * ch * 4);
  for (let row = 0; row < ch; row++) {
    const from = ((y0 + row) * img.width + x0) * 4;
    data.set(img.data.subarray(from, from + cw * 4), row * cw * 4);
  }
  return { width: cw, height: ch, data };
}

// Images of one width stacked top to bottom: the tiles of a page too tall for one capture.
export function stack(images) {
  const width = images[0]?.width ?? 0;
  const height = images.reduce((s, i) => s + i.height, 0);
  const data = new Uint8Array(width * height * 4);
  let y = 0;
  for (const img of images) {
    if (img.width !== width) throw new Error("stack: tiles differ in width");
    data.set(img.data.subarray(0, img.width * img.height * 4), y * width * 4);
    y += img.height;
  }
  return { width, height, data };
}

// A smaller copy, each new pixel the average of the pixels it covers.
export function shrink(img, scale) {
  if (scale >= 1) return img;
  const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const y0 = Math.floor(y / scale), y1 = Math.min(img.height, Math.max(y0 + 1, Math.floor((y + 1) / scale)));
    for (let x = 0; x < w; x++) {
      const x0 = Math.floor(x / scale), x1 = Math.min(img.width, Math.max(x0 + 1, Math.floor((x + 1) / scale)));
      const sum = [0, 0, 0, 0];
      let n = 0;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        const o = (yy * img.width + xx) * 4;
        for (let k = 0; k < 4; k++) sum[k] += img.data[o + k];
        n++;
      }
      data.set(sum.map((v) => Math.round(v / n)), (y * w + x) * 4);
    }
  }
  return { width: w, height: h, data };
}

// Images side by side on a grey ground, with a gap between them.
export function besides(images, gap = 12) {
  const width = images.reduce((s, i) => s + i.width, 0) + gap * (images.length - 1);
  const height = Math.max(...images.map((i) => i.height));
  const out = blank(width, height, [128, 128, 128, 255]);
  let x = 0;
  for (const img of images) {
    for (let row = 0; row < img.height; row++) out.data.set(img.data.subarray(row * img.width * 4, (row + 1) * img.width * 4), (row * width + x) * 4);
    x += img.width + gap;
  }
  return out;
}

// The average color of a rectangle, as "#rrggbb", or null when it lies outside the image.
export function averageColor(img, x, y, w, h) {
  const c = crop(img, x, y, w, h);
  const n = c.width * c.height;
  if (!n) return null;
  const sum = [0, 0, 0];
  for (let i = 0; i < c.data.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += c.data[i + k];
  return "#" + sum.map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");
}

// Stretches of rows, at least minHeight tall, where every pixel is within `tolerance` of one
// color: a blank part of the page, such as an embed that never loaded.
export function blankRuns(img, { minHeight = 600, tolerance = 6, step = 4 } = {}) {
  const runs = [];
  let start = -1, color = null;
  const flat = (y) => {
    const o = y * img.width * 4;
    const r = img.data[o], g = img.data[o + 1], b = img.data[o + 2];
    for (let x = 0; x < img.width; x += step) {
      const p = o + x * 4;
      if (Math.abs(img.data[p] - r) > tolerance || Math.abs(img.data[p + 1] - g) > tolerance || Math.abs(img.data[p + 2] - b) > tolerance) return null;
    }
    return [r, g, b];
  };
  const close = (end) => {
    if (start >= 0 && end - start >= minHeight) runs.push({ y: start, h: end - start, color: "#" + color.map((v) => v.toString(16).padStart(2, "0")).join("") });
    start = -1;
  };
  for (let y = 0; y < img.height; y++) {
    const c = flat(y);
    if (c && start >= 0 && Math.abs(c[0] - color[0]) + Math.abs(c[1] - color[1]) + Math.abs(c[2] - color[2]) <= tolerance * 3) continue;
    close(y);
    if (c) {
      start = y;
      color = c;
    }
  }
  close(img.height);
  return runs;
}
