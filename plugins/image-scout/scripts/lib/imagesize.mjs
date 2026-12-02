// What an image file is and how big, read from its first bytes: JPEG, PNG, GIF, WebP and AVIF,
// the raster formats every browser shows. Anything else (SVG, HEIC, HTML posing as an image)
// is not an image here.

export const EXT = { jpeg: "jpg", png: "png", gif: "gif", webp: "webp", avif: "avif" };

export function imageInfo(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 16) return null;
  // PNG: signature, then IHDR's width and height.
  if (buf.readUInt32BE(0) === 0x89504e47 && buf.readUInt32BE(4) === 0x0d0a1a0a) {
    return buf.length >= 24 ? { type: "png", width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) } : null;
  }
  // GIF87a / GIF89a: logical screen size, little-endian.
  if (buf.toString("latin1", 0, 6) === "GIF87a" || buf.toString("latin1", 0, 6) === "GIF89a") {
    return { type: "gif", width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  // WebP: RIFF....WEBP, then VP8 (lossy), VP8L (lossless) or VP8X (extended).
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP" && buf.length >= 30) {
    const chunk = buf.toString("latin1", 12, 16);
    if (chunk === "VP8 ") return { type: "webp", width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { type: "webp", width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") return { type: "webp", width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
    return null;
  }
  // JPEG: walk the segments to the first start-of-frame marker.
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xff) {
        i++;
        continue;
      }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      const len = buf.readUInt16BE(i + 2);
      const sof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (sof) return { type: "jpeg", width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      if (len < 2) return null;
      i += 2 + len;
    }
    return null;
  }
  // AVIF: an ISO-BMFF ftyp box naming avif/avis, then the ispe property's size.
  if (buf.toString("latin1", 4, 8) === "ftyp") {
    const brands = buf.toString("latin1", 8, Math.min(buf.length, 8 + buf.readUInt32BE(0)));
    if (!/avi[fs]/.test(brands)) return null;
    const at = buf.indexOf("ispe", 0, "latin1");
    if (at < 0 || at + 16 > buf.length) return { type: "avif", width: null, height: null };
    return { type: "avif", width: buf.readUInt32BE(at + 8), height: buf.readUInt32BE(at + 12) };
  }
  return null;
}
