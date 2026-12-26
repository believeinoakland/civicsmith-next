// The record's own hold of these records: the two types of bundle, the edges by which each says what it rests on, and
// its document, from which a search reads the team's words.
//
// A document is written from the tables and never the other way, so it is no second holder of anything: whoever expunges
// a text takes it out of `words`, has the document written anew, and expunges the versions before it. Its body holds
// words alone. Beside what everyone who sees the project sees, it holds nothing of a row that names something fewer may
// see, or a document in which a text kept inside the team lies, since a search is given no caller to ask for. A text may
// come to be kept, or be so no more, after the document was written: the consumer has it written anew then.
import {
  canonicalJson,
  type FrontMatterValue,
  type Heading,
  type Id,
  type JsonValue,
  type ObjectTypeName,
  parseHeading,
  parseObjectTypeName,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  type CheckSpec,
  CITES,
  declareBundleType,
  heldAndVisible,
  promote,
  readBundle,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import { openToAll } from "@civicsmith/slice-project-stances";
import { keptTexts } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { CONSEQUENCE_ID, DETERMINATION_ID } from "./declare.ts";
import {
  type ConsequenceStated,
  consequenceKept,
  type DeterminationStated,
  determinationKept,
  latestLook,
  type RowKept,
  restsAt,
  statementsOn,
} from "./kept.ts";
import type { FindingNamed } from "./spelling.ts";
import { idOf, type State } from "./state.ts";
import { ACT, WORDS } from "./tables.ts";
import { must } from "./values.ts";
import { actKept, noteSlot, type Slot, type Texts } from "./words.ts";

// ---- the types ----

const headings = Object.freeze({
  cause: must(parseHeading("## Cause"), "a heading"),
  note: must(parseHeading("## Notes"), "a heading"),
  affected: must(parseHeading("## Affected"), "a heading"),
});
type Part = keyof typeof headings;
const nameOf = (name: string): ObjectTypeName => must(parseObjectTypeName(name), "a type's name");
export const DETERMINATION_TYPE = nameOf("determination");
export const CONSEQUENCE_TYPE = nameOf("consequence");
/** The one state: a record is never edited, and how it stands is worked out at each read. */
const RECORDED = "recorded";
const oneState = (
  name: ObjectTypeName,
  kind: typeof DETERMINATION_ID | typeof CONSEQUENCE_ID,
  parts: readonly Part[],
) =>
  must(
    declareBundleType(name, kind, [
      {
        version: 1,
        headings: parts.map((part) => headings[part]),
        machine: { states: [RECORDED], legacyStates: [], transitions: [], retired: [], lowest: RECORDED },
      },
    ]),
    `the type ${name}`,
  );
const PARTS: Readonly<Record<string, readonly Part[]>> = Object.freeze({
  [DETERMINATION_TYPE]: ["cause", "note"],
  [CONSEQUENCE_TYPE]: ["affected"],
});
export const DETERMINATIONS_TYPES: readonly BundleType[] = Object.freeze([
  oneState(DETERMINATION_TYPE, DETERMINATION_ID, PARTS[DETERMINATION_TYPE] ?? []),
  oneState(CONSEQUENCE_TYPE, CONSEQUENCE_ID, PARTS[CONSEQUENCE_TYPE] ?? []),
]);

/** A bundle here is written by an act of this package's that names it, and by nothing else: its document says which act
 *  made it, and the record of acts holds that act on that bundle, or on none yet while it is being made. */
export const onlyByItsActs = (state: State): CheckSpec<"written_by_no_act"> => ({
  name: "written_by_an_act",
  invariant: 18,
  appliesTo: DETERMINATIONS_TYPES.map(({ name }) => ({ type: name, version: 1 })),
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["written_by_no_act"],
  judge(subject) {
    const row = state.row(sql`SELECT on_bundle FROM ${ACT} WHERE act = ${String(subject.fields.made_by)}`);
    const made =
      row !== null && (row.on_bundle === subject.id || (row.on_bundle === null && subject.replaces === null));
    return made ? [] : [{ code: "written_by_no_act", severity: "error", path: "bundle.md" }];
  },
});

// ---- the document ----

/** A text as the document holds it: which part it is, and whether it is still the machine's words. Every line of it is
 *  marked, so that none is ever read as a heading. */
type Shown = { readonly part: Part; readonly words: string; readonly machine: boolean };
const LINE = "> ";
const bodyOf = (parts: readonly Part[], shown: readonly Shown[]): string =>
  parts
    .map((part) => {
      const texts = shown.filter((one) => one.part === part);
      const lines = texts.flatMap(({ words, machine }) => [
        `- ${machine ? "machine" : "member"}`,
        ...words.split("\n").map((line) => `${LINE}${line}`),
      ]);
      return [headings[part], "", ...lines, ""].join("\n");
    })
    .join("\n");
/** The texts of one part of a document, as `bodyOf` wrote them. */
export function textsIn(body: string, part: Part): readonly { readonly words: string; readonly machine: boolean }[] {
  const found: { words: string[]; machine: boolean }[] = [];
  for (const line of (sectionOf(body, headings[part] as Heading) ?? "").split("\n")) {
    if (line.startsWith("- ")) found.push({ words: [], machine: line === "- machine" });
    else if (line.startsWith(LINE)) found.at(-1)?.words.push(line.slice(LINE.length));
  }
  return found.map(({ words, machine }) => ({ words: words.join("\n"), machine }));
}

/** The words of an act as a document takes them: from the texts just given, or from `words` once they are kept. */
export type WordsAt = (slot: Slot) => { readonly words: string; readonly machine: boolean } | null;
export const wordsGiven =
  (texts: Texts): WordsAt =>
  (slot) => {
    const text = texts.get(slot);
    return text === undefined ? null : { words: text.words, machine: text.drafted?.edited === false };
  };
const wordsKept =
  (state: State, act: string): WordsAt =>
  (slot) => {
    const row = state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${act} AND slot = ${slot}`);
    const machine = actKept(state, act)?.slots[slot]?.edited === false;
    return row === null ? null : { words: String(row.words), machine };
  };

/** What a bundle's document says: each thing it names, with what it names it for, and its words. */
export type Document = {
  readonly type: ObjectTypeName;
  readonly act: C.DeterminationActId;
  readonly names: readonly (readonly [thing: string, as: string])[];
  readonly shown: readonly Shown[];
};
const all = (things: readonly string[], as: string) => things.map((thing) => [thing, as] as const);
const evidenceNamed = (given: readonly C.Evidence[]): readonly string[] =>
  given.map((one) => ("piece" in one ? one.piece.document : one.question));
const shownAs = (part: Part, text: ReturnType<WordsAt>): readonly Shown[] => (text === null ? [] : [{ part, ...text }]);
const rowNames = ({ requires, did }: RowKept): readonly string[] => [
  requires.document,
  ...(did === null ? [] : ["piece" in did ? did.piece.document : did.calculation]),
];

/** Beside what it states, a determination names each finding it rests on now: of another team's, the edition. A
 *  prepared case itself is not named: it is held in its project's own scope, where no edge of a team-wide record
 *  reaches. */
export function determinationDocument(
  state: State,
  act: C.DeterminationActId,
  stated: DeterminationStated,
  rests: readonly FindingNamed[],
  wordsAt: WordsAt,
): Document {
  const isOpen = (thing: string): boolean => openToAll(state.given.stances, idOf(thing));
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isAnyNoted = stated.norms.some(({ rows }) => rows.some(({ noted }) => noted));
  const keptIn = isAnyNoted ? keptTexts(state.given.norms) : null;
  const isForAll = (row: RowKept): boolean =>
    rowNames(row).every((thing) => isOpen(thing) && (keptIn?.(thing) ?? null) === null);
  return {
    type: DETERMINATION_TYPE,
    act,
    names: [
      ...all([stated.event], "act"),
      ...all(
        stated.shownBy.map(({ document }) => document),
        "shown_by",
      ),
      ...all(
        rests.map(({ arm, work, finding }) => (arm === "accepted" ? work : finding)),
        "rests_on",
      ),
      ...all(
        stated.norms.map(({ norm }) => norm),
        "norm",
      ),
      ...all(
        stated.norms.flatMap(({ rows }) => rows.flatMap(rowNames)),
        "row",
      ),
      ...all(
        stated.norms.flatMap(({ questions }) => questions),
        "open_question",
      ),
      ...all(evidenceNamed(stated.causeShownBy ?? []), "cause"),
    ],
    shown: [
      ...shownAs("cause", wordsAt("cause")),
      ...stated.norms.flatMap(({ norm, place, rows }) =>
        rows.flatMap((row, at) =>
          row.noted && isOpen(norm) && isForAll(row) ? shownAs("note", wordsAt(noteSlot(place, at))) : [],
        ),
      ),
    ],
  };
}
/** A part of a harm names the determination it was recorded under, so that whatever moves that one reaches it; and with
 *  what it states, whatever a member said shows that it was put right, or wasn't (`saidBy`). */
export function consequenceDocument(
  act: C.DeterminationActId,
  determination: C.DeterminationId,
  { norm, affected, extent, followsBy }: ConsequenceStated,
  wordsAt: WordsAt,
  saidBy: readonly C.Evidence[] = [],
): Document {
  const figure = extent.state === "computed" ? extent.from : null;
  return {
    type: CONSEQUENCE_TYPE,
    act,
    names: [
      ...all([determination], "breach"),
      ...all([norm], "norm"),
      ...all(affected.is === "person" && affected.named !== null ? [affected.named.in.document] : [], "affected"),
      ...all(figure === null ? [] : ["calculation" in figure ? figure.calculation : figure.fact], "figure"),
      ...all(extent.state === "assessed" ? evidenceNamed(extent.restsOn) : [], "assessed"),
      ...all(followsBy === null ? [] : [followsBy.question], "follows_by"),
      ...all(evidenceNamed(saidBy), "addressed"),
    ],
    shown: shownAs("affected", wordsAt("affected")),
  };
}
/** The document of a record as the tables hold it now. */
function documentNow(state: State, bundle: string): Document {
  const kept = determinationKept(state, bundle);
  if (kept !== null)
    return determinationDocument(
      state,
      kept.act,
      kept,
      restsAt(state, latestLook(state, kept.determination).act),
      wordsKept(state, kept.act),
    );
  const part = consequenceKept(state, bundle);
  if (part === null) throw new TypeError("determinations: no record of that id");
  const saidBy = statementsOn(state, part.consequence).flatMap(({ shownBy }) => shownBy);
  return consequenceDocument(part.act, part.determination, part, wordsKept(state, part.act), saidBy);
}

/** Each thing named that the record holds, once, by an edge that says what for. */
function edgesOf(state: State, { names }: Document): FrontMatterValue {
  const named = new Map<string, Set<string>>();
  for (const [thing, as] of names) named.set(thing, (named.get(thing) ?? new Set()).add(as));
  return [...named]
    .filter(([thing]) => heldAndVisible(state.given.record, state.given.whole(), idOf(thing)).ok)
    .map(([target, as]) => ({ kind: CITES, target, status: "confirmed", note: [...as].join(" ") }));
}
const fileOf = (fields: Parameters<typeof writeDocument>[0], says: Document) =>
  [
    {
      held: "inline",
      path: "bundle.md",
      text: writeDocument(fields, bodyOf(PARTS[says.type] ?? [], says.shown)),
      sha256: null,
    },
  ] as const;
/** The fields of a new bundle. The record itself writes its id, its team and its instants over what stands here. */
const newFields = (state: State, says: Document): Parameters<typeof writeDocument>[0] => ({
  id: null,
  object_type: says.type,
  schema: `${says.type}@1`,
  title: says.type,
  current_state: RECORDED,
  prior_state: null,
  created: state.instant(),
  last_updated: state.instant(),
  produced_by: { mode: "member", tier: null },
  group: null,
  references: edgesOf(state, says),
  state_history: [],
  annotations_open: 0,
  reeval_pending: false,
  visuals: [],
  made_by: says.act,
});

// ---- writing it ----

/** Makes a record's bundle, seen by who sees its project, and returns its id. The act that makes it is kept already. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export function makeBundle(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  says: Document,
): string {
  const year = new Date(state.given.clock.now()).getUTCFullYear();
  const made = promote(state.given.record, tx, ctx, {
    target: { create: says.type, year, slug: null, restrictedTo: [project] },
    writer: { writer: "authored" },
    files: fileOf(newFields(state, says), says),
    resolves: [],
  });
  return must(made, `the bundle of a ${says.type}`).bundle;
}
/** Writes a record's document anew from the tables, by the member's act, or by none where the consumer does it (`null`),
 *  unless it reads so already. The version before it stays in the record's history, so whoever expunges a text expunges
 *  every earlier version as well. */
export function renewBundle(state: State, tx: Transaction, ctx: CallContext | null, bundle: string): void {
  const { record, whole } = state.given;
  const held = must(readBundle(record, whole(), idOf(bundle)), "a record's bundle");
  const says = documentNow(state, bundle);
  const references = edgesOf(state, says);
  const isSame =
    canonicalJson(references as JsonValue) === canonicalJson((held.fields.references ?? null) as JsonValue);
  if (isSame && held.body === bodyOf(PARTS[says.type] ?? [], says.shown)) return;
  const landed = promote(record, tx, ctx ?? whole(), {
    target: { bundle: idOf(bundle), base: held.version },
    writer: ctx === null ? { writer: "mechanical", operation: state.renewing } : { writer: "authored" },
    files: fileOf({ ...held.fields, references } as Parameters<typeof writeDocument>[0], says),
    resolves: [],
  });
  if (must(landed, "a record's document").landed !== "promoted")
    throw new TypeError("determinations: a record's document diverged");
}

// ---- what a search may find ----

/** A bundle's words, read from its document alone. Its entities, its norms and what it rests on are left out: each has
 *  a sight of its own. */
// canon:m3nb22 — A count is a disclosure
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const teamText = (type: ObjectTypeName): TeamText => ({
  type,
  fields: [],
  awaitsReview: [],
  read: ({ body }) => ({
    title: null,
    parts: (PARTS[type] ?? []).flatMap((part) =>
      textsIn(body, part).map(({ words, machine }) => ({ part, text: words, machineWritten: machine })),
    ),
    about: [],
    values: {},
  }),
});
export const DETERMINATIONS_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  teamText(DETERMINATION_TYPE),
  teamText(CONSEQUENCE_TYPE),
]);
