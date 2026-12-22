// How far each level of one list of an OpenDocument text has counted, as LibreOffice 24.2 counts it. To the program a
// list is a tree: a paragraph of a level is under the last one of the level above, whatever items the file puts them
// in; one with no number is in the tree all the same, and what comes under it counts on from what stood under the one
// before; and a level that has none yet is given one that no paragraph shows, which counts.

/** The most levels a list has. */
export const LEVELS = 10;

/** Where a style's levels begin. */
export type Starts = { get(level: number): { readonly start: number } | undefined };

const startOf = (style: Starts | undefined, level: number): number => style?.get(level)?.start ?? 1;

/** The last paragraph of a level, under the last of the level above. */
type Last = {
  count: number;
  readonly numbered: boolean;
  /** The style its number is in; for one that no paragraph shows, that of the one it is under. */
  readonly style: Starts | undefined;
  /** What the first under it counts on from; null where that begins anew. */
  readonly on: number | null;
  /** Whether it has no number, is the first of its level, and has none under it with one. Once one is, it counts. */
  bare: boolean;
};

export class Tally {
  /** The style the list is in, null until its first paragraph tells it. */
  private style: Starts | undefined | null;
  private readonly levels: Last[] = [];

  constructor(style: Starts | undefined | null) {
    this.style = style;
  }

  /** One whose levels have all counted, and none can be told how far: what is counted on from one cannot either. */
  static untold(): Tally {
    const tally = new Tally(null);
    for (let n = 0; n < LEVELS; n++)
      tally.levels.push({ count: Number.NaN, numbered: true, style: undefined, on: null, bare: false });
    return tally;
  }

  /** The count of a level above the one last counted, or of that one, null for one that has none. */
  at(level: number): number | null {
    return this.levels[level - 1]?.count ?? null;
  }

  /** Counts a paragraph of a level, in a style. `start` is the number it begins at, null where it counts on; `anew`
   * says that it begins its level again; `numbered` is false for one of the list that shows no number. */
  add(level: number, style: Starts | undefined, start: number | null, anew: boolean, numbered = true): void {
    this.style ??= style;
    const { levels } = this;
    for (let n = levels.length + 1; n < level; n++) {
      const above = levels[n - 2];
      const its = above === undefined ? this.style : above.style;
      const count = above?.on ?? startOf(its, n);
      levels.push({ count, numbered: true, style: its, on: null, bare: false });
    }
    const [last, above] = [levels[level - 1], levels[level - 2]];
    const under = levels[level]?.count ?? (last?.numbered === false ? last.on : null);
    const begins = start ?? (anew ? startOf(style, level) : null);
    let count: number;
    let bare = false;
    if (last !== undefined) count = numbered ? (begins ?? last.count + 1) : last.count;
    else if (begins === null && above !== undefined && above.on !== null) count = above.on + (numbered ? 1 : 0);
    else {
      count = (begins ?? startOf(style, level)) - (numbered ? 0 : 1);
      bare = !numbered;
    }
    levels.length = level - 1;
    if (numbered)
      for (const one of levels) {
        if (one.bare) one.count++;
        one.bare = false;
      }
    // One after a bare one is not the first of its level, and counts on from it.
    levels.push({
      count,
      numbered,
      style,
      on: numbered ? null : under,
      bare: bare || (!numbered && last?.bare === true),
    });
  }
}
