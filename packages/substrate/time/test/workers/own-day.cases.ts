// The one day that a document may be told by, and the kind of date that gives it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type DatedFactKind,
  type DocumentDated,
  daysStated,
  markDatedFactsStale,
  registerDayReader,
} from "../../contract.ts";
import { datedFact, document, value, world, wrote } from "./support.ts";

/** What the passages say of a date: the 9th isn't there, of the 10th it can't be told, and every other one is. */
const readAs = (day: string): boolean | null => (day === "2026-11-09" ? false : day === "2026-11-10" ? null : true);
type Row = readonly [dates: readonly (readonly [unknown, DatedFactKind])[], told: readonly [string, string] | null];
const MONTH = { value: "2026-11", precision: "edtf", zone: "America/Los_Angeles" };
const ROWS: readonly Row[] = [
  [[], null],
  [[["2026-11-04", "issued"]], ["issued", "2026-11-04"]],
  // Of two kinds on one day the first in the order of the list, whichever was drawn first.
  [
    [
      ["2026-11-04", "signed"],
      ["2026-11-04", "adopted"],
      ["2026-07-01", "effective"],
    ],
    ["adopted", "2026-11-04"],
  ],
  [
    [
      ["2026-11-04", "adopted"],
      ["2026-11-05", "published"],
    ],
    null,
  ],
  [[["2026-11-04", "meeting"]], ["meeting", "2026-11-04"]],
  [
    [
      ["2026-11-04", "meeting"],
      ["2026-11-06", "issued"],
    ],
    ["issued", "2026-11-06"],
  ],
  // It states a date of its own, which isn't known to the day: the meeting's doesn't stand in.
  [
    [
      ["2026-11-04", "meeting"],
      [MONTH, "issued"],
    ],
    null,
  ],
  [
    [
      ["2026-11-04", "meeting"],
      ["2026-11-05", "meeting"],
    ],
    null,
  ],
  // Those that the passage doesn't surely give are passed over, as if they weren't there.
  [
    [
      ["2026-11-09", "issued"],
      ["2026-11-10", "published"],
      ["2026-11-04", "meeting"],
    ],
    ["meeting", "2026-11-04"],
  ],
  [
    [
      ["2026-11-04", "hearing"],
      ["2026-11-04", "edited"],
      ["2026-11-04", "received"],
    ],
    null,
  ],
];

export const Cases = casesObject({
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a document is told by the one day that it surely gives of itself, and by a meeting's only as a meeting's": async (
    s,
  ) => {
    const w = await world(s, {
      before: (time) => void value(registerDayReader(time, async (_ctx, _passage, date) => readAs(date.value))),
    });
    const given = (documents: readonly string[], who: "ann" | "bo" = "ann") =>
      daysStated(w.time, w.ctx[who], documents as readonly DocumentDated["document"][]);
    const documents: string[] = [];
    for (const [dates] of ROWS) {
      const doc = document(w);
      for (const [n, [date, kind]] of dates.entries()) await datedFact(w, doc, date, kind, null, n + 1);
      documents.push(doc);
    }
    assert.deepEqual(
      given(documents),
      ROWS.map(([, told]) => (told === null ? null : { kind: told[0], day: told[1] })),
    );

    const [reread, hidden] = [document(w), document(w, true)];
    const { id } = await datedFact(w, reread, "2026-11-04", "issued", null);
    await datedFact(w, hidden, "2026-11-20", "issued", null);
    const own = { kind: "issued", day: "2026-11-20" };
    assert.deepEqual(given([reread, hidden])[1], own);
    await wrote(w, markDatedFactsStale, { document: reread, facts: [id] });
    // Bo doesn't see the second.
    assert.deepEqual(given([reread, hidden], "bo"), [null, null]);
  },
});
