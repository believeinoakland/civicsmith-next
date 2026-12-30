// What a walk through a page's content holds of parsed values: the page's own resources, and those of every form that it
// stands in, each until it leaves the form. One object's weight has a ceiling, and all of these together have the same.

import type { PdfDictMap, PdfStream } from "../contract.ts";
import { WEIGHT_MOST } from "./bounds.ts";
import type { PdfDoc } from "./document.ts";
import { weightOf } from "./object-table.ts";
import { mapOf, type Obj } from "./values.ts";

/** The lists of a page's or a form's resources that a walk keeps beside them. */
type Kind = "Font" | "XObject" | "ExtGState";

/** What a form brought into scope: its own resources, null where it has none, and all that is to be let go with it. */
export interface Entered {
  readonly resources: PdfDictMap | null;
  readonly held: readonly PdfDictMap[];
}

export class Scope {
  private left = WEIGHT_MOST;
  private readonly held = new Map<PdfDictMap, { readonly weight: number; times: number }>();
  // Beside each value for as long as it lives, so that a heavy one painted again and again is weighed once.
  private readonly weights = new WeakMap<PdfDictMap, number>();

  private readonly doc: PdfDoc;
  private readonly kinds: readonly Kind[];
  /** The scope of the page `page`, whose resources are `resources`. */
  constructor(doc: PdfDoc, page: PdfDictMap, resources: PdfDictMap | null, kinds: readonly Kind[]) {
    this.doc = doc;
    this.kinds = kinds;
    this.hold(null, page, []);
    this.holdResources(page.Resources, resources, []);
  }

  /** Enters a form, or answers null where what it would hold is too much with all that is held; none of it then is. */
  enter({ dict }: PdfStream): Entered | null {
    const held: PdfDictMap[] = [];
    // One after another, so that no more than one is parsed past the ceiling.
    if (this.hold(null, dict, held)) {
      const resources = this.doc.dictOf(dict.Resources);
      if (this.holdResources(dict.Resources, resources, held)) return { resources, held };
    }
    this.leave(held);
    return null;
  }

  leave(held: readonly PdfDictMap[]): void {
    for (const map of held) {
      const one = this.held.get(map)!;
      if (--one.times > 0) continue;
      this.held.delete(map);
      this.left += one.weight;
    }
  }

  private holdResources(from: Obj | undefined, resources: PdfDictMap | null, held: PdfDictMap[]): boolean {
    if (!this.hold(from, resources, held)) return false;
    return this.kinds.every((kind) => {
      const list = resources?.[kind];
      return this.hold(list, this.doc.dictOf(list), held);
    });
  }

  // Holds the dictionary that `from` leads to; one that is written in `from` itself is weighed with what holds that.
  private hold(from: Obj | undefined, map: PdfDictMap | null, held: PdfDictMap[]): boolean {
    if (map === null || mapOf(from) === map) return this.left >= 0;
    const had = this.held.get(map);
    if (had) had.times++;
    else {
      let weight = this.weights.get(map);
      if (weight === undefined) this.weights.set(map, (weight = weightOf({ t: "dict", map })));
      this.held.set(map, { weight, times: 1 });
      this.left -= weight;
    }
    held.push(map);
    return this.left >= 0;
  }
}
