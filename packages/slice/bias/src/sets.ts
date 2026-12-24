// Writing, moving and reading bias sets. An act is judged whole, the record is asked of what it newly cites, and it is
// judged again in the one turn that writes it, so nothing that changed while the record was asked goes unseen.
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { Page } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  BiasSet,
  BiasSetId,
  BiasSetListed,
  MoveIllegal,
  NotAMember,
  NotAnAdministrator,
  ReasonMissing,
  ReasonOver,
  RevisionNumber,
  RevisionStale,
  RevisionState,
  RevisionUnknown,
  SetContent,
  SetEntry,
  SetFinding,
  SetNotice,
  SetRefused,
  SetState,
  SetUnknown,
  SetWritten,
} from "../contract.ts";
import { writeBundle } from "./bundle.ts";
import { type ContentGiven, readContent } from "./content.ts";
import { ADOPTION_REASON_MAX, SET_STATES } from "./declare.ts";
import { activateMeasures, movingLens } from "./evidence.ts";
import { type HeldSet, revisionOf, seenSet, setOf, wordsOf } from "./held.ts";
import { askPassages, inOrder, type Judgment, judge, noticesOf } from "./judge.ts";
import { MOVES } from "./moves.ts";
import { accept, must, refuse } from "./outcome.ts";
import { drawKey, numberAt, positionAt } from "./positions.ts";
import { mayAdopt, mayWrite, reasonOf } from "./powers.ts";
import { isLimit, plain, projectOf, text, textOrNull } from "./shapes.ts";
import { type BiasState, isMember, positionRefused, runIn, sees } from "./state.ts";
import { ADOPTION, ENTRY, REVISION, SET, STANDS, STATEMENT } from "./tables.ts";
import { phrasesOf } from "./wording.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;
type PositionCode = "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";
type NotAllowed = PositionCode | "capability_missing" | NotAnAdministrator;

const isState = (value: string): value is SetState => (SET_STATES as readonly string[]).includes(value);

// ---- writing ----

/** One entry of a set's history, added after those it holds. */
export function addEntry(
  state: BiasState,
  tx: Transaction,
  ctx: CallContext,
  set: string,
  entry: Partial<
    Record<"project" | "from_state" | "to_state" | "proposal" | "uptake" | "reason", string | null> & {
      readonly revision: number;
    }
  > & { readonly entry: SetEntry["entry"] },
  at: Instant,
): void {
  const [row] = runIn(tx, sql`SELECT count(*) AS n FROM ${ENTRY} WHERE set_id = ${set}`);
  must(
    append(tx, ENTRY, {
      set_id: set,
      n: Number(row?.n) + 1,
      project: null,
      revision: null,
      from_state: null,
      to_state: null,
      proposal: null,
      uptake: null,
      reason: null,
      ...entry,
      author: ctx.caller,
      made_at: at,
    }),
    "an entry of a set's history",
  );
}

/** Holds a revision's words under its number. */
function holdRevision(
  tx: Transaction,
  ctx: CallContext,
  set: string,
  revision: number,
  content: SetContent,
  reason: string | null,
  at: Instant,
): void {
  must(
    append(tx, REVISION, {
      set_id: set,
      revision,
      title: content.title,
      opening: content.opening,
      does_not_enforce: content.doesNotEnforce,
      source: content.source === null ? null : canonicalJson(plain(content.source)),
      drafted: canonicalJson(plain(content.drafted)),
      statements: content.statements.length,
      author: ctx.caller,
      made_at: at,
      reason,
    }),
    "a revision",
  );
  content.statements.forEach((one, place) => {
    must(append(tx, STATEMENT, { set_id: set, revision, place, words: canonicalJson(plain(one)) }), "a statement");
  });
}

const stand = (tx: Transaction, set: string, revision: number, at: RevisionState) =>
  runIn(
    tx,
    sql`INSERT INTO ${STANDS} (set_id, revision, stands_at) VALUES (${set}, ${revision}, ${at}) ON CONFLICT (set_id, revision) DO UPDATE SET stands_at = excluded.stands_at`,
  );

/** Makes a revision the set's standing one at a state: whatever stood or was offered before it is superseded, the
 *  adoptions pinning the words in force until now follow, and what measures the set has are set going or at rest. */
// canon:hqe124 — Promoting a set to adopted re-pins every adoption of it in the same act
// canon:a4esjz — Re-pinning on promotion keeps the adopter and the time of adoption
// canon:mdb39q — Adopting a proposed revision is a replacement, never a pre-authorization
function standAt(
  state: BiasState,
  tx: Transaction,
  held: HeldSet,
  revision: number,
  standsAt: SetState,
  content: SetContent,
): void {
  for (const earlier of [held.standing, held.offered])
    if (earlier !== null && earlier !== revision) stand(tx, held.set, earlier, "superseded");
  stand(tx, held.set, revision, standsAt);
  runIn(
    tx,
    sql`UPDATE ${SET} SET state = ${standsAt}, standing = ${revision}, offered = NULL WHERE set_id = ${held.set}`,
  );
  if (standsAt === "adopted" && held.state === "adopted" && held.standing !== revision)
    runIn(
      tx,
      sql`UPDATE ${ADOPTION} SET revision = ${revision}, source = ${content.source === null ? null : canonicalJson(plain(content.source))} WHERE set_id = ${held.set} AND revision = ${held.standing}`,
    );
  activateMeasures(state, tx, held.set, standsAt === "adopted" ? content : null);
}

/** Where a proposal taken up made the set, how, and why. */
export type TakenUp = {
  readonly proposal: WorkProposalId;
  readonly uptake: "edited" | "own_words";
  readonly reason: string;
};

/** Creates a set of content already judged, in the transaction given. */
export function createSet(
  state: BiasState,
  tx: Transaction,
  ctx: CallContext,
  project: string | null,
  held: NonNullable<Judgment["held"]>,
  standsAt: SetState,
  taken: TakenUp | null,
): Outcome<SetWritten, ForeignCode> {
  const { content, given } = held;
  const made = writeBundle(state, tx, ctx, { set: null, project, content, standsAt, reason: null });
  if (!made.ok) return made;
  const set = made.value;
  const at = state.now();
  drawKey(state, tx);
  runIn(
    tx,
    sql`INSERT INTO ${SET} (set_id, seq, project, state, standing, offered, last, given) SELECT ${set}, coalesce(max(seq), 0) + 1, ${project}, ${standsAt}, 1, NULL, 1, ${given} FROM ${SET}`,
  );
  holdRevision(tx, ctx, set, 1, content, null, at);
  stand(tx, set, 1, standsAt);
  if (taken !== null) addEntry(state, tx, ctx, set, { entry: "taken_up", ...taken }, at);
  addEntry(state, tx, ctx, set, { entry: "revised", revision: 1 }, at);
  return accept({ set, revision: 1 as RevisionNumber, standsAt });
}

/** Reads the content given and judges it whole, first asking the record of what it newly cites. */
async function askedOf(
  state: BiasState,
  ctx: CallContext,
  given: unknown,
  base: SetContent | null,
): Promise<{
  readonly read: ReturnType<typeof readContent>;
  readonly passages: Awaited<ReturnType<typeof askPassages>>;
}> {
  const read = readContent(given);
  const passages = read.content === null ? new Map() : await askPassages(state, ctx, read.content, base);
  return { read, passages };
}

type WriteArgs = { readonly content: unknown; readonly standsAt: string };

// canon:2j6wq5 — Declare a bias set and adopt it
export async function createRun(
  state: BiasState,
  ctx: CallContext,
  args: WriteArgs & { readonly project: string | null },
): Answer<
  SetWritten,
  ArgumentsMalformed | NotAMember | PositionCode | "capability_missing" | MoveIllegal | SetRefused | ForeignCode
> {
  const { project, standsAt } = args;
  if (!isState(standsAt)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const may = mayWrite(state, ctx, project);
  if (may !== null) return refuse(may);
  if (standsAt !== "draft" && standsAt !== "proposed") return refuse("move_illegal");
  const { read, passages } = await askedOf(state, ctx, args.content, null);
  const given = read.content;
  if (given === null || read.findings.length > 0) return refuse("set_refused");
  return state.transact(ctx, (tx) => {
    const now = mayWrite(state, ctx, project);
    if (now !== null) return refuse(now);
    const { held } = judge(state, ctx, { set: null, project, base: null, given, standsAt, passages, ownMarks: false });
    return held === null ? refuse("set_refused") : createSet(state, tx, ctx, project, held, standsAt, null);
  });
}

/** The revision a revising member must have read: the one offered where one is, else the standing one. */
// canon:343836 — A write over a stale base is never silently applied
const currentOf = (held: HeldSet): RevisionNumber => held.offered ?? held.standing;

/** Who may bring a set to a state: whoever may adopt it where the lens of those who adopted it moves, which is entering
 *  `adopted` and leaving it; any contributing member otherwise. */
function mayBring(
  state: BiasState,
  ctx: CallContext,
  held: HeldSet,
  standsAt: SetState,
  offered: boolean,
): NotAllowed | null {
  const moves = standsAt === "adopted" || (held.state === "adopted" && standsAt === "retired" && !offered);
  return moves ? mayAdopt(state, ctx, held.project) : mayWrite(state, ctx, held.project);
}

// canon:7rne9a — Amending an adopted set makes a new revision of the same set
// canon:343836 — A write over a stale base is never silently applied
export async function reviseRun(
  state: BiasState,
  ctx: CallContext,
  args: WriteArgs & { readonly set: string; readonly from: number; readonly reason: string | null },
): Answer<
  SetWritten,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | NotAllowed
  | RevisionStale
  | MoveIllegal
  | SetRefused
  | ReasonMissing
  | ReasonOver
  | ForeignCode
> {
  const { standsAt } = args;
  if (!isState(standsAt) || !Number.isInteger(args.from)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  type Codes = SetUnknown | NotAllowed | RevisionStale | MoveIllegal;
  const allowed = (): Outcome<HeldSet, Codes> => {
    const held = seenSet(state, ctx, args.set);
    if (held === null) return refuse("set_unknown");
    const may = mayWrite(state, ctx, held.project) ?? mayBring(state, ctx, held, standsAt, false);
    if (may !== null) return refuse(may);
    if (args.from !== currentOf(held)) return refuse("revision_stale");
    const offering = held.state === "adopted" && standsAt === "proposed";
    const legal = held.state !== "retired" && (standsAt === held.state || MOVES[held.state].includes(standsAt));
    return legal || offering ? accept(held) : refuse("move_illegal");
  };
  const first = allowed();
  if (!first.ok) return first;
  const base = wordsOf(state, first.value.set, args.from);
  const { read, passages } = await askedOf(state, ctx, args.content, base);
  const written = movingLens(state, ctx, (tx) => {
    const now = allowed();
    if (!now.ok) return now;
    const held = now.value;
    const given = read.content;
    if (given === null || read.findings.length > 0) return refuse("set_refused");
    const { project } = held;
    const judged = judge(state, ctx, { set: held, project, base, given, standsAt, passages, ownMarks: false }).held;
    if (judged === null) return refuse("set_refused");
    const moves = standsAt !== held.state;
    const spoken = reasonOf(args.reason, ADOPTION_REASON_MAX);
    const needed = moves || standsAt === "adopted";
    if (!spoken.ok && (needed || spoken.code === "reason_over")) return spoken;
    const reason = spoken.ok ? spoken.value : null;
    const { content } = judged;
    const revision = held.last + 1;
    const offering = held.state === "adopted" && standsAt === "proposed";
    if (!offering) {
      const made = writeBundle(state, tx, ctx, { set: held.set, project, content, standsAt, reason });
      if (!made.ok) return made;
    }
    const at = state.now();
    runIn(tx, sql`UPDATE ${SET} SET last = ${revision}, given = ${judged.given} WHERE set_id = ${held.set}`);
    holdRevision(tx, ctx, held.set, revision, content, reason, at);
    addEntry(state, tx, ctx, held.set, { entry: "revised", revision, reason }, at);
    if (offering) {
      if (held.offered !== null) stand(tx, held.set, held.offered, "superseded");
      stand(tx, held.set, revision, "proposed");
      runIn(tx, sql`UPDATE ${SET} SET offered = ${revision} WHERE set_id = ${held.set}`);
    } else {
      standAt(state, tx, held, revision, standsAt, content);
      if (moves)
        addEntry(
          state,
          tx,
          ctx,
          held.set,
          { entry: "moved", revision, from_state: held.state, to_state: standsAt, reason },
          at,
        );
    }
    return accept({ set: held.set, revision: revision as RevisionNumber, standsAt });
  });
  if (written.ok) await arm(state.scheduler);
  return written;
}

// canon:8ja166 — A bias set moves only along its permitted states
// canon:2tm21e — A lock binds projects only
export async function moveRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly set: string; readonly revision: number; readonly to: string; readonly reason: string },
): Answer<
  SetWritten,
  | ArgumentsMalformed
  | NotAMember
  | SetUnknown
  | NotAllowed
  | RevisionStale
  | MoveIllegal
  | SetRefused
  | ReasonMissing
  | ReasonOver
  | ForeignCode
> {
  const { to, revision } = args;
  if (!isState(to) || !Number.isInteger(revision)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const moved = movingLens(state, ctx, (tx) => {
    const held = seenSet(state, ctx, args.set);
    if (held === null) return refuse("set_unknown");
    const offered = revision === held.offered;
    const may = mayBring(state, ctx, held, to, offered);
    if (may !== null) return refuse(may);
    if (!offered && revision !== held.standing) return refuse("revision_stale");
    const from: SetState = offered ? "proposed" : held.state;
    if (!(offered ? to === "adopted" || to === "retired" : MOVES[from].includes(to))) return refuse("move_illegal");
    const content = wordsOf(state, held.set, revision);
    // Words no longer held can still be put out of use, and enter no other state.
    if (content === null && to !== "retired") return refuse("set_refused");
    if (content !== null && (to === "proposed" || to === "adopted") && !stands(state, ctx, held, content, to))
      return refuse("set_refused");
    const reason = reasonOf(args.reason, ADOPTION_REASON_MAX);
    if (!reason.ok) return reason;
    if (offered && to === "retired") {
      stand(tx, held.set, revision, "retired");
      runIn(tx, sql`UPDATE ${SET} SET offered = NULL WHERE set_id = ${held.set}`);
    } else {
      const words = content ?? EMPTIED;
      const { project } = held;
      const made = writeBundle(state, tx, ctx, {
        set: held.set,
        project,
        content: words,
        standsAt: to,
        reason: reason.value,
      });
      if (!made.ok) return made;
      standAt(state, tx, held, revision, to, words);
    }
    const entry = { entry: "moved", revision, from_state: from, to_state: to, reason: reason.value } as const;
    addEntry(state, tx, ctx, held.set, entry, state.now());
    return accept({ set: held.set, revision: revision as RevisionNumber, standsAt: to });
  });
  if (moved.ok) await arm(state.scheduler);
  return moved;
}

/** What the bundle of a retired set holds where its words are no longer held. */
const EMPTIED: SetContent = {
  title: "-",
  opening: null,
  statements: [],
  doesNotEnforce: null,
  source: null,
  drafted: { title: null, opening: null, doesNotEnforce: null },
};

/** Whether words already held may stand at a state: they are judged as if given again. */
function stands(state: BiasState, ctx: CallContext, held: HeldSet, content: SetContent, standsAt: SetState): boolean {
  const { project } = held;
  const given: ContentGiven = {
    ...content,
    statements: content.statements.map((one) => ({ ...one, overridesMalformed: false })),
  };
  const passages = new Map();
  return (
    judge(state, ctx, { set: held, project, base: content, given, standsAt, passages, ownMarks: false }).held !== null
  );
}

// ---- reading ----

// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
export async function checkRun(
  state: BiasState,
  ctx: CallContext,
  args: WriteArgs & { readonly set: string | null; readonly project: string | null },
): Answer<
  {
    readonly findings: readonly SetFinding[];
    readonly notices: readonly SetNotice[] | null;
    readonly wordingJudged: boolean;
  },
  ArgumentsMalformed | NotAMember | SetUnknown | PositionCode
> {
  const { standsAt } = args;
  if (!isState(standsAt) || (args.set !== null && args.project !== null)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const set = args.set === null ? null : seenSet(state, ctx, args.set);
  if (args.set !== null && set === null) return refuse("set_unknown");
  const position = args.project === null ? null : positionRefused(state, ctx, args.project, "joined");
  if (position !== null) return refuse(position);
  const project = set === null ? args.project : set.project;
  const base = set === null ? null : wordsOf(state, set.set, currentOf(set));
  const { read, passages } = await askedOf(state, ctx, args.content, base);
  const given = read.content;
  const wordingJudged = phrasesOf(state) !== null;
  if (given === null)
    return accept({ findings: read.findings, notices: noticesOf(state, ctx, project, []), wordingJudged });
  const judged = judge(state, ctx, { set, project, base, given, standsAt, passages, ownMarks: false });
  return accept({
    findings: inOrder([...read.findings, ...judged.findings]),
    notices: noticesOf(state, ctx, project, given.statements),
    wordingJudged,
  });
}

export async function readRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly set: string; readonly revision: number | null },
): Answer<BiasSet, ArgumentsMalformed | SetUnknown | RevisionUnknown> {
  if (args.revision !== null && !Number.isInteger(args.revision)) return refuse("arguments_malformed");
  const held = seenSet(state, ctx, args.set);
  if (held === null) return refuse("set_unknown");
  const asked = args.revision ?? held.standing;
  const shown = revisionOf(state, held.set, asked);
  const content = shown === null ? null : wordsOf(state, held.set, asked);
  if (shown === null || content === null) return refuse("revision_unknown");
  return accept({
    set: held.set,
    project: held.project as Id<string> | null,
    state: held.state,
    shown,
    content,
    standing: held.standing,
    offered: held.offered,
  });
}

/** The most sets, or entries of a set's history, one page answers. */
const PAGE_MAX = 200;

type PageArgs = { readonly after: string | null; readonly limit: number };

// canon:67za9c — A project the viewer may not see answers as a project with no lens
export async function listRun(
  state: BiasState,
  ctx: CallContext,
  args: PageArgs & { readonly project: string | null },
): Answer<Page<BiasSetListed>, ArgumentsMalformed | "position_malformed"> {
  if (!isLimit(args.limit, PAGE_MAX)) return refuse("arguments_malformed");
  // A set of this list is its own position, which one of another list, or unseen, is not.
  const read = args.after === null ? null : seenSet(state, ctx, args.after);
  if (args.after !== null && (read === null || read.project !== args.project)) return refuse("position_malformed");
  if (!sees(ctx, args.project)) return accept({ items: [], next: null });
  const rows = state.rows(
    sql`SELECT s.*, v.title FROM ${SET} s LEFT JOIN ${REVISION} v ON v.set_id = s.set_id AND v.revision = s.standing WHERE s.project IS ${args.project} AND (${read?.seq ?? null} IS NULL OR s.seq < ${read?.seq ?? null}) ORDER BY s.seq DESC LIMIT ${args.limit + 1}`,
  );
  const items = rows.slice(0, args.limit).map((row): BiasSetListed => {
    const { set, project, state: at, standing, offered } = setOf(row);
    return {
      set,
      title: textOrNull(row.title) ?? "",
      project: project as Id<string> | null,
      state: at,
      standing,
      offered,
    };
  });
  return accept({ items, next: rows.length > items.length ? (items.at(-1)?.set ?? null) : null });
}

// canon:xsger2 — Bias set
export async function historyRun(
  state: BiasState,
  ctx: CallContext,
  args: PageArgs & { readonly set: string },
): Answer<Page<SetEntry>, ArgumentsMalformed | SetUnknown | "position_malformed"> {
  if (!isLimit(args.limit, PAGE_MAX)) return refuse("arguments_malformed");
  const held = seenSet(state, ctx, args.set);
  if (held === null) return refuse("set_unknown");
  const feed = `history:${held.set}`;
  const after = args.after === null ? Number.MAX_SAFE_INTEGER : numberAt(state, feed, args.after);
  if (after === null) return refuse("position_malformed");
  const items: SetEntry[] = [];
  let last = 0;
  for (const row of state.rows(
    sql`SELECT * FROM ${ENTRY} WHERE set_id = ${held.set} AND n < ${after} ORDER BY n DESC`,
  )) {
    // An adoption for a project the call does not see is passed over, unsaid.
    if (!sees(ctx, projectOf(row.project))) continue;
    if (items.length === args.limit) return accept({ items, next: positionAt(state, feed, last) });
    const entry = entryOf(state, held.set, row);
    if (entry !== null) items.push(entry);
    last = Number(row.n);
  }
  return accept({ items, next: null });
}

function entryOf(state: BiasState, set: BiasSetId, row: Readonly<Record<string, unknown>>): SetEntry | null {
  const entry = text(row.entry) as SetEntry["entry"];
  const by = text(row.author) as Actor;
  const at = text(row.made_at) as Instant;
  const revision = Number(row.revision) as RevisionNumber;
  const reason = textOrNull(row.reason);
  if (entry === "revised") {
    const read = revisionOf(state, set, revision);
    return read === null ? null : { entry, revision: read, reason };
  }
  if (entry === "taken_up")
    return {
      entry,
      proposal: text(row.proposal) as WorkProposalId,
      uptake: text(row.uptake) as "edited" | "own_words",
      by,
      at,
      reason,
    };
  if (entry === "moved") {
    const from = text(row.from_state) as SetState;
    return { entry, revision, from, to: text(row.to_state) as SetState, by, at, reason: reason ?? "" };
  }
  return { entry, project: projectOf(row.project), revision, by, at, reason: reason ?? "" };
}
