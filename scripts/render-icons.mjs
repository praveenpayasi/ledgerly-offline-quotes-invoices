#!/usr/bin/env node
/**
 * Renders the app icons and splash mark from the same geometry as assets/source/*.svg,
 * using nothing but Node's standard library.
 *
 * Why this exists: no SVG rasteriser (rsvg-convert, Inkscape, ImageMagick) is required
 * to build this template, and pulling in a native image dependency for six static files
 * would be a poor trade. Every shape in the source artwork is a rounded rectangle, so a
 * small scanline rasteriser with 4x supersampling reproduces them exactly.
 *
 * If you redraw the SVGs with shapes this renderer does not understand, either extend
 * `ASSETS` below or export the PNGs with a real vector tool - see assets/source/README.md.
 *
 * Usage: npm run assets:icons
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(HERE, '..', 'assets');

const FOREST = '#1E3A2F';
const CANVAS = '#F7F4EE';
const AMBER = '#C8871B';
const BLACK = '#000000';

/** Rounded rectangle. `rx` of 0 is a plain rectangle. */
const rect = (x, y, w, h, rx, fill, alpha = 1) => ({ x, y, w, h, rx, fill, alpha });

/**
 * The "L" mark is exactly two overlapping rectangles, which is also how the SVG path
 * is drawn (stem + foot). Keeping one helper means the PNG can never drift from the SVG.
 */
const letterL = (x, y, stemW, totalH, footW, footH, fill) => [
  rect(x, y, stemW, totalH, 0, fill),
  rect(x, y + totalH - footH, footW, footH, 0, fill),
];

/** viewBox is always square; shapes are expressed in that space and scaled on render. */
const assetDefs = [
  {
    file: 'icon.png',
    size: 1024,
    view: 1024,
    shapes: [
      rect(0, 0, 1024, 1024, 228, FOREST),
      rect(236, 260, 552, 14, 7, CANVAS, 0.22),
      rect(236, 352, 398, 14, 7, CANVAS, 0.22),
      ...letterL(352, 260, 118, 448, 354, 118, CANVAS),
      rect(352, 752, 320, 34, 17, AMBER),
    ],
  },
  {
    file: 'favicon.png',
    size: 48,
    view: 1024,
    shapes: [
      rect(0, 0, 1024, 1024, 228, FOREST),
      ...letterL(352, 260, 118, 448, 354, 118, CANVAS),
      rect(352, 752, 320, 34, 17, AMBER),
    ],
  },
  {
    file: 'android-icon-foreground.png',
    size: 1024,
    view: 1024,
    shapes: [
      rect(330, 312, 364, 12, 6, FOREST, 0.3),
      rect(330, 388, 256, 12, 6, FOREST, 0.3),
      ...letterL(398, 312, 96, 346, 268, 96, FOREST),
      rect(398, 686, 232, 26, 13, AMBER),
    ],
  },
  {
    file: 'android-icon-background.png',
    size: 1024,
    view: 1024,
    shapes: [rect(0, 0, 1024, 1024, 0, CANVAS)],
  },
  {
    file: 'android-icon-monochrome.png',
    size: 1024,
    view: 1024,
    shapes: [...letterL(398, 312, 96, 346, 268, 96, BLACK), rect(398, 686, 232, 26, 13, BLACK)],
  },
  {
    file: 'splash-icon.png',
    size: 512,
    view: 512,
    shapes: [
      rect(96, 96, 320, 320, 76, FOREST),
      ...letterL(186, 158, 44, 160, 128, 44, CANVAS),
      rect(186, 340, 112, 14, 7, AMBER),
    ],
  },
];

const hexToRgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Is the point inside this rounded rectangle? Corner arcs are true circle quadrants. */
function inside(shape, px, py) {
  const { x, y, w, h } = shape;
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const r = Math.min(shape.rx, w / 2, h / 2);
  if (r <= 0) return true;

  const cx = px < x + r ? x + r : px > x + w - r ? x + w - r : px;
  const cy = py < y + r ? y + r : py > y + h - r ? y + h - r : py;
  if (cx === px || cy === py) return true; // on an edge band, not a corner
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

const SAMPLES = 4; // 4x4 supersampling per output pixel

function render({ size, view, shapes }) {
  const pixels = new Uint8ClampedArray(size * size * 4);
  const scale = view / size;
  const step = 1 / SAMPLES;
  const offset = step / 2;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      // Accumulate straight (non-premultiplied) colour and coverage.
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      for (let sy = 0; sy < SAMPLES; sy += 1) {
        for (let sx = 0; sx < SAMPLES; sx += 1) {
          const vx = (px + offset + sx * step) * scale;
          const vy = (py + offset + sy * step) * scale;

          // Painter's algorithm: later shapes composite over earlier ones.
          let sr = 0;
          let sg = 0;
          let sb = 0;
          let sa = 0;
          for (const shape of shapes) {
            if (!inside(shape, vx, vy)) continue;
            const [cr, cg, cb] = shape.rgb;
            const alpha = shape.alpha;
            const out = alpha + sa * (1 - alpha);
            if (out === 0) continue;
            sr = (cr * alpha + sr * sa * (1 - alpha)) / out;
            sg = (cg * alpha + sg * sa * (1 - alpha)) / out;
            sb = (cb * alpha + sb * sa * (1 - alpha)) / out;
            sa = out;
          }
          r += sr * sa;
          g += sg * sa;
          b += sb * sa;
          a += sa;
        }
      }

      const total = SAMPLES * SAMPLES;
      const alpha = a / total;
      const i = (py * size + px) * 4;
      if (alpha > 0) {
        pixels[i] = r / a;
        pixels[i + 1] = g / a;
        pixels[i + 2] = b / a;
      }
      pixels[i + 3] = Math.round(alpha * 255);
    }
  }
  return pixels;
}

// --- Minimal PNG encoder (RGBA, 8-bit, no interlace) ---

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function encodePng(pixels, size) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace

  // One filter byte (0 = None) per scanline.
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    Buffer.from(pixels.buffer, y * size * 4, size * 4).copy(raw, rowStart + 1);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

let written = 0;
for (const def of assetDefs) {
  for (const shape of def.shapes) shape.rgb = hexToRgb(shape.fill);
  const png = encodePng(render(def), def.size);
  const target = path.join(ASSETS, def.file);
  writeFileSync(target, png);
  console.log(`${def.file.padEnd(32)} ${def.size}x${def.size}  ${(png.length / 1024).toFixed(1)} KB`);
  written += 1;
}
console.log(`\nRendered ${written} assets from assets/source geometry.`);
