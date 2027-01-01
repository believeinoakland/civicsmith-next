// The one day that a document may be told by, where a reader found a day in its text that time may not hold.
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
type Day = { readonly kind: DatedFactKind; readonly day: string };
/** A day of November 2026. */
const on = (kind: DatedFactKind, day: string): Day => ({ kind, day: `2026-11-${day}` });
const ROWS: readonly (readonly [held: readonly Day[], found: Day | null, told: Day | null])[] = [
  [[], on("meeting", "04"), on("meeting", "04")],
  // One day by both: the kind is the first in the order of the list.
  [[on("published", "04")], on("issued", "04"), on("issued", "04")],
  [[on("issued", "04")], on("issued", "05"), null],
  [[on("issued", "04")], on("meeting", "05"), on("issued", "04")],
  [[on("meeting", "04")], on("issued", "05"), on("issued", "05")],
  // Two days are held: what is found settles nothing.
  [[on("issued", "04"), on("issued", "05")], on("issued", "04"), null],
  // Those that the passage doesn't surely give are passed over, as if they weren't there.
  [[on("issued", "09")], on("issued", "04"), on("issued", "04")],
  [[on("issued", "10")], on("issued", "04"), on("issued", "04")],
  // A day of a kind that no document is told by is passed over too.
  [[on("issued", "04")], on("effective", "05"), on("issued", "04")],
  [[], on("effective", "05"), null],
  [[], null, null],
];

export const Cases = casesObject({
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a day found in a document's text counts as one more date that the text gives, by the rule of those held": async (
    s,
  ) => {
    const w = await world(s, {
      before: (time) => void value(registerDayReader(time, async (_ctx, _passage, date) => readAs(date.value))),
    });
    const given = (documents: readonly string[], found: readonly (Day | null)[], who: "ann" | "bo" = "ann") =>
      daysStated(w.time, w.ctx[who], documents as readonly DocumentDated["document"][], found);
    const documents: string[] = [];
    for (const [held] of ROWS) {
      const doc = document(w);
      for (const [n, { kind, day }] of held.entries()) await datedFact(w, doc, day, kind, null, n + 1);
      documents.push(doc);
    }
    assert.deepEqual(
      given(
        documents,
        ROWS.map(([, found]) => found),
      ),
      ROWS.map(([, , told]) => told),
    );

    // A date that a later reading no longer gives doesn't stand against the day that this reading found.
    const [reread, hidden] = [document(w), document(w, true)];
    const { id } = await datedFact(w, reread, "2026-11-04", "issued", null);
    await wrote(w, markDatedFactsStale, { document: reread, facts: [id] });
    const found = [on("issued", "05"), on("issued", "20")];
    assert.deepEqual(given([reread, hidden], found), found);
    // Bo doesn't see the second, whatever is given of it.
    assert.deepEqual(given([reread, hidden], found, "bo"), [on("issued", "05"), null]);
  },
});
