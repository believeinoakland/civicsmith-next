// The bundle each act is held as: written by a member's own act, every version kept, and moved to a stopped state by
// whoever stops it. The front matter holds the record's own fields; what the act says stands in its one section.
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type ObjectTypeName,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  changeState,
  type GivenFile,
  promote,
  readBundle,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { Row, Transaction } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { ActKind, TakenUp, OPERATIONS_TEAM_TEXTS as TeamTexts } from "../contract.ts";
import { ACT_HEADING, TYPES } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import { type ActsState, runIn } from "./state.ts";
import { ACT } from "./tables.ts";
import { json, plain } from "./values.ts";

/** What an act's document says: its fields as a member wrote them, whom it stands for and how it came to be. */
export type Said = {
  readonly project: string | null;
  readonly fields: JsonValue;
  readonly behind: string;
  readonly from: TakenUp | null;
  /** Which of the act's texts, by field, still stand as a machine proposed them. */
  readonly machine: readonly string[];
};

const bodyOf = (said: Said): string => `${ACT_HEADING}\n\n${canonicalJson(plain(said) as JsonValue)}\n`;

/** What an act's document says, or `null` for one that does not read. */
const saidIn = (body: string): Said | null => {
  const section = sectionOf(body, ACT_HEADING);
  const line = section?.split("\n").find((one) => one.startsWith("{"));
  return line === undefined ? null : json<Said>(line);
};

const inline = (text: string): GivenFile => ({ held: "inline", path: "bundle.md", text, sha256: null });
type Fields = Parameters<typeof writeDocument>[0];

const documentText = (kind: ActKind, state: string, at: Instant, said: Said): string =>
  writeDocument(
    {
      id: `${TYPES[kind].kind.prefix}-0000`,
      object_type: TYPES[kind].name,
      schema: `${TYPES[kind].name}@1`,
      title: TYPES[kind].name,
      current_state: state,
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: PACKAGE_NAME,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Fields,
    bodyOf(said),
  );

export type Written = { readonly act: string; readonly version: VersionKey };

/** Creates an act's bundle, seen only by its project where it has one. */
// canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export function createBundle(
  state: ActsState,
  tx: Transaction,
  ctx: CallContext,
  kind: ActKind,
  enters: string,
  said: Said,
): Written {
  const now = state.now();
  const landed = promote(state.given.record, tx, ctx, {
    target: {
      create: TYPES[kind].name,
      year: new Date(now).getUTCFullYear(),
      slug: null,
      ...(said.project === null ? {} : { restrictedTo: [said.project as Id<string>] }),
    },
    writer: { writer: "authored" },
    files: [inline(documentText(kind, enters, instantAt(now, "second"), said))],
    resolves: [],
  });
  if (!landed.ok) {
    const findings = landed.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`standing acts: the record refused an act (${landed.code} ${findings})`);
  }
  return { act: landed.value.bundle, version: "version" in landed.value ? landed.value.version : landed.value.branch };
}

export const viewOf = (state: ActsState, ctx: CallContext, act: string): BundleView =>
  must(readBundle(state.given.record, ctx, act as Id<string>), "the reading of an act's bundle");

/** Which of the texts that stood as a machine proposed them still do once a member wrote others. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const stillMachine = ({ fields, machine }: Said, now: JsonValue): readonly string[] =>
  machine.filter((field) => textIn(fields, field) === textIn(now, field));
const textIn = (fields: JsonValue, field: string): unknown => Reflect.get(Object(fields), field);

/** Writes what an act says anew over what it says, `next` given what that is, though nothing differs. */
export function reviseBundle(
  state: ActsState,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  next: (before: Said) => Said,
): VersionKey {
  const view = viewOf(state, ctx, act);
  const before = saidIn(view.body);
  if (before === null) throw new TypeError("standing acts: an act's document does not read");
  const said = next(before);
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: { bundle: view.id, base: view.version },
      writer: { writer: "authored" },
      files: [inline(writeDocument(view.fields as Fields, bodyOf(said)))],
      resolves: [],
    }),
    "the revision of an act",
  );
  if (landed.landed !== "promoted") throw new TypeError("standing acts: an act's revision diverged");
  return landed.version;
}

/** The one sentence the record keeps with a change of state; why in a member's words stands in the act's history. */
const WHY: Readonly<Record<string, string>> = {
  standing: "Set going by a member.",
  stopped: "Stopped.",
  in_force: "Ratified by an owner of its project.",
  out_of_force: "Taken out of force.",
};

/** Moves an act's bundle to another state, answering its new version. */
export function moveBundle(state: ActsState, tx: Transaction, ctx: CallContext, act: string, to: string): VersionKey {
  const view = viewOf(state, ctx, act);
  if (view.state === to) return view.version;
  return must(
    changeState(state.given.record, tx, ctx, {
      bundle: view.id,
      base: view.version,
      to: to as StateName,
      reason: WHY[to] ?? "Moved.",
    }),
    "an act's change of state",
  ).version;
}

/** Writes to an act's bundle the stop that the system made of it in a call that could not see it. */
export function recordStop(state: ActsState, tx: Transaction, ctx: CallContext, act: Row): void {
  if (Number(act.recorded) === 1) return;
  const version = moveBundle(state, tx, ctx, String(act.act), act.kind === "sweep" ? "out_of_force" : "stopped");
  runIn(tx, sql`UPDATE ${ACT} SET recorded = 1, version = ${version} WHERE act = ${String(act.act)}`);
}

// ---- what a search is told ----

type TeamText = (typeof TeamTexts)[number];

const wordsOf = (kind: "request" | "sweep", item: BundleView): ReturnType<TeamText["read"]> => {
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  if (kind === "request" && item.state === "stopped") return null;
  const said = saidIn(item.body);
  if (said === null) return null;
  const { title, description = null } = said.fields as { readonly title: string; readonly description?: string | null };
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  const part = (name: string, text: string) => ({
    part: name,
    text,
    machineWritten: said.machine.includes(name),
  });
  return {
    title,
    parts: [part("title", title), ...(description === null ? [] : [part("description", description)])],
    about: [],
    values: {},
  };
};

// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export const OPERATIONS_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  { type: TYPES.watch.name as ObjectTypeName, fields: [], awaitsReview: [], read: () => null },
  {
    type: TYPES.request.name as ObjectTypeName,
    fields: [],
    awaitsReview: [],
    read: (item: BundleView) => wordsOf("request", item),
  },
  {
    type: TYPES.sweep.name as ObjectTypeName,
    fields: [],
    awaitsReview: ["unratified" as StateName],
    read: (item: BundleView) => wordsOf("sweep", item),
  },
]);
