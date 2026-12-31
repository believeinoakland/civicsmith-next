// A record that a search found, said by what a member needs of it: what it is of, who and when, and never how the program
// keeps it.

import { type Ask, called, day, each, look, moment, type Reading, said, type View } from "@civicsmith/ui-shell";
import type { Found, FoundNamed, Searched } from "./find-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { laneNamed, valueShown } from "./parts.ts";

export type FoundRecord = Extract<Searched, { readonly of: "records" }>["hits"][number]["found"];
/** What the ids that found records name are called. */
export type Called = ReadonlyMap<string, string>;

/** What a record shows of how it was entered, worked out or is kept: its own page says it. A grade and what it cites
 *  stand beside it here. */
const KEPT_APART: ReadonlySet<string> = new Set([
  ...["precision", "zone", "recorded", "by", "made", "made_by", "asked_by", "held_by", "stated_by", "accepted"],
  ...["engine", "method", "method_note", "counts", "machine_written", "members_only", "unpublished_at_source"],
  ...["terms_held", "versions", "declared", "adopted", "unchecked", "unchecked_why", "stood", "inferred", "role"],
  ...["grade", "parties", "capture", "connection", "legs", "surfaced", "claim", "balance_class", "debt_part"],
  ...["payer_identifier", "payee_identifier"],
]);
/** A figure stands as its source prints it, and then not as it was read too. */
const AS_READ: ReadonlySet<string> = new Set(["amount", "amount_low", "amount_high", "currency"]);

const ENTITY = /^ENT-\S+$/;
const ID = /^[A-Z]{3,}-\S+$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const INSTANT = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
/** The most names of whom it concerns that are said beside the rest. */
const NAMES = 4;
/** The most ids whose names are asked for at once. */
const ASKED = 500;

const idsIn = ({ shown, concerns }: FoundRecord): readonly string[] => [
  ...shown.flatMap(({ value }) => (typeof value === "string" && ENTITY.test(value) ? [value] : [])),
  ...concerns.map(String).filter((id) => ENTITY.test(id)),
];
/** The entities that the records of an answer name by their ids. */
const namedIn = (lanes: readonly Answer<"search">["lanes"][number][]): readonly string[] => [
  ...new Set(
    lanes.flatMap((lane) =>
      lane.searched && lane.of === "records" ? lane.hits.flatMap(({ found }) => idsIn(found)) : [],
    ),
  ),
];
export const calledIn = (each: readonly Reading<Answer<"labelsOf">>[]): Called =>
  new Map(
    each.flatMap((one) =>
      one.is === "read" ? one.value.flatMap(({ id, label }) => (label === null ? [] : [[id, label] as const])) : [],
    ),
  );

/** A search, with what those are called whom the records it finds name. */
export const withNames = (search: Ask<Found>): Ask<FoundNamed> =>
  each(search, ({ lanes }) => {
    const ids = namedIn(lanes);
    return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: ids.slice(0, ASKED) })];
  });

/** What a member needs of a record, each by itself, in the order its owner has them; then whom it concerns. */
export function recordSaid(lane: string, found: FoundRecord, names: Called): readonly View[] {
  const isPrinted = found.shown.some(({ part, value }) => part === "as_printed" && value !== null);
  const words = new Set<string>();
  const shown = found.shown.flatMap(({ part, value }): readonly View[] => {
    if (value === null || typeof value === "boolean" || KEPT_APART.has(part)) return [];
    if (isPrinted && AS_READ.has(part)) return [];
    const text = String(value);
    const name = ID.test(text) ? (names.get(text) ?? null) : text;
    // An id that nothing is called by says nothing to a member.
    if (name === null || words.has(name)) return [];
    words.add(name);
    if (DAY.test(text)) return [day(text)];
    if (INSTANT.test(text)) return [moment(text)];
    return [name === text ? valueShown(lane, value) : called(name)];
  });
  const concerned = found.concerns
    .flatMap((id) => names.get(String(id)) ?? [])
    .filter((name) => !words.has(name))
    .slice(0, NAMES);
  const all = [...shown, ...[...new Set(concerned)].map((name) => called(name))];
  return all.length === 0 ? [said(laneNamed(lane))] : all;
}

/** The kind by which a screen opens a record, by the kind of its id; none is opened that has no screen of its own. */
const OPENS: Readonly<Record<string, string>> = {
  EVT: "event",
  DUT: "obligation",
  STD: "norm",
  CALC: "calculation",
  MNY: "money",
  INQ: "question",
};
export const openedAs = (id: string): string | null => OPENS[id.split("-")[0] ?? ""] ?? null;
