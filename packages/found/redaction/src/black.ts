// Whether a part of a picture read back is black.

/** The most a point may differ from black for the rounding of a JPEG's decode. */
const ROUNDED = 8;
/** The most a point at the part's edge may: a JPEG keeps its colours at half its points, so that a reader spreads the
 *  colour beside the part a point into it, and nothing of the part's own. Ink or paper left there is far lighter. */
const SPREAD = 112;

/** Whether every point of `[x0, x1)` by `[y0, y1)` is black in a picture `w` points wide of `comps` samples a point;
 *  exactly, or, where its coding is `lossy`, as near as that coding comes. */
export function isBlack(
  samples: Uint8Array,
  w: number,
  comps: number,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  lossy: boolean,
): boolean {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const edge = x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1;
      const most = !lossy ? 0 : edge ? SPREAD : ROUNDED;
      for (let c = 0; c < comps; c++) if (samples[(y * w + x) * comps + c]! > most) return false;
    }
  return true;
}
