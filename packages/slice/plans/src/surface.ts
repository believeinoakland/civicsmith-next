// The plan as `kernel/record` holds it: a bundle limited to its project where it names one, whose state is moved in the
// commit that moves the plan's, and whose document holds what a search of the team's texts may find: the title, the
// options and the scenarios' names, as they stand. A search is given a bundle and no handle, so those words have to
// stand there; each with the act that wrote it, and none beside them. Nothing here ever reads them: they are made from
// `words` anew by `tellRecord`, in every commit that changes one, and an expunging then removes the versions that held
// them (`surfaceForgets`).
import {
  CORE_FIELDS,
  type Heading,
  type Id,
  parseHeading,
  parseObjectTypeName,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  changeState,
  declareBundleType,
  expungeHistory,
  INLINE_MAX,
  promote,
  readBundle,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import type * as C from "../contract.ts";
import { PLAN_ID } from "./declare.ts";
import { type PlanRows, rowsOf, type WordsAt } from "./rows.ts";
import { PLAN_MOVES, type PlanMove, runIn, type State } from "./state.ts";
import { PLAN, SURFACE } from "./tables.ts";
import { must, type Text } from "./values.ts";
import { heldAt, newAct, Writing } from "./words.ts";

const TYPE = must(parseObjectTypeName("plan"), "the type of a plan");
const HEADING: Heading = must(parseHeading("## Words"), "a heading");

// canon:wv4anf — An action plan's states
export const PLAN_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(
      TYPE,
      PLAN_ID,
      [
        {
          version: 1,
          headings: [HEADING],
          machine: {
            states: [...new Set(Object.values(PLAN_MOVES).map(({ to }) => to))],
            legacyStates: [],
            transitions: Object.values(PLAN_MOVES).flatMap(({ from, to }) =>
              (from ?? []).map((left) => ({ from: left, to, binds: true })),
            ),
            retired: [],
            lowest: PLAN_MOVES.opened.to,
          },
        },
      ],
      "own_work",
    ),
    "the type of a plan's bundle",
  ),
]);

// ---- what a search may find ----

type Part = "title" | "summary" | "detail" | "scenario";
/** A text in the document, one to a line. JSON writes no end of a line, so no text can end one or make a heading. */
type Found = { readonly at: WordsAt; readonly part: Part; readonly machine: boolean; readonly words: string };

const lineOf = ({ at, part, machine, words }: Found): string => JSON.stringify([part, at.act, at.slot, machine, words]);
/** The bytes of UTF-8 a line takes, with its end. */
const bytesOf = (line: string): number => {
  let bytes = 1;
  for (const one of line) {
    const code = one.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
};

/** What of a plan a search may find, as it stands. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
function foundIn(rows: PlanRows): readonly Found[] {
  const found = (part: Part, at: WordsAt | null, machines = false): readonly Found[] => {
    const words = at === null ? null : heldAt(rows, at);
    if (at === null || words === null) return [];
    const drafted = rows.act(at.act).wrote[at.slot] ?? null;
    return [{ at, part, machine: machines || drafted?.edited === false, words }];
  };
  const options = rows.options.map((one) => {
    // Taken up as it was proposed, its words are the machine's; written again, those of the act that did.
    const machines = (at: WordsAt | null) =>
      one.origin.from === "proposal" &&
      one.origin.machine &&
      one.origin.uptake === "as_proposed" &&
      at?.act === one.act;
    const { summary, detail } = one.states;
    return [found("summary", summary, machines(summary)), found("detail", detail, machines(detail))] as const;
  });
  const all = [
    ...found("title", rows.title),
    ...options.flatMap(([summary]) => summary),
    ...rows.scenarios.flatMap(({ name }) => found("scenario", name)),
    // The longest last, the newest option's first: what a document can't hold is left out from the end.
    ...options.toReversed().flatMap(([, detail]) => detail),
  ];
  // The record takes a document of so many bytes, its head among them.
  let room = INLINE_MAX - 8192;
  return all.filter((one) => {
    room -= bytesOf(lineOf(one));
    return room >= 0;
  });
}
const bodyOf = (found: readonly Found[]): string => `${HEADING}\n\n${found.map((one) => `${lineOf(one)}\n`).join("")}`;

export const PLAN_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    type: TYPE,
    fields: [],
    awaitsReview: [],
    read: (item) => {
      const found = (sectionOf(item.body, HEADING) ?? "")
        .split("\n")
        .filter((line) => line.startsWith("["))
        .map((line) => JSON.parse(line) as readonly [Part, string, string, boolean, string]);
      return {
        title: found.find(([part]) => part === "title")?.[4] ?? null,
        parts: found
          .filter(([part]) => part !== "title")
          .map(([part, , , machineWritten, text]) => ({ part, text, machineWritten })),
        about: [],
        values: {},
      };
    },
  },
]);

// ---- the bundle ----

const FILE = "bundle.md";
const AUTHORED = { writer: "authored" } as const;
const written = (text: string) => [{ held: "inline", path: FILE, text, sha256: null }] as const;

/** Keeps which acts' words a new version of the document brought and took. */
const keepVersion = (
  tx: Transaction,
  plan: string,
  version: VersionKey,
  came: readonly string[],
  went: readonly string[],
) =>
  void runIn(
    tx,
    sql`INSERT INTO ${SURFACE} (plan, version, came, went) VALUES (${plan}, ${version}, ${JSON.stringify(came)}, ${JSON.stringify(went)})`,
  );
type Version = { readonly version: VersionKey; readonly holds: ReadonlySet<string>; readonly gone: boolean };
/** Each version of a plan's document, in order, with the acts whose words it holds. */
function versionsOf(state: State, plan: string): readonly Version[] {
  let holds: ReadonlySet<string> = new Set();
  return state.rows(sql`SELECT * FROM ${SURFACE} WHERE plan = ${plan} ORDER BY n`).map((row) => {
    const went = new Set(JSON.parse(String(row.went)) as readonly string[]);
    holds = new Set([...holds, ...(JSON.parse(String(row.came)) as readonly string[])].filter((act) => !went.has(act)));
    return { version: String(row.version) as VersionKey, holds, gone: Number(row.gone) === 1 };
  });
}
const actsOf = (found: readonly Found[]): readonly string[] => [...new Set(found.map(({ at }) => at.act))];

/** The document's head, whose words on type, state and edges are the record's own to write. Its title is no member's:
 *  the plan's title stands with the other words. */
const headOf = (): Parameters<typeof writeDocument>[0] =>
  ({
    ...Object.fromEntries(CORE_FIELDS.map((field) => [field, null])),
    object_type: TYPE,
    schema: `${TYPE}@1`,
    title: TYPE,
    current_state: PLAN_MOVES.opened.to,
  }) as unknown as Parameters<typeof writeDocument>[0];

/** Opens a plan in the record and here, with its title, and answers it with the act that opened it, still to be `done`:
 *  the caller writes the matters into the same commit, then the act. The caller has judged the project. */
// canon:ep10xh — A plan is the team's, never a person's, and may name a project as its focus
export function beginPlan(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  { project, title }: { readonly project: Id<string> | null; readonly title: Text },
): Writing {
  const act = newAct(tx, state);
  const at = { act, slot: "title" };
  const found = [{ at, part: "title", machine: title.drafted?.edited === false, words: title.words }] as const;
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: {
        ...{ create: TYPE, year: state.year(), slug: null },
        ...(project === null ? {} : { restrictedTo: [project] }),
      },
      writer: AUTHORED,
      files: written(writeDocument(headOf(), bodyOf(found))),
      resolves: [],
    }),
    "the bundle of a new plan",
  );
  const plan = landed.bundle as C.PlanId;
  const writing = new Writing(tx, { plan, by: ctx.caller, at: state.instant(), act });
  writing.write("title", title);
  runIn(tx, sql`INSERT INTO ${PLAN} (plan, project, title, moved) VALUES (${plan}, ${project}, ${act}, ${act})`);
  if (landed.landed === "promoted") keepVersion(tx, plan, landed.version, [act], []);
  return writing;
}

/** Moves a plan by an act that is `done`, here and in the record, whose own reason is the act's id and no word of a
 *  member's. The caller has judged that the plan may move so (`PLAN_MOVES`). */
export function move(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  plan: C.PlanId,
  by: { readonly did: PlanMove; readonly act: C.PlanActId },
): void {
  runIn(tx, sql`UPDATE ${PLAN} SET moved = ${by.act} WHERE plan = ${plan}`);
  const { record } = state.given;
  const base = must(readBundle(record, ctx, plan), "a plan's bundle").version;
  const landed = must(
    changeState(record, tx, ctx, {
      ...{ bundle: plan, base },
      to: must({ ok: true, value: PLAN_MOVES[by.did].to }, "a state") as Parameters<typeof changeState>[3]["to"],
      reason: by.act,
    }),
    "a move of a plan's bundle",
  );
  keepVersion(tx, plan, landed.version, [], []);
}

/** Brings the document into step with the words as they stand after an act, where they changed. Every act asks it last,
 *  in its own transaction. */
export function tellRecord(tx: Transaction, state: State, ctx: CallContext, plan: C.PlanId): void {
  const rows = rowsOf(state, plan);
  if (rows === null) throw new TypeError("plans: a plan went while it was written");
  const { record } = state.given;
  const live = must(readBundle(record, ctx, plan), "a plan's bundle");
  const found = foundIn(rows);
  const body = bodyOf(found);
  if (body.trim() === live.body.trim()) return;
  const landed = must(
    promote(record, tx, ctx, {
      target: { bundle: plan, base: live.version },
      writer: AUTHORED,
      files: written(writeDocument(live.fields as Parameters<typeof writeDocument>[0], body)),
      resolves: [],
    }),
    "a new version of a plan's bundle",
  );
  if (landed.landed !== "promoted") throw new TypeError("plans: a plan's bundle was written by another hand");
  const before = versionsOf(state, plan).at(-1)?.holds ?? new Set<string>();
  const now = new Set(actsOf(found));
  keepVersion(
    tx,
    plan,
    landed.version,
    [...now].filter((act) => !before.has(act)),
    [...before].filter((act) => !now.has(act)),
  );
}

/** Removes for good every version of a plan's document that held words of these acts, once those words are gone from
 *  `words` and `tellRecord` has written the document without them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function surfaceForgets(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  plan: C.PlanId,
  acts: readonly string[],
  { ground, hold }: { readonly ground: ExpungeGround; readonly hold: HoldAnswer },
) {
  const versions = versionsOf(state, plan)
    .filter(({ gone, holds }) => !gone && acts.some((act) => holds.has(act)))
    .map(({ version }) => version);
  if (versions.length === 0) return;
  must(
    expungeHistory(state.given.record, tx, ctx, { bundle: plan, versions, ground, hold }),
    "the expunging of a plan's document",
  );
  for (const version of versions)
    runIn(tx, sql`UPDATE ${SURFACE} SET gone = 1 WHERE plan = ${plan} AND version = ${version}`);
}
