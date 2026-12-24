// Removing for good the words a record or a comparison may not hold, wherever they show, and leaving who did what and
// when, and every outcome. Each record is asked of the litigation hold by itself, since a hold covers one or its project.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type OneBundle,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Barred, barredFrom } from "./acting.ts";
import { rewriteConsequence, rewriteDetermination, rewriteSuccess } from "./bundles.ts";
import { consequenceHeld, determinationHeld, successHeld } from "./held.ts";
import { DETERMINATIONS_TEXT_MAX, FEED_MOST } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse, refuseOf } from "./outcome.ts";
import { Penned } from "./penned.ts";
import { Eyes } from "./sight.ts";
import { actRefused, DeterminationsState, nextPosition, runIn } from "./state.ts";
import { COMPARISON, COMPARISON_WORDS, UNDER_HOLD, WORDS } from "./tables.ts";
import { json, limitOf } from "./values.ts";
import { keepAct, newAct, tell } from "./write.ts";

type GroundRefused = "ground_incomplete" | C.DemandKindUnlisted;
type Refused = Barred | C.TextMalformed | C.NothingThere | GroundRefused | HoldInPlace | HoldUnknown;
type What = readonly ({ readonly act: string } | { readonly comparison: string })[];

/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: DeterminationsState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

/** What goes together, in one commit: a record's words, by act and place, or the comparisons of a project. `under` is
 *  what the litigation hold is asked of. */
type Going = {
  readonly under: string;
  readonly project: string;
  readonly words: readonly Row[];
  readonly comparisons: readonly string[];
  /** Whether the member named words of this record, and not only others alike. */
  readonly isNamed: boolean;
};

/** What is written in a comparison: its notes, its questions, and why it was set aside. */
function writtenIn({ comparison, reason }: Row): readonly string[] {
  const { norms, unanswered } = json<C.ComparisonProposal>(comparison);
  const notes = norms.flatMap(({ rows }) => rows.flatMap(({ note }) => (note === null ? [] : [note.words])));
  return [...notes, ...unanswered, ...(reason == null ? [] : [String(reason)])];
}

/** Reads what is named, or says which of it holds no words for the member. The same words go with it wherever they
 *  stand in the project's records and its comparisons. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function goingOf(eyes: Eyes, what: What): Judged<readonly Going[], Barred | C.NothingThere> {
  const { state, ctx } = eyes;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const absent: string[] = [];
  const words = new Map<string, Row>();
  const comparisons = new Map<string, string>();
  const compared: string[] = [];
  const projects = new Set<string>();
  for (const one of what) {
    const isAct = "act" in one;
    const id = isAct ? one.act : one.comparison;
    const rows = isAct
      ? state.rows(sql`SELECT * FROM ${WORDS} WHERE act = ${id}`)
      : state.rows(sql`SELECT * FROM ${COMPARISON_WORDS} WHERE proposal = ${id}`);
    const project = rows.length === 0 ? null : String(rows[0]?.project);
    if (project === null || eyes.sees(project) === null) {
      absent.push(id);
      continue;
    }
    projects.add(project);
    if (isAct) for (const row of rows) words.set(`${row.act} ${row.place}`, row);
    else {
      comparisons.set(id, project);
      for (const row of rows) compared.push(...writtenIn(row));
    }
  }
  if (absent.length > 0) return refuseOf("nothing_there", absent);
  for (const project of projects) {
    const barred = barredFrom(eyes, project);
    if (barred !== null) return refuse(barred);
  }
  const named = new Set([...words.values()].map((row) => String(row.bundle)));
  const texts = JSON.stringify([...[...words.values()].map((row) => String(row.words)), ...compared]);
  for (const project of projects) {
    for (const row of state.rows(
      sql`SELECT * FROM ${WORDS} WHERE project = ${project} AND words IN (SELECT value FROM json_each(${texts}))`,
    ))
      words.set(`${row.act} ${row.place}`, row);
    for (const row of state.rows(
      sql`SELECT proposal FROM ${COMPARISON_WORDS} w WHERE project = ${project} AND (w.reason IN (SELECT value FROM json_each(${texts})) OR EXISTS (SELECT 1 FROM json_tree(w.comparison) t WHERE t.type = 'text' AND t.value IN (SELECT value FROM json_each(${texts}))))`,
    ))
      comparisons.set(String(row.proposal), project);
  }
  const going = new Map<string, Going>();
  for (const row of words.values()) {
    const under = String(row.bundle);
    const so = going.get(under)?.words ?? [];
    going.set(under, {
      under,
      project: String(row.project),
      words: [...so, row],
      comparisons: [],
      isNamed: named.has(under),
    });
  }
  for (const [proposal, project] of comparisons) {
    const so = going.get(project)?.comparisons ?? [];
    going.set(project, { under: project, project, words: [], comparisons: [...so, proposal], isNamed: true });
  }
  return accept([...going.values()]);
}

type Clearing = {
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
/** Removes one row, its tombstone in its place; one that is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function clear(
  { tx, by, ground, hold }: Clearing,
  table: TableDeclaration,
  key: Row,
): Judged<true, HoldInPlace | HoldUnknown> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  if (left.code === "hold_in_place" || left.code === "hold_unknown") return refuse(left.code);
  throw new TypeError(`determinations: an expunging was refused (${left.code})`);
}

/** Every version the record keeps of a bundle but the live one. */
function earlierOf(state: DeterminationsState, ctx: CallContext, bundle: Id<string>): readonly VersionKey[] {
  const { record } = state.given;
  const live = must(readBundle(record, ctx, bundle), "the reading of a record's bundle").version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, ctx, bundle, after, 200), "the history of a record's bundle");
    versions.push(...page.revisions.map(({ version }) => version).filter((version) => version !== live));
    if (page.revisions.length === 0 || page.next === after) return versions;
    after = page.next;
  }
}

/** Writes a record's document without the words that went, and removes every version that held them. */
function rewriteWithout(state: DeterminationsState, ctx: CallContext, clearing: Clearing, bundle: string): void {
  const { tx, ground, hold } = clearing;
  const determination = determinationHeld(state, bundle);
  const part = consequenceHeld(state, bundle);
  const success = successHeld(state, bundle);
  if (determination !== null) rewriteDetermination(state, tx, ctx, determination);
  if (part !== null) rewriteConsequence(state, tx, ctx, part);
  if (success !== null) rewriteSuccess(state, tx, ctx, success);
  const versions = earlierOf(state, ctx, bundle as Id<string>);
  must(
    expungeHistory(state.given.record, tx, ctx, { bundle: bundle as Id<string>, versions, ground, hold }),
    "the expunging of a record's earlier versions",
  );
}

function clearOne(
  state: DeterminationsState,
  ctx: CallContext,
  clearing: Clearing,
  { under, project, words, comparisons, isNamed }: Going,
  reason: C.Wording,
): Judged<true, Refused> {
  const { tx, ground, hold } = clearing;
  for (const { act = null, place = null } of words) {
    const cleared = clear(clearing, WORDS, { act, place });
    if (!cleared.ok) return cleared;
  }
  for (const proposal of comparisons) {
    const cleared = clear(clearing, COMPARISON_WORDS, { proposal });
    if (!cleared.ok) return cleared;
    runIn(tx, sql`UPDATE ${COMPARISON} SET gone = 1 WHERE proposal = ${proposal}`);
  }
  if (words.length > 0) {
    rewriteWithout(state, ctx, clearing, under);
    const penned = new Penned(newAct(state));
    // Why is said where the member named the words, since it may speak of what another record does not hold.
    const why = isNamed ? penned.take("why", reason, DETERMINATIONS_TEXT_MAX.statement) : accept(null);
    if (!why.ok) return why;
    keepAct(state, tx, ctx, { bundle: under, project }, "expunged", penned);
    const told = determinationHeld(state, under)?.id ?? consequenceHeld(state, under)?.determination ?? null;
    if (told !== null) tell(state, tx, { id: told, project }, "expunged");
  }
  if (hold.stands !== false)
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, project, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${project}, ${ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
    );
  return accept(true);
}

const overOne = (under: string): OneBundle => ({ form: "bundle", bundle: under as Id<string> });

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: { readonly what: What; readonly ground: ExpungeGround; readonly reason: string },
): Answer<{ readonly expunged: true }, Refused> {
  const first = goingOf(new Eyes(state, ctx), args.what);
  if (!first.ok) return first;
  const { ground } = args;
  const refused = groundRefused(state, ground);
  if (refused !== null) return refuse(refused);
  const reason: C.Wording = { words: args.reason, drafted: null };
  const read = new Penned(newAct(state)).take("why", reason, DETERMINATIONS_TEXT_MAX.statement);
  if (!read.ok) return read;
  // Every record is asked about before any is touched, so that a hold on one leaves all as they were.
  if (ground.ground === "confidential")
    for (const { under } of first.value) {
      const stands = await askHold(state.given.store, overOne(under), (hold) => hold.stands);
      if (stands !== false) return refuse(stands === null ? "hold_unknown" : "hold_in_place");
    }
  // Words that a later determination took on meanwhile stand under another record by now, which is asked about in turn.
  for (let going = first.value; going.length > 0; ) {
    for (const one of going) {
      const done = await clearHeld(state, ctx, one, ground, reason);
      if (!done.ok) return done;
    }
    const left = args.what.filter((one) => holdsWords(state, one));
    const again = left.length === 0 ? accept([]) : goingOf(new Eyes(state, ctx), left);
    if (!again.ok) return again;
    going = again.value;
  }
  await arm(state.given.scheduler);
  return accept({ expunged: true });
}
const holdsWords = (state: DeterminationsState, one: What[number]): boolean =>
  state.row(
    "act" in one
      ? sql`SELECT 1 AS held FROM ${WORDS} WHERE act = ${one.act}`
      : sql`SELECT 1 AS held FROM ${COMPARISON_WORDS} WHERE proposal = ${one.comparison}`,
  ) !== null;
/** Asks the hold of one record and removes in one commit what is to go of it and still stands under it. */
const clearHeld = (
  state: DeterminationsState,
  ctx: CallContext,
  one: Going,
  ground: ExpungeGround,
  reason: C.Wording,
): Promise<Judged<true, Refused>> =>
  askHold(state.given.store, overOne(one.under), (hold) =>
    state.transact(ctx, (tx): Judged<true, Refused> => {
      const barred = barredFrom(new Eyes(state, ctx), one.project);
      if (barred !== null) return refuse(barred);
      const acts = new Set(
        runIn(tx, sql`SELECT act FROM ${WORDS} WHERE bundle = ${one.under}`).map((row) => String(row.act)),
      );
      const words = one.words.filter((row) => acts.has(String(row.act)));
      return clearOne(state, ctx, { tx, by: ctx.caller, ground, hold }, { ...one, words }, reason);
    }),
  );

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function determinationsExpungedUnderHold(
  determinations: C.Determinations,
  after: C.DeterminationsPosition | null,
  limit: number,
) {
  const rows = DeterminationsState.of(determinations).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.DeterminationsPosition,
    project: String(row.project) as Id<string>,
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
