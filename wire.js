/* A30 label printer wire protocol - pure functions, no DOM.
   Phomemo A30 / P12 family: BLE service 0xff00, write 0xff02, notify 0xff03.
   Raster: ESC @ + GS v 0, MSB-first, set bit = ink, row padded to whole bytes.
   The printer prints along the tape, so the image is rotated 90 degrees clockwise
   before sending: rows become the label length, bytes per row become the tape width. */

const P12_INIT = [
  [0x1f, 0x11, 0x38],
  [0x1f, 0x11, 0x11, 0x1f, 0x11, 0x12, 0x1f, 0x11, 0x09, 0x1f, 0x11, 0x13],
  [0x1f, 0x11, 0x09],
  [0x1f, 0x11, 0x19, 0x1f, 0x11, 0x11],
  [0x1f, 0x11, 0x19],
  [0x1f, 0x11, 0x07],
];

function u8(arr) { return Uint8Array.from(arr); }

function p12InitSequence() { return P12_INIT.map(u8); }

/* density 1..4 (1 light, 4 very dark) */
function p12Density(level) {
  const raw = (level === undefined || level === null || isNaN(level)) ? 3 : level;
  const n = Math.min(4, Math.max(1, Math.round(raw)));
  return u8([0x1f, 0x11, 0x02, n]);
}

function p12Header(widthBytes, rows) {
  return u8([
    0x1b, 0x40,
    0x1d, 0x76, 0x30, 0x00,
    widthBytes % 256, Math.floor(widthBytes / 256) % 256,
    rows % 256, Math.floor(rows / 256) % 256,
  ]);
}

function p12Feed() { return u8([0x1b, 0x64, 0x0d]); }

/* Pack a boolean ink map (row-major, width x height) into 1bpp MSB-first raster. */
function packRaster(ink, width, height) {
  const widthBytes = Math.ceil(width / 8);
  const out = new Uint8Array(widthBytes * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!ink[y * width + x]) continue;
      const byteIdx = y * widthBytes + ((x / 8) | 0);
      const bit = 7 - (x % 8);
      out[byteIdx] |= (1 << bit);
    }
  }
  return { data: out, widthBytes, heightLines: height };
}

/* Rotate a packed raster 90 degrees clockwise. */
function rotate90CW(data, widthBytes, heightLines) {
  const srcW = widthBytes * 8;
  const srcH = heightLines;
  const dstWBytes = Math.ceil(srcH / 8);
  const dstH = srcW;
  const out = new Uint8Array(dstWBytes * dstH);
  for (let sy = 0; sy < srcH; sy++) {
    for (let sx = 0; sx < srcW; sx++) {
      const pixel = (data[sy * widthBytes + ((sx / 8) | 0)] >> (7 - (sx % 8))) & 1;
      if (!pixel) continue;
      const dx = srcH - 1 - sy;
      const dy = sx;
      out[dy * dstWBytes + ((dx / 8) | 0)] |= (1 << (7 - (dx % 8)));
    }
  }
  return { data: out, widthBytes: dstWBytes, heightLines: dstH };
}

/* Rotate a packed raster 180 degrees (row order reversed, bits mirrored in each byte).
   Used as a "comes out upside down" fix without retraining the whole pipeline. */
function rotate180(data, widthBytes, heightLines) {
  const out = new Uint8Array(data.length);
  for (let y = 0; y < heightLines; y++) {
    const srcRow = y * widthBytes;
    const dstRow = (heightLines - 1 - y) * widthBytes;
    for (let b = 0; b < widthBytes; b++) {
      let v = data[srcRow + b];
      let r = 0;
      for (let i = 0; i < 8; i++) { r = (r << 1) | ((v >> i) & 1); }
      out[dstRow + (widthBytes - 1 - b)] = r;
    }
  }
  return { data: out, widthBytes, heightLines };
}

/* Split into BLE write chunks. */
function chunkData(data, size) {
  const s = size || 128;
  const out = [];
  for (let i = 0; i < data.length; i += s) out.push(data.slice(i, Math.min(i + s, data.length)));
  return out;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { p12InitSequence, p12Density, p12Header, p12Feed, packRaster, rotate90CW, rotate180, chunkData };
}
