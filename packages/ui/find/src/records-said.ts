// A record that a search found, said by what a member needs of it: what it is of, who and when, and never how the program
// keeps it.

import {
  type Ask,
  called,
  day,
  each,
  look,
  moment,
  origin,
  type Reading,
  said,
  strong,
  taken,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import type { Found, FoundNamed, Searched } from "./find-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, laneNamed, valueShown } from "./parts.ts";
import { type ApartRead, apartAsks, besideIn } from "./told-apart.ts";

export type FoundRecord = Extract<Searched, { readonly of: "records" }>["hits"][number]["found"];
/** What the ids that found records name are called. */
export type Called = ReadonlyMap<string, string>;

/** What a record shows of how it was entered, worked out or is kept: its own page says it. A grade and what it cites
 *  stand beside it here, and so does what `recordMarks` says of it. */
const KEPT_APART: ReadonlySet<string> = new Set([
  ...["precision", "zone", "recorded", "by", "made", "made_by", "asked_by", "held_by", "stated_by", "accepted"],
  ...["engine", "method", "method_note", "counts", "machine_written", "members_only", "unpublished_at_source"],
  ...["terms_held", "versions", "declared", "adopted", "unchecked", "unchecked_why", "stood", "inferred", "role"],
  ...["grade", "parties", "capture", "connection", "legs", "surfaced", "claim", "balance_class", "debt_part"],
  ...["payer_identifier", "payee_identifier", "stale", "withdrawn"],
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

/** What members saw that was found among the team's things, of which a search tells its words and no more. */
const accountsIn = (lanes: readonly Answer<"search">["lanes"][number][]): readonly string[] => [
  ...new Set(
    lanes.flatMap((lane) =>
      lane.searched && lane.of === "team"
        ? lane.hits.flatMap(({ type, item }) => (asText(type) === "observation" ? [asText(item)] : []))
        : [],
    ),
  ),
];
type Beside =
  | { readonly labels: Answer<"labelsOf"> }
  | { readonly account: Answer<"readObservation"> }
  | { readonly apart: ApartRead };
/** The team's things found, as far as their kinds and names tell them apart. */
const teamsIn = (lanes: readonly Answer<"search">["lanes"][number][]) =>
  lanes.flatMap((lane) =>
    lane.searched && lane.of === "team"
      ? lane.hits.map(({ item, type, title }) => ({ id: asText(item), kind: type, name: title }))
      : [],
  );
/** A search, with what those are called whom the records it finds name; with what each determination found is of; and with each account of a member's that it finds
 *  read at its owner, who tells whether it was taken back, among the accounts that the answer names. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export const withNames = (search: Ask<Found>): Ask<FoundNamed> =>
  taken(
    each<Found, Beside>(search, ({ lanes }) => {
      const ids = namedIn(lanes);
      return [
        ...apartAsks(teamsIn(lanes)).map((ask) => taken(ask, (apart): Beside => ({ apart }))),
        ...(ids.length === 0
          ? []
          : [taken(look(OPS.labelsOf, { ids: ids.slice(0, ASKED) }), (labels): Beside => ({ labels }))]),
        ...accountsIn(lanes).map((observation) =>
          taken(look(OPS.readObservation, { observation }), (account): Beside => ({ account })),
        ),
      ];
    }),
    ({ given, each: all }): FoundNamed => {
      const read = all.flatMap((one) => (one.is === "read" ? [one.value] : []));
      const teams = teamsIn(given.lanes ?? []);
      const beside = besideIn(
        teams,
        all.map((one) =>
          one.is !== "read" ? one : "apart" in one.value ? { is: "read", value: one.value.apart } : { is: "waiting" },
        ),
      );
      return {
        given: {
          ...given,
          ...(beside !== undefined && { beside }),
          observations: [...given.observations, ...read.flatMap((one) => ("account" in one ? [one.account] : []))],
        },
        each: read.flatMap((one) => ("labels" in one ? [{ is: "read" as const, value: one.labels }] : [])),
      };
    },
  );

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

/** What a member must know of a record before they rest on it: that a machine made or read it, that it was taken back,
 *  that its document gives it no more, that nobody could check its place, and that an amount or its year, or what it was
 *  read from, wasn't found in the words cited and is what a member entered. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export function recordMarks({ shown }: Pick<FoundRecord, "shown">): readonly View[] {
  const has = (part: string): boolean => shown.some((one) => one.part === part && one.value !== null);
  const is = (part: string, value: string | boolean): boolean =>
    shown.some((one) => one.part === part && one.value === value);
  return [
    ...(is("machine_written", true) || is("inferred", true) || is("surfaced", "yes")
      ? [origin({ by: "machine" })]
      : is("method", "ocr")
        ? [origin({ by: "machine", facts: said("screen.document.machine-read") })]
        : []),
    ...(has("withdrawn") ? [strong(said("screen.person.is-withdrawn"))] : []),
    ...(has("stale") ? [strong(said("screen.document.given-no-longer"))] : []),
    ...(has("unchecked") ? [undetermined(said("screen.subject.unchecked"))] : []),
    ...(is("amount_unfound", true) ? [said("screen.money.amount-not-found")] : []),
    ...(is("period_unfound", true) ? [said("screen.money.year-not-found")] : []),
    ...(is("beneath_unfound", true) ? [said("screen.find.beneath-not-found")] : []),
  ];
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
