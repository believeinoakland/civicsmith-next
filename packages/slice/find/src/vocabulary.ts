// What a member can type: the lanes, each field with the lanes whose own things hold it, and the two arms, gathered
// from what the dimensions and the owners of the team's texts declared.
import { unitKinds } from "@civicsmith/found-formats";
import type { ExtentKind } from "@civicsmith/found-passages";
import { createVocabulary, type QueryArm, type QueryField, type Vocabulary } from "@civicsmith/found-query";
import { stepKinds } from "@civicsmith/found-text-chain";
import type { TextRepair } from "@civicsmith/intake-acquisition";
import { type DimensionEntry, dimensions } from "@civicsmith/kernel-dimension";
import type { ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageName } from "@civicsmith/kernel-store";
import type {
  DimensionLane,
  Lane,
  LaneNameTaken,
  LaneTold,
  NoAnswer,
  TeamTypeReserved,
  VocabularyShown,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { DOCUMENT_TYPE } from "./reading.ts";
import type { FindState } from "./state.ts";

const OWN_LANES = ["documents", "passages", "team", "content", "subjects"] as const;
const ARMS = ["passage", "content"] as const;
/** Words the query language keeps for itself. */
const KEPT: readonly string[] = ["has", "sort", "text", "relevance"];

/** The lane of a package that answers a search: its name after its tier's, its words joined by underscores. */
export const laneNameOf = (owner: PackageName): DimensionLane =>
  owner
    .replace(/^@[^/]*\//, "")
    .split("-")
    .slice(1)
    .join("_") as DimensionLane;

/** The dimensions and slices that answer a search, with the lane of each. */
export type Answering = DimensionEntry & {
  readonly lane: DimensionLane;
  readonly find: NonNullable<DimensionEntry["find"]>;
};
export const answering = (state: FindState): readonly Answering[] =>
  dimensions(state.given.dimensions).flatMap((entry) =>
    entry.find === null ? [] : [{ ...entry, find: entry.find, lane: laneNameOf(entry.owner) }],
  );
/** The packages some of whose records no search looks in. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const notAnswering = (state: FindState): readonly NoAnswer[] =>
  dimensions(state.given.dimensions).flatMap(({ owner, recordTypes, find }) =>
    find === null && recordTypes.length > 0 ? [{ owner, types: recordTypes }] : [],
  );

const isKept = (name: string): boolean => KEPT.includes(name) || [...OWN_LANES, ...ARMS].some((one) => one === name);

/** Whether each lane can have its name. */
export function judgeLanes(state: FindState): Outcome<true, LaneNameTaken, { readonly name: string }> {
  const seen = new Set<string>();
  for (const { lane } of answering(state)) {
    if (isKept(lane) || seen.has(lane)) return refuse("lane_name_taken", { name: lane });
    seen.add(lane);
  }
  return accept(true);
}
export const isReservedType = (state: FindState, type: ObjectTypeName): TeamTypeReserved | null =>
  isKept(type) || answering(state).some(({ lane }) => lane === (type as string)) ? "team_type_reserved" : null;

// ---- the fields ----

const field = (name: string, holds: QueryField["holds"], sortable = false): QueryField => ({ name, holds, sortable });
const listed = (name: string, values: readonly string[], sortable = false): QueryField => ({
  name,
  holds: "closed",
  values,
  sortable,
});
const YES_NO = ["yes", "no"];

export const TEXT_STATES = [
  "whole",
  "part",
  "underway",
  "none",
  "not_yet",
  "held",
  "uncaptured",
  "undetermined",
] as const;
export type TextStateWord = (typeof TEXT_STATES)[number];
const REPAIRS: Readonly<Record<TextRepair, true>> = {
  pages_now_readable: true,
  pictures_now_readable: true,
  readers_newer: true,
  calibration_worse: true,
};

/** The fields of a document that its row in the index holds, by which an answer may be ordered. */
const DOCUMENT_ROW: readonly QueryField[] = [
  field("name", "text", true),
  field("address", "text"),
  field("site", "id", true),
  field("authority", "text", true),
  field("state", "id", true),
  field("entered", "date", true),
  field("changed", "date", true),
  listed("set_aside", YES_NO),
];
/** Those judged for each caller as they are asked. */
const DOCUMENT_JUDGED: readonly QueryField[] = [
  field("grade", "grade"),
  // canon:pr6j14 — "No newer version" is said only where the version history was read
  listed("source", ["unchanged", "modified", "removed", "unwatchable", "not_looked"]),
  listed("newer", ["held", "none", "untold"]),
  // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
  listed("text_state", TEXT_STATES),
  // canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
  listed("repair", [...Object.keys(REPAIRS), "none"]),
  field("format", "id"),
  field("document_kind", "id"),
];
/** The fields a document and an item of the team's both have. */
const SHARED = ["name", "state", "changed"];

const UNIT_KINDS = [...Object.keys(unitKinds), "picture-words"];
const PASSAGE: QueryArm = {
  name: "passage",
  parts: [
    field("words", "text"),
    listed("part", UNIT_KINDS),
    listed("says", ["document", "envelope"]),
    listed("hidden", YES_NO),
  ],
  bare: "words",
};

const PLACES: Readonly<Record<ExtentKind, true>> = {
  document: true,
  "pdf-page": true,
  "sheet-cell": true,
  "sheet-range": true,
  "slide-shape": true,
  "doc-para": true,
  "doc-table": true,
  image: true,
  "doc-part": true,
  envelope: true,
};
const CAPS = ["A", "B", "C"];
// canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
const CONTENT: QueryArm = {
  name: "content",
  parts: [
    listed("place", Object.keys(PLACES)),
    listed("stale", YES_NO),
    listed("made_by", ["member", "assistant", "system"]),
    listed("cap", [...CAPS, "undetermined", "does_not_apply"]),
    listed("cap_under", CAPS),
    listed("how", [...Object.keys(stepKinds), "mixed"]),
    listed("cited", YES_NO),
  ],
  bare: "place",
};

/** What the lanes and fields come to, once every package has declared its own. */
export type Words = {
  readonly lanes: readonly LaneTold[];
  readonly fields: readonly (QueryField & { readonly of: readonly Lane[] })[];
  readonly arms: readonly QueryArm[];
  readonly dimensions: ReadonlyMap<string, Answering>;
  readonly notSearched: readonly NoAnswer[];
  /** What a query is read against. */
  readonly read: Vocabulary;
};

// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export function wordsOfAll(state: FindState): Words {
  const answers = answering(state);
  const lanesOf = answers.map(({ lane }) => lane);
  const texts = [...state.texts.values()];
  const types: readonly string[] = [
    DOCUMENT_TYPE,
    ...texts.map(({ type }) => type),
    ...answers.flatMap(({ recordTypes }) => recordTypes),
  ];
  const of = (one: QueryField, ...lanes: readonly Lane[]) => ({ ...one, of: lanes });
  const fields = [
    ...[...DOCUMENT_ROW, ...DOCUMENT_JUDGED].map((one) =>
      SHARED.includes(one.name) ? of(one, "documents", "team") : of(one, "documents"),
    ),
    of(listed("type", [...new Set(types)], true), "documents", "team", ...lanesOf),
    of(field("about", "id"), "documents", "team", ...lanesOf),
    of(field("project", "id"), "team"),
    of(listed("awaits_review", YES_NO), "team"),
    ...texts.flatMap(({ type, fields: own }) => own.map((one) => of({ ...one, name: `${type}.${one.name}` }, "team"))),
    ...answers.flatMap(({ lane, find }) => find.fields.map((one) => of({ ...one, name: `${lane}.${one.name}` }, lane))),
  ];
  const arms = [PASSAGE, CONTENT];
  const read = createVocabulary({ fields: fields.map(({ of: _, ...one }) => one), arms });
  if (!read.ok) throw new TypeError(`find: the vocabulary cannot be made (${read.code} ${read.name})`);
  return {
    lanes: [
      { lane: "documents", level: "documents", types: null },
      { lane: "passages", level: "content", types: null },
      { lane: "team", level: "meaning", types: texts.map(({ type }) => type) },
      { lane: "content", level: "content", types: null },
      { lane: "subjects", level: "meaning", types: null },
      ...answers.map(({ lane, recordTypes }): LaneTold => ({ lane, level: "meaning", types: recordTypes })),
    ],
    fields,
    arms,
    dimensions: new Map(answers.map((one) => [one.lane as string, one])),
    notSearched: notAnswering(state),
    read: read.vocabulary,
  };
}

export const shownWords = ({ lanes, fields, arms, notSearched }: Words): VocabularyShown => ({
  lanes,
  fields,
  arms,
  notSearched,
});

/** Whether a team's type may declare a field: one the query language takes, given once, and with no point in it. */
export function badField(fields: readonly QueryField[]): string | null {
  const dotted = fields.find(({ name }) => name.includes("."));
  if (dotted !== undefined) return dotted.name;
  // A field is named after its type, so the words the grammar keeps are free to it.
  const read = createVocabulary({ fields: fields.map((one) => ({ ...one, name: `x.${one.name}` })), arms: [] });
  return read.ok ? null : read.name.slice(2);
}
