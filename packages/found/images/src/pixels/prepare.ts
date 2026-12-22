// The preparation of a photographed page for text recognition. A photograph is read badly because the light is uneven
// and the paper grey, the page tilted, and the letters small; each step answers one, in integer-exact or fixed-order
// float arithmetic, so a call is a pure function of its samples. Pictures are never reduced here.

import type { Prepared } from "../../contract.ts";

/** The tilt searched, in degrees either way. */
const PREPARE_TILT_MAX = 10;

// The text line height a small-print picture is enlarged to: 20, not 40, because enlarging a blurred page further
// only enlarges its blur.
const PREPARE_LINE_PX = 20;

const PREPARE_SCALE_MAX = 4;

/** A tilt under this many degrees is left as it is. */
const PREPARE_TILT_FLOOR = 0.1;

// A [1 2 1] x [1 2 1] blur, edges clamped: takes the grain out of a noisy photograph before paper and ink are told
// apart.
function smooth(g: Uint8Array, w: number, h: number): Uint8Array {
  const t = new Uint16Array(w * h),
    out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const l = g[y * w + Math.max(0, x - 1)],
        c = g[y * w + x],
        r = g[y * w + Math.min(w - 1, x + 1)];
      t[y * w + x] = l! + 2 * c! + r!;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      out[y * w + x] =
        (t[Math.max(0, y - 1) * w + x]! + 2 * t[y * w + x]! + t[Math.min(h - 1, y + 1) * w + x]! + 8) >> 4;
    }
  return out;
}

// A pixel under INK_RATIO / 255 of the paper beneath it is ink; fewer than INK_MIN such pixels is no ink. A faint print
// (a thermal receipt) has none under INK_RATIO, so a page with no text lines is levelled again at INK_RATIO_FAINT, and
// kept only if lines are found then; the faint ink must be at least INK_FAINT_SHARE of the pixels, or a blank
// photograph's grain would be taken for ink.
const INK_RATIO = 200;
const INK_RATIO_FAINT = 228;
const INK_MIN = 32;
const INK_FAINT_SHARE = 0.001;

// Levels the light and stretches the contrast in place: the paper's brightness per cell (the mean of the brighter
// half of its pixels, so ink does not darken it), smoothed, divides each pixel; the paper then reads 255 and the
// ink's level (the darkest twentieth of the ink pixels) 0.
function levelLight(g: Uint8Array, w: number, h: number, faint = false): Uint8Array {
  const cell = Math.max(12, Math.min(64, Math.round(Math.max(w, h) / 60)));
  const cw = Math.ceil(w / cell),
    ch = Math.ceil(h / cell);
  let bg = new Float32Array(cw * ch);
  const hist = new Uint32Array(256);
  for (let cy = 0; cy < ch; cy++)
    for (let cx = 0; cx < cw; cx++) {
      hist.fill(0);
      const x1 = Math.min(w, (cx + 1) * cell),
        y1 = Math.min(h, (cy + 1) * cell);
      let n = 0;
      for (let y = cy * cell; y < y1; y++)
        for (let x = cx * cell; x < x1; x++) {
          hist[g[y * w + x]!]!++;
          n++;
        }

      let need = n >> 1,
        sum = 0,
        cnt = 0;
      for (let v = 255; v >= 0 && cnt < n - need; v--) {
        const take = Math.min(hist[v]!, n - need - cnt);
        sum += take * v;
        cnt += take;
      }
      bg[cy * cw + cx] = Math.max(1, sum / Math.max(1, cnt));
    }

  for (let pass = 0; pass < 2; pass++) {
    const nx = new Float32Array(bg.length);
    for (let cy = 0; cy < ch; cy++)
      for (let cx = 0; cx < cw; cx++) {
        let s = 0,
          c = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const y = cy + dy,
              x = cx + dx;
            if (y >= 0 && y < ch && x >= 0 && x < cw) {
              s += bg[y * cw + x]!;
              c++;
            }
          }
        nx[cy * cw + cx] = s / c;
      }
    bg = nx;
  }

  const half = cell / 2;
  const at = (x: number, y: number): number => {
    const fx = Math.min(cw - 1, Math.max(0, (x - half) / cell)),
      fy = Math.min(ch - 1, Math.max(0, (y - half) / cell));
    const x0 = Math.floor(fx),
      y0 = Math.floor(fy),
      x1 = Math.min(cw - 1, x0 + 1),
      y1 = Math.min(ch - 1, y0 + 1);
    const tx = fx - x0,
      ty = fy - y0;
    return (
      (bg[y0 * cw + x0]! * (1 - tx) + bg[y0 * cw + x1]! * tx) * (1 - ty) +
      (bg[y1 * cw + x0]! * (1 - tx) + bg[y1 * cw + x1]! * tx) * ty
    );
  };
  const ratio = new Uint8Array(w * h),
    rh = new Uint32Array(256);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const r = Math.min(255, Math.round((255 * g[y * w + x]!) / at(x + 0.5, y + 0.5)));
      ratio[y * w + x] = r;
      rh[r]!++;
    }

  const inkRatio = faint ? INK_RATIO_FAINT : INK_RATIO;
  let inkN = 0;
  for (let v = 0; v < inkRatio; v++) inkN += rh[v]!;
  let lo = 0;
  if (inkN >= (faint ? Math.max(INK_MIN, w * h * INK_FAINT_SHARE) : INK_MIN)) {
    const target = Math.max(1, Math.round(inkN * 0.05));
    let acc = 0;
    while (lo < inkRatio - 1 && (acc += rh[lo]!) < target) lo++;
  }
  const hi = 235;
  const span = Math.max(32, hi - lo);
  for (let i = 0; i < g.length; i++) g[i] = Math.max(0, Math.min(255, Math.round(((ratio[i]! - lo) * 255) / span)));
  return g;
}

// The tilt in degrees of the text lines (positive: they run clockwise down the page), where the ink's row profile is
// sharpest; 0 with no ink to tell by.
function skewOf(g: Uint8Array, w: number, h: number): number {
  const xs: number[] = [];
  const ys: number[] = [];
  const step = Math.max(1, Math.ceil(Math.sqrt((w * h) / 400000)));
  for (let y = 0; y < h; y += 1)
    for (let x = y % step; x < w; x += step)
      if (g[y * w + x]! < 96) {
        xs.push(x);
        ys.push(y);
      }
  if (xs.length < 200) return 0;
  const cx = w / 2,
    cy = h / 2,
    n = xs.length;
  const bins = new Uint32Array(w + h + 8);
  const score = (deg: number): number => {
    const t = (deg * Math.PI) / 180,
      s = Math.sin(t),
      c = Math.cos(t);
    bins.fill(0);
    const off = (w + h) >> 1;
    for (let i = 0; i < n; i++) bins[Math.round((ys[i]! - cy) * c - (xs[i]! - cx) * s + off!)]!++;
    let sq = 0;
    for (let i = 0; i < bins.length; i++) sq += bins[i]! * bins[i]!;
    return sq;
  };
  let best = 0,
    bs = -1;
  for (let a = -PREPARE_TILT_MAX; a <= PREPARE_TILT_MAX + 1e-9; a += 0.25) {
    const v = score(a);
    if (v > bs) {
      bs = v;
      best = a;
    }
  }
  const centre = best;
  for (let a = centre - 0.25; a <= centre + 0.25 + 1e-9; a += 0.05) {
    const v = score(a);
    if (v > bs) {
      bs = v;
      best = a;
    }
  }
  return Math.round(best * 100) / 100;
}

// The text lines (runs of rows holding ink): how many, and the median height of one.
function textLines(g: Uint8Array, w: number, h: number): { lines: number; median: number } {
  const rows = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    let c = 0;
    for (let x = 0; x < w; x++) if (g[y * w + x]! < 96) c++;
    rows[y] = c;
  }
  const floor = Math.max(2, Math.round(w * 0.004));
  const runs: number[] = [];
  let start = -1,
    gap = 0;
  for (let y = 0; y <= h; y++) {
    const ink = y < h && rows[y]! >= floor;
    if (ink) {
      if (start < 0) start = y;
      gap = 0;
    } else if (start >= 0) {
      gap++;
      if (gap > 1 || y === h) {
        runs.push(y - gap - start + 1);
        start = -1;
        gap = 0;
      }
    }
  }
  const real = runs.filter((r) => r >= 4).sort((a, b) => a - b);
  return { lines: real.length, median: real.length ? real[real.length >> 1]! : 0 };
}

// One bicubic (Catmull-Rom) resampling: turned by `deg` and scaled by `s`, paper-white where the source has no pixel,
// on a canvas grown to hold the turned picture whole.
function resample(
  g: Uint8Array,
  w: number,
  h: number,
  deg: number,
  s: number,
): { samples: Uint8Array; width: number; height: number } {
  const t = (deg * Math.PI) / 180,
    cs = Math.cos(t),
    sn = Math.sin(t);
  const bw = Math.abs(w * cs) + Math.abs(h * sn),
    bh = Math.abs(w * sn) + Math.abs(h * cs);
  const W = Math.max(1, Math.round(bw * s)),
    H = Math.max(1, Math.round(bh * s));
  const out = new Uint8Array(W * H);
  const cxs = w / 2,
    cys = h / 2,
    cxo = W / 2,
    cyo = H / 2;
  const wt = (d: number): number => {
    const a = Math.abs(d);
    return a < 1 ? 1.5 * a * a * a - 2.5 * a * a + 1 : a < 2 ? -0.5 * a * a * a + 2.5 * a * a - 4 * a + 2 : 0;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - cxo) / s,
        dy = (y + 0.5 - cyo) / s;
      const sx = dx * cs - dy * sn + cxs - 0.5,
        sy = dx * sn + dy * cs + cys - 0.5;
      if (sx < -1 || sy < -1 || sx > w || sy > h) {
        out[y * W + x] = 255;
        continue;
      }
      const x0 = Math.floor(sx),
        y0 = Math.floor(sy);
      let acc = 0,
        wsum = 0;
      for (let j = -1; j <= 2; j++) {
        const yy = Math.min(h - 1, Math.max(0, y0 + j)),
          wy = wt(sy - (y0 + j));
        for (let i = -1; i <= 2; i++) {
          const xx = Math.min(w - 1, Math.max(0, x0 + i)),
            wx = wt(sx - (x0 + i));
          acc += g[yy * w + xx]! * wx * wy;
          wsum += wx * wy;
        }
      }
      out[y * W + x] = Math.max(0, Math.min(255, Math.round(acc / wsum)));
    }
  return { samples: out, width: W, height: H };
}

/** A grey picture made ready for text recognition: light levelled, lines turned level, small print enlarged, in one
 *  resampling. A picture with no text lines is handed on as it is, since stretching its noise would make marks to
 *  read. */
export function preparePicture(
  pic: { readonly samples: Uint8Array; readonly width: number; readonly height: number },
  maxEdge: number,
): { samples: Uint8Array; width: number; height: number; comps: 1; prepared: Prepared } {
  const { samples, width: w, height: h } = pic;
  const smoothed = smooth(samples, w, h);
  const level = (faint: boolean) => {
    const g = levelLight(smoothed.slice(), w, h, faint);
    const deskew = skewOf(g, w, h);
    const turn = Math.abs(deskew) < PREPARE_TILT_FLOOR ? 0 : deskew;

    const cur = turn ? resample(g, w, h, turn, 1) : { samples: g, width: w, height: h };
    return { g, turn, cur, ...textLines(cur.samples, cur.width, cur.height) };
  };
  const noText = (m: ReturnType<typeof level>): boolean => m.lines < 2 || m.median > m.cur.height / 4;
  let m = level(false);
  if (noText(m)) {
    const f = level(true);
    if (!noText(f)) m = f;
  }
  if (noText(m))
    return { samples, width: w, height: h, comps: 1, prepared: { textFound: false, tiltDeg: 0, scale: 1, linePx: 0 } };
  const { g, turn, median } = m;
  let cur = m.cur;
  let scale = median < PREPARE_LINE_PX ? Math.min(PREPARE_SCALE_MAX, PREPARE_LINE_PX / median) : 1;
  scale = Math.min(scale, maxEdge / Math.max(cur.width, cur.height));
  scale = scale < 1.05 ? 1 : Math.round(scale * 100) / 100;
  if (scale !== 1) cur = resample(g, w, h, turn, scale);
  return {
    samples: cur.samples,
    width: cur.width,
    height: cur.height,
    comps: 1,
    prepared: { textFound: true, tiltDeg: turn ? -turn : 0, scale, linePx: Math.round(median * scale) },
  };
}
