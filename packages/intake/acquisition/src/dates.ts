// The dates a document states of itself, drawn from a part a finding cites or a member asked for. A date's kind is told
// by what the reader of the document's kind found, never guessed from where the date stands: one it gives no kind is not
// drawn.
import type { View } from "@civicsmith/found-jurisdictions";
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import { matchersOf } from "@civicsmith/found-recognisers";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { DatedFactKind } from "@civicsmith/substrate-time";
import { placeFrom } from "./places.ts";
import { ownUnits } from "./recognise.ts";
import type { ReadingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";
import { NAMED } from "./tables.ts";
import { json } from "./values.ts";

export interface DateFound {
  readonly place: Extent;
  readonly kind: DatedFactKind;
  readonly date: string;
}

/** The words of a fact's name that say what a date under it is of. */
const KINDS: Readonly<Record<string, DatedFactKind>> = {
  meeting: "meeting",
  adopted: "adopted",
  adoption: "adopted",
  effective: "effective",
  signed: "signed",
  entered: "entered",
  issued: "issued",
  issue: "issued",
  published: "published",
  publication: "published",
  received: "received",
  hearing: "hearing",
  filed: "entered",
  revised: "edited",
  edited: "edited",
};

/** What a plain `date` is of in the documents of a kind, since the reader of a meeting's papers reads the meeting's day
 *  and a report's its own. */
const PLAIN: Readonly<Record<string, DatedFactKind>> = {
  meeting_calendar: "meeting",
  meeting_agenda: "meeting",
  meeting_minutes: "meeting",
  staff_report: "issued",
};

const kindUnder = (path: readonly string[], type: string | null): DatedFactKind | null => {
  for (const name of [...path].reverse())
    for (const word of name.toLowerCase().split(/[^a-z]+/)) {
      const kind = KINDS[word];
      if (kind !== undefined) return kind;
    }
  return path.at(-1) === "date" && type !== null ? (PLAIN[type] ?? null) : null;
};

/** Every whole day a reader's facts hold, with what each is of. */
function* datesIn(
  value: JsonValue,
  type: string | null,
  path: readonly string[] = [],
): Generator<{ readonly date: string; readonly kind: DatedFactKind }> {
  if (typeof value === "string") {
    const kind = /^\d{4}-\d\d-\d\d$/.test(value) ? kindUnder(path, type) : null;
    if (kind !== null) yield { date: value, kind };
  } else if (Array.isArray(value)) for (const one of value) yield* datesIn(one, type, path);
  else if (value !== null && typeof value === "object")
    for (const [name, one] of Object.entries(value)) yield* datesIn(one as JsonValue, type, [...path, name]);
}

/** The dates of a part: each whose kind the document's reader told, at the passage of the part that states it. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export function datesOf(state: AcquisitionState, view: View, reading: ReadingRow, part: Extent): readonly DateFound[] {
  const type = reading.content?.type ?? null;
  const wanted = new Map<string, Set<DatedFactKind>>();
  const want = (facts: JsonValue): void => {
    for (const { date, kind } of datesIn(facts, type)) wanted.set(date, (wanted.get(date) ?? new Set()).add(kind));
  };
  want((reading.content?.facts ?? {}) as JsonValue);
  for (const { facts } of state.rows(sql`SELECT facts FROM ${NAMED} WHERE source = ${reading.reading}`))
    want(json(facts));
  const matchers = wanted.size === 0 ? null : matchersOf(view);
  if (matchers === null || !matchers.ok) return [];
  const found: DateFound[] = [];
  const held = new Set<string>();
  for (const unit of ownUnits(state, reading.reading)) {
    const place = placeFrom(unit.place);
    if (!extentCovers(part, place) && !extentCovers(place, part)) continue;
    for (const { date } of matchers.matchers.dates(String(unit.text)))
      for (const kind of date === null ? [] : (wanted.get(date) ?? [])) {
        // The first passage that states it stands for a date a document repeats on every page.
        const key = `${kind}:${date}`;
        if (held.has(key) || date === null) continue;
        held.add(key);
        found.push({ place, kind, date });
      }
  }
  return found;
}
