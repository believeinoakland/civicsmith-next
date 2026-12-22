// Pages read, as units of the document's text.

import { textRuns, type Unit } from "@civicsmith/found-formats";
import { glyphs } from "@civicsmith/found-recognisers";
import type { LadderPage } from "../../contract.ts";

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export function pageUnits(pages: readonly LadderPage[]): readonly Unit[] {
  const units: Unit[] = [];
  for (const { page, text } of pages) {
    if (glyphs(text) === 0) continue;
    const runs = textRuns(text);
    for (const [run, { text: part, lead, words }] of runs.entries()) {
      // A run of white space alone is no unit; the runs after it keep their numbers.
      if (glyphs(part) === 0) continue;
      units.push({
        seq: page,
        kind: "body",
        place: { kind: "pdf-page", ref: `page ${page + 1}`, page, ...(runs.length > 1 ? { run } : {}) },
        text: part,
        lead,
        words,
        hidden: false,
        level: null,
        cell: null,
        anchor: null,
        lineRows: null,
      });
    }
  }
  return units;
}
