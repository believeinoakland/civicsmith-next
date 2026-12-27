// The two documents, a project's bar and its stance on a question: what their files hold, and the one way they are
// written and read. Each act is a file of its own, since one file is bounded and acts are not; whatever is said of a
// stance or a bar is worked out from the live document's files and never from an older version, because expunging a
// word removes every version that held it.
import {
  canonicalJson,
  type FrontMatterValue,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  parseHeading,
  parseObjectTypeName,
  type Sha256Hex,
  sha256,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  type BundleView,
  declareBundleType,
  type FileReferencesReader,
  type GivenFile,
  type Promoted,
  promote,
  type RecordHold,
  readBundle,
  readOwnFile,
} from "@civicsmith/kernel-record";
import { type Actor, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { AppliedStatement, Bar, OfficeAnswer } from "@civicsmith/slice-basis";
import type { LensFingerprint, LensStamp, StatementRef } from "@civicsmith/slice-bias";
import type { LegKey } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { PRODUCED_BY, PROJECT_BAR_ID, STANCE_ID } from "./ids.ts";
import { STATES, type Stance, stanceFrom, TRANSITIONS } from "./stance-table.ts";
import { keep, runIn, type State } from "./state.ts";
import { ACT } from "./tables.ts";
import { must } from "./values.ts";

// ---- what an act's file holds ----

/** Words a member wrote, as an act keeps them; `null` once they were expunged. */
export type Words = { readonly words: string | null; readonly drafted: DraftMark | null };
/** A version an act named. The name is `null` once it was expunged here, and the digest stands in its place. */
export type VersionNamed = { readonly name: string | null; readonly digest: Sha256Hex };
/** The falsifier a conclusion keeps. One whose words are gone is still one that was stated. */
export type FalsifierWritten =
  { readonly stated: Words } | { readonly none: true; readonly acceptedBy: Actor; readonly acceptedAt: Instant };

/** What each act says beside who did it and when. `settled` holds the names of the causes that the member was shown,
 *  which their act settles until one moves again. */
export type ActBody =
  | { readonly did: "bar"; readonly bar: Bar | null; readonly why: Words }
  | { readonly did: "drawn_on" }
  | { readonly did: "set"; readonly to: Exclude<C.StanceState, "concluded">; readonly why: Words }
  | { readonly did: "stood_on"; readonly version: VersionNamed | null; readonly why: Words }
  | {
      readonly did: "concluded";
      readonly version: VersionNamed;
      readonly falsifier: FalsifierWritten;
      /** What was answered of an office, `null` where nothing was to be asked; none in an act older than the asking. */
      readonly againstOffice?: OfficeAnswer<Words> | null;
      /** What the legs that this answer names rest on, by which it is known who may be told of it. */
      readonly officeNames?: readonly Id<string>[];
      readonly comment: Words | null;
      readonly lens: LensStamp;
      readonly settled: readonly string[];
    }
  | {
      readonly did: "looked_again";
      readonly note: Words;
      readonly lens: LensStamp;
      readonly settled: readonly string[];
    }
  | { readonly did: "withdrawn"; readonly why: Words }
  | {
      readonly did: "applied";
      readonly statement: StatementRef;
      readonly leg: LegKey | null;
      /** What the leg names, by which it is known who may be told of it; none for the claim. */
      readonly names: readonly Id<string>[];
      readonly effect: AppliedStatement["effect"] | null;
      readonly fingerprint: LensFingerprint | null;
    }
  | { readonly did: "flag_looked_at"; readonly note: Words; readonly settled: readonly string[] }
  | {
      readonly did: "expunged";
      readonly acts: readonly C.ActId[];
      readonly ground: ExpungeGround;
      readonly reason: string;
      readonly hold: "clear" | "in_place" | "unknown";
    };
export type Did = ActBody["did"];
export type ActKept = {
  /** Its place in the project, which only rises (`ProjectPosition`). */
  readonly n: number;
  readonly act: C.ActId;
  /** The question of its stance, `null` on the bar. */
  readonly question: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
} & ActBody;

// ---- the two types ----

const typeName = (name: string): ObjectTypeName => must(parseObjectTypeName(name), name);
export const BAR = typeName("project_bar");
export const STANCE_TYPE = typeName("project_stance");
const ACTS = must(parseHeading("## Acts"), "a heading");
const BODY = `${ACTS}\n\nEach act is a file of its own under \`acts\`.\n`;
const typeOf = (
  name: ObjectTypeName,
  kind: Parameters<typeof declareBundleType>[1],
  states: readonly string[],
  transitions: typeof TRANSITIONS,
): BundleType =>
  must(
    declareBundleType(name, kind, [
      {
        version: 1,
        headings: [ACTS],
        machine: { states, legacyStates: [], transitions, retired: [], lowest: states[0] ?? "" },
      },
    ]),
    name,
  );
const DECLARED = "declared";
export const PROJECT_STANCES_TYPES: typeof C.PROJECT_STANCES_TYPES = Object.freeze([
  typeOf(BAR, PROJECT_BAR_ID, [DECLARED], []),
  typeOf(STANCE_TYPE, STANCE_ID, STATES, TRANSITIONS),
]);

// ---- reading ----

export const pathOf = (act: string): string => `acts/${act}.json`;
/** The act whose file a path is, or `null`. */
export const actAt = (path: string): string | null => /^acts\/(.+)\.json$/.exec(path)?.[1] ?? null;
/** A bundle of the package's own, as it is live. It is read whoever asks, since `gate` has judged who may be shown of
 *  it, and may have let in a member whose sight doesn't hold the project. */
export const viewOf = (state: State, hold: RecordHold, bundle: Id<string>): BundleView =>
  must(readBundle(hold, state.given.whole(), bundle), "a document of the project's");

export function actKept(state: State, project: Id<string>, bundle: string, act: string): ActKept {
  const file = must(
    readOwnFile(state.record(project), state.given.whole(), bundle as Id<string>, pathOf(act)),
    "the file of an act",
  );
  return JSON.parse(file.text) as ActKept;
}
export type Placed = {
  readonly n: number;
  readonly act: C.ActId;
  readonly bundle: Id<string>;
  readonly question: Id<string> | null;
  readonly did: Did;
};
const placed = (row: Readonly<Record<string, unknown>>): Placed => ({
  n: Number(row.n),
  act: String(row.act) as C.ActId,
  bundle: String(row.bundle) as Id<string>,
  question: row.question === null ? null : (String(row.question) as Id<string>),
  did: String(row.did) as Did,
});
/** Where an act of the project's stands, or `null` where the package keeps none of that name. */
export const placeOf = (state: State, project: Id<string>, act: string): Placed | null => {
  const [row] = state.rows(project, sql`SELECT * FROM ${ACT} WHERE project = ${project} AND act = ${act}`);
  return row === undefined ? null : placed(row);
};
/** The acts of a project in the order done, after a place. */
export const actsAfter = (state: State, project: Id<string>, after: number, limit: number): readonly Placed[] =>
  state
    .rows(project, sql`SELECT * FROM ${ACT} WHERE project = ${project} AND n > ${after} ORDER BY n LIMIT ${limit}`)
    .map(placed);
const actsOf = (state: State, project: Id<string>, bundle: string): readonly ActKept[] =>
  state
    .rows(project, sql`SELECT act FROM ${ACT} WHERE project = ${project} AND bundle = ${bundle} ORDER BY n`)
    .map(({ act }) => actKept(state, project, bundle, String(act)));

/** The bar's document: its id with every act on it, oldest first, or `null` where the project never declared one. */
export type BarKept = { readonly bundle: Id<"PBAR">; readonly acts: readonly ActKept[] };
export function barKept(state: State, project: Id<string>): BarKept | null {
  const [row] = state.rows(
    project,
    sql`SELECT bundle FROM ${ACT} WHERE project = ${project} AND question IS NULL LIMIT 1`,
  );
  if (row === undefined) return null;
  const bundle = String(row.bundle) as Id<"PBAR">;
  return { bundle, acts: actsOf(state, project, bundle) };
}
/** A stance by its document and its question. */
export type StanceHeld = { readonly bundle: C.StanceId; readonly question: Id<string> };
export const heldIn = ({ bundle, question }: Readonly<Record<string, unknown>>): StanceHeld => ({
  bundle: String(bundle) as C.StanceId,
  question: String(question) as Id<string>,
});
/** Each stance of a project with its question, in the order drawn. */
export const stancesHeld = (state: State, project: Id<string>): readonly StanceHeld[] =>
  state
    .rows(
      project,
      sql`SELECT bundle, question FROM ${ACT} WHERE project = ${project} AND question IS NOT NULL GROUP BY bundle, question ORDER BY min(n)`,
    )
    .map(heldIn);
export const stanceRead = (state: State, project: Id<string>, { bundle, question }: StanceHeld): Stance =>
  stanceFrom(bundle, question, actsOf(state, project, bundle));
/** The project's stance on a question, or `null` where it never drew on it. */
export function stanceOn(state: State, project: Id<string>, question: string): Stance | null {
  const [row] = state.rows(
    project,
    sql`SELECT bundle FROM ${ACT} WHERE project = ${project} AND question = ${question} LIMIT 1`,
  );
  if (row === undefined) return null;
  return stanceRead(state, project, { bundle: String(row.bundle) as C.StanceId, question: question as Id<string> });
}

/** The things that the legs an act names rest on. */
export const thingsRested = (act: ActKept): readonly Id<string>[] =>
  act.did === "applied" ? act.names : act.did === "concluded" ? (act.officeNames ?? []) : [];

/** What an act's file names that a reader of the bundle must see to be given it: the question of its stance, the sets of
 *  the lens, and what the legs name that a statement was applied to or an answer on an office rests on. */
export const filesName: FileReferencesReader = ({ path, text }) => {
  if (actAt(path) === null) return null;
  const act = JSON.parse(text) as ActKept;
  const lens = act.did === "concluded" || act.did === "looked_again" ? act.lens.lens : null;
  const named = [
    ...(act.did === "applied" ? [act.statement.set] : []),
    ...thingsRested(act),
    ...(lens?.inForce === true ? lens.sets.map(({ set }) => set) : []),
  ];
  return [...(act.question === null ? [] : [act.question]), ...new Set(named)].map((id) => ({ id }));
};

// ---- writing ----

const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });
const textOf = (act: ActKept): string => canonicalJson(act as unknown as JsonValue);
const fileOf = (act: ActKept): GivenFile => inline(pathOf(act.act), textOf(act));
/** The digest of an act's file as it is, by which the versions that hold it are known. */
export const digestOf = (act: ActKept): Sha256Hex => sha256(textOf(act));

/** An act's id says that this package keeps its words, by the way it begins, and says nothing else to anybody. */
export function newAct(state: State): C.ActId {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  return `st-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}` as C.ActId;
}
/** The next place in a project's order. The last one given is kept too, so that a purge of the act that had it lets
 *  nobody be given it again. */
function nextPlace(state: State, tx: Transaction, project: Id<string>): number {
  const [row] = runIn(tx, sql`SELECT max(n) AS n FROM ${ACT} WHERE project = ${project}`);
  const n = Math.max(Number(row?.n ?? 0), Number(state.kept(project, "last") ?? 0)) + 1;
  keep(tx, project, "last", n);
  return n;
}

export type Written = { readonly act: ActKept; readonly promoted: Promoted };
export type Target =
  | { readonly kind: "bar"; readonly bundle: Id<string> | null }
  | { readonly kind: "stance"; readonly bundle: Id<string> | null; readonly question: Id<string> };

/** Writes one act in the transaction given, in the bundle it is on, which it creates where there is none: its file; any
 *  file of an earlier act that it writes over (`over`); the state the bundle stands in then; and, for a stance, its one
 *  edge. The reason that the record's own state history keeps is the name of what was done and never a member's words,
 *  since nothing can cut it later. */
// canon:vnmq1y — Every change to a bundle goes through one write path
// canon:75741y — Severing an edge discharges support, never connection
export function writeAct(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  on: Target,
  body: ActBody,
  { to, over = [] }: { readonly to?: C.StanceState; readonly over?: readonly ActKept[] } = {},
): Written {
  const hold = state.record(project);
  const at = state.instant();
  const question = on.kind === "bar" ? null : on.question;
  const act: ActKept = { n: nextPlace(state, tx, project), act: newAct(state), question, by: ctx.caller, at, ...body };
  const type = on.kind === "bar" ? BAR : STANCE_TYPE;
  const before = on.bundle === null ? null : viewOf(state, hold, on.bundle);
  const now: string = to ?? before?.state ?? (on.kind === "bar" ? DECLARED : "open");
  const moves = before !== null && before.state !== now;
  const history = (before?.fields.state_history ?? []) as readonly FrontMatterValue[];
  const edges: readonly FrontMatterValue[] =
    on.kind === "bar"
      ? []
      : [
          {
            kind: state.drawsOn,
            target: on.question,
            status: now === "left" ? "severed" : "confirmed",
            note: "the project draws on it",
          },
        ];
  const document = writeDocument(
    {
      ...before?.fields,
      id: on.bundle ?? "",
      object_type: type,
      schema: `${type}@1`,
      title: on.kind === "bar" ? "The project's bar" : `The project's stance on ${on.question}`,
      current_state: now,
      prior_state: moves ? before.state : ((before?.fields.prior_state ?? null) as FrontMatterValue),
      created: (before?.fields.created ?? at) as FrontMatterValue,
      last_updated: at,
      produced_by: `${PRODUCED_BY.component}@${PRODUCED_BY.version}`,
      group: (before?.fields.group ?? "") as FrontMatterValue,
      references: edges,
      // The record itself writes the author and the instant of an entry added.
      state_history: (moves
        ? [...history, { at, from: before.state, to: now, by: ctx.caller, reason: body.did }]
        : history) as FrontMatterValue,
      annotations_open: (before?.fields.annotations_open ?? 0) as FrontMatterValue,
      reeval_pending: (before?.fields.reeval_pending ?? false) as FrontMatterValue,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    BODY,
  );
  const landed = must(
    promote(hold, tx, ctx, {
      target:
        before === null
          ? { create: type, year: Number(at.slice(0, 4)), slug: null }
          : { bundle: before.id, base: before.version },
      writer: { writer: "authored" },
      files: [inline("bundle.md", document), ...over.map(fileOf), fileOf(act)],
      resolves: [],
    }),
    "a write of the project's own",
  );
  if (landed.landed !== "promoted") throw new TypeError("project-stances: a write in its own transaction diverged");
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (project, n, act, bundle, question, did) VALUES (${project}, ${act.n}, ${act.act}, ${landed.bundle}, ${question}, ${act.did})`,
  );
  return { act, promoted: landed };
}

/** Which bundle an act or a removal is on, for `writeAct`. */
export const targetOf = ({ bundle, question }: Pick<Placed, "bundle" | "question">): Target =>
  question === null ? { kind: "bar", bundle } : { kind: "stance", bundle, question };
