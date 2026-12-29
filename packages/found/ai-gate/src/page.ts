// Draws an item's page as a picture: plain capitals, as an old typed record, more or less worn, with stains where a word
// is to be unreadable. The same page always draws the same bytes. The PNG is stored uncompressed, since the foundations
// have no compressor of their own that answers at once, and a page is small.

import type { Page } from "../contract.ts";

// Five columns to a character, the lowest bit at the top, from the space to Z.
const FONT =
  `0000000000 00005f0000 0007000700 147f147f14 242a7f2a12 2313086462 3649562050 0008070300 001c224100 0041221c00
2a1c7f1c2a 08083e0808 0080703000 0808080808 0000606000 2010080402 3e5149453e 00427f4000 7249494946 2141494d33 1814127f10
2745454539 3c4a494931 4121110907 3649494936 464949291e 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906
3e415d594e 7c1211127c 7f49494936 3e41414122 7f4141413e 7f49494941 7f09090901 3e41415173 7f0808087f 00417f4100 2040413f01
7f08142241 7f40404040 7f021c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 03017f0103 3f4040403f
1f2040201f 3f4038403f 6314081463 0304780403 6159494d43`.split(/\s+/);

const DOT = 3;
const ACROSS = 6 * DOT;
const DOWN = 14 * DOT;
const MARGIN = 24;

/** The most characters a line of a page may have. */
export const LINE_MOST = 44;

const CRC = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function chunk(name: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length + 12);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = name.charCodeAt(i);
  out.set(data, 8);
  let crc = 0xffffffff;
  for (let i = 4; i < out.length - 4; i++) crc = (CRC[(crc ^ (out[i] as number)) & 255] as number) ^ (crc >>> 8);
  view.setUint32(out.length - 4, (crc ^ 0xffffffff) >>> 0);
  return out;
}

function stored(raw: Uint8Array): Uint8Array {
  const most = 65535;
  const blocks = Math.ceil(raw.length / most);
  const out = new Uint8Array(raw.length + blocks * 5 + 6);
  out.set([0x78, 0x01]);
  let to = 2;
  let a = 1;
  let b = 0;
  for (let at = 0; at < raw.length; at += most) {
    const part = raw.subarray(at, at + most);
    const { length } = part;
    out.set([at + most >= raw.length ? 1 : 0, length & 255, length >> 8, ~length & 255, (~length >> 8) & 255], to);
    out.set(part, to + 5);
    to += 5 + length;
  }
  for (const byte of raw) {
    a = (a + byte) % 65521;
    b = (b + a) % 65521;
  }
  new DataView(out.buffer).setUint32(to, ((b << 16) | a) >>> 0);
  return out;
}

/** A shade from 0 to 1 that changes smoothly from place to place, over so many dots. */
function mottle(x: number, y: number, over: number, seed: number): number {
  const at = (column: number, row: number): number => {
    let mixed = Math.imul(column + 101, 374761393) ^ Math.imul(row + 307, 668265263) ^ Math.imul(seed + 1, 1274126177);
    mixed = Math.imul(mixed ^ (mixed >>> 13), 1103515245);
    return ((mixed ^ (mixed >>> 16)) >>> 0) / 0xffffffff;
  };
  const [column, row] = [Math.floor(x / over), Math.floor(y / over)];
  const ease = (part: number): number => part * part * (3 - 2 * part);
  const [across, down] = [ease(x / over - column), ease(y / over - row)];
  const along = (r: number): number => at(column, r) * (1 - across) + at(column + 1, r) * across;
  return along(row) * (1 - down) + along(row + 1) * down;
}

/** How far the dark of a stain may spread beyond the letters it hides, short of any letter beside them. */
const SPREAD = 13;
/** How far its pale wash does, under whatever else is printed there. */
const WASH = 74;

/** Something spilt over a run of characters: a dark pool of uneven shade, fading at its ragged edge into a pale round wash
 *  with a rim, so that nobody takes it for words blacked out on purpose. What the pool covers is drawn anew from its place
 *  alone, so nothing of the letters is left. The wash is drawn before the print, which stays plain on it. */
function spill(
  { line, from, to }: Page["stains"][number],
  part: "wash" | "pool",
  put: (x: number, y: number, shade: number) => void,
): void {
  const [left, right] = [MARGIN + from * ACROSS - 2, MARGIN + to * ACROSS];
  const [top, bottom] = [MARGIN + line * DOWN + 4, MARGIN + line * DOWN + 32];
  const seed = line * 97 + from * 13 + to;
  const most = part === "wash" ? WASH : SPREAD;
  for (let y = top - most; y <= bottom + most; y++)
    for (let x = left - most; x <= right + most; x++) {
      const grain = 14 * mottle(x, y, 5, seed + 3);
      const beyond = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
      if (part === "pool") {
        const reach = SPREAD * Math.min(1, 1.5 * mottle(x, y, 17, seed) * (0.6 + 0.6 * mottle(x, y, 4, seed + 1)));
        if (beyond > reach) continue;
        // Darkest along a line that wanders through it, and paler towards its edge, over the letters as beyond them.
        const drift = 22 * (mottle(x, 0, 41, seed + 2) - 0.5);
        const off = Math.abs(y - (top + bottom) / 2 - drift) / ((bottom - top) / 2 + SPREAD);
        const ends = Math.max(0, 1 - Math.min(x - left + SPREAD, right + SPREAD - x) / 40);
        const pale = Math.min(1, off * off + ends * ends * 0.7);
        put(x, y, Math.round(34 + 95 * pale + 48 * mottle(x, y, 13, seed + 7) + grain));
        continue;
      }
      // Rounder than the run of letters: it is widest at the middle of it.
      const off = Math.abs(x - (left + right) / 2) / ((right - left) / 2 + most);
      const reach = most * Math.sqrt(Math.max(0, 1 - off * off)) * (0.55 + 0.45 * mottle(x, y, 38, seed + 4));
      const depth = reach - beyond + 5 * mottle(x, y, 6, seed + 5);
      if (depth > 0) put(x, y, Math.round((depth < 6 ? 158 : 188) + 18 * mottle(x, y, 27, seed + 6) + grain));
    }
}

export function drawPage(page: Page): Uint8Array {
  const width = MARGIN * 2 + LINE_MOST * ACROSS;
  const height = MARGIN * 2 + page.lines.length * DOWN;
  // One byte a pixel, each row led by its filter byte, which is none.
  const raw = new Uint8Array((width + 1) * height);
  let state = page.lines.join("\n").length * 7919 + 1;
  const chance = (): number => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    return (state >>> 8) % 1000;
  };
  const speck = page.wear * 12;
  const ink = 20 + page.wear * 35;
  for (let y = 0; y < height; y++)
    for (let x = 1; x <= width; x++)
      raw[y * (width + 1) + x] = chance() < speck ? 90 + (chance() % 90) : 245 - (page.wear > 0 ? chance() % 12 : 0);
  const put = (x: number, y: number, shade: number): void => {
    if (x >= 0 && x < width && y >= 0 && y < height) raw[y * (width + 1) + x + 1] = shade;
  };
  for (const stain of page.stains) spill(stain, "wash", put);
  page.lines.forEach((line, row) => {
    const top = MARGIN + row * DOWN + 6;
    [...line.toUpperCase()].forEach((letter, column) => {
      const glyph = FONT[letter.charCodeAt(0) - 32] ?? (FONT[31] as string);
      const left = MARGIN + column * ACROSS;
      for (let c = 0; c < 5; c++) {
        const bits = Number.parseInt(glyph.slice(c * 2, c * 2 + 2), 16);
        for (let r = 0; r < 8; r++) {
          if ((bits & (1 << r)) === 0) continue;
          for (let dx = 0; dx < DOT; dx++)
            for (let dy = 0; dy < DOT; dy++)
              if (chance() >= page.wear * 70) put(left + c * DOT + dx, top + r * DOT + dy, ink + (chance() % 20));
        }
      }
    });
  });
  for (const stain of page.stains) spill(stain, "pool", put);
  const head = new Uint8Array(13);
  const view = new DataView(head.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  head.set([8, 0, 0, 0, 0], 8);
  const parts = [
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    chunk("IHDR", head),
    chunk("IDAT", stored(raw)),
    chunk("IEND", new Uint8Array(0)),
  ];
  const png = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    png.set(part, at);
    at += part.length;
  }
  return png;
}
