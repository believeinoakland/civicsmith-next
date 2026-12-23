// Removing for good what may not be held: words written on a candidate, by a member's act, leaving what was done, by
// whom and when; and all that a document expunged leaves here, in the act that expunges it.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Candidate, candidateHeld, seesWhole } from "./candidate.ts";
import { candidateId } from "./ids.ts";
import { FEED_MOST, TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { recommendedOn } from "./recommendations.ts";
import { Eyes } from "./sight.ts";
import { actRefused, ContradictionState, nextPosition, runIn } from "./state.ts";
import {
  ASKED_WORDS,
  EVIDENCE,
  HELD_CONCERN,
  HELD_LEG,
  OF_ONE,
  REASONS,
  RECOMMENDATION,
  RESPONSE,
  RESPONSE_WORDS,
  SIDE,
  UNDER_HOLD,
  WORDS,
} from "./tables.ts";
import { limitOf, textOf } from "./values.ts";
import { keepAct, tell } from "./write.ts";

type GroundRefused = GroundIncomplete | C.DemandKindUnlisted;
/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ContradictionState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Clearing = {
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
/** Removes the rows of a key, a tombstone in their place; what is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function clear(
  { tx, by, ground, hold }: Clearing,
  table: TableDeclaration,
  key: Row,
): Judged<true, HoldInPlace | HoldUnknown | GroundIncomplete> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  const { code } = left;
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`contradiction: an expunging was refused (${code})`);
}

/** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function keepHold(state: ContradictionState, tx: Transaction, { by, ground, hold }: Clearing, candidate: string): void {
  if (hold.stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, candidate, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${candidate}, ${ground.ground}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}

// ---- a member's act ----

/** A row of words to go, and whether it is one project's own exchange. */
type Going = { readonly table: TableDeclaration; readonly key: Row; readonly isProjects: boolean };

/** The row of words one thing named holds, `null` where it holds none or the call may not see it. */
function rowOf(eyes: Eyes, one: Candidate, isSeen: boolean, words: C.ExpungedWords): Going | null {
  const { state, ctx } = eyes;
  const { id: candidate } = one;
  if ("asked" in words || "response" in words) {
    // A project's own words are its members' to remove, who need see nothing of the other side.
    const { project } = "asked" in words ? words.asked : words.response;
    if (!eyes.takesPart(project)) return null;
    if ("asked" in words) {
      const key = { candidate, project };
      const held = sql`SELECT 1 AS held FROM ${ASKED_WORDS} WHERE candidate = ${candidate} AND project = ${project}`;
      return state.row(held) === null ? null : { table: ASKED_WORDS, key, isProjects: true };
    }
    const row = state.row(
      sql`SELECT w.response FROM ${RESPONSE} r JOIN ${RESPONSE_WORDS} w ON w.response = r.response WHERE r.candidate = ${candidate} AND r.project = ${project} AND r.at = ${words.response.at}`,
    );
    return row === null
      ? null
      : { table: RESPONSE_WORDS, key: { response: row.response ?? null, candidate }, isProjects: true };
  }
  if (!isSeen) return null;
  if ("recommendation" in words) {
    const proposal = words.recommendation;
    const isOpen = recommendedOn(eyes, one).some((held) => held.proposal === proposal);
    const taken = state.row(
      sql`SELECT 1 AS held FROM ${RECOMMENDATION} r JOIN ${REASONS} w ON w.proposal = r.proposal WHERE r.proposal = ${proposal} AND r.candidate = ${candidate} AND (r.decided = 'taken' OR (r.decided IS NOT NULL AND r.hides = 0))`,
    );
    return isOpen || taken !== null ? { table: REASONS, key: { proposal, candidate }, isProjects: false } : null;
  }
  const isRaising = "raised" in words || words.act === sha256(candidate);
  const act = isRaising ? candidate : "act" in words ? words.act : "";
  const row = state.row(sql`SELECT question FROM ${WORDS} WHERE act = ${act} AND candidate = ${candidate}`);
  const isTheirs = row !== null && (row.question === null || new Eyes(state, ctx).thing(String(row.question)));
  return isTheirs ? { table: WORDS, key: { act, candidate }, isProjects: false } : null;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: ContradictionState,
  ctx: CallContext,
  args: {
    readonly candidate: string;
    readonly words: readonly C.ExpungedWords[];
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<
  { readonly candidate: C.CandidateId },
  | ArgumentsMalformed
  | "not_a_session"
  | "capability_missing"
  | C.CandidateUnknown
  | C.NothingThere
  | GroundRefused
  | HoldInPlace
  | HoldUnknown
  | C.TextMalformed
> {
  type Fit = { readonly one: Candidate; readonly going: readonly Going[]; readonly reason: string };
  const judge = (): Judged<
    Fit,
    "not_a_session" | "capability_missing" | C.CandidateUnknown | C.NothingThere | GroundRefused | C.TextMalformed
  > => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const eyes = new Eyes(state, ctx);
    const id = candidateId(args.candidate);
    const one = id === null ? null : candidateHeld(state, id);
    const isOwn = args.words.every((words) => {
      const project = "asked" in words ? words.asked.project : "response" in words ? words.response.project : null;
      return project !== null && eyes.takesPart(project) && one !== null && hasExchange(state, one.id, project);
    });
    // A judgment of no conflict is named by its own id, which no other act answers to.
    const isSeen = one !== null && seesWhole(eyes, one);
    if (one === null || !(isSeen || isOwn)) return refuse("candidate_unknown");
    const found = args.words.map((words) => rowOf(eyes, one, isSeen, words));
    const absent = found.flatMap((row, i) => (row === null ? [nameOf(args.words[i])] : []));
    if (absent.length > 0) return refuseOf("nothing_there", absent);
    const ground = groundRefused(state, args.ground);
    if (ground !== null) return refuse(ground);
    const reason = textOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    return accept({ one, going: found.filter((row): row is Going => row !== null), reason });
  };
  const first = judge();
  if (!first.ok) return first;
  return askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Awaited<ReturnType<typeof expungeRun>> => {
      const again = judge();
      if (!again.ok) return again;
      const { one, going, reason } = again.value;
      const clearing = { tx, by: ctx.caller, ground: args.ground, hold };
      const alike = going.flatMap((row) => (row.table === WORDS ? sameWords(state, row) : []));
      for (const { table, key } of [...going, ...alike]) {
        const cleared = clear(clearing, table, key);
        if (!cleared.ok) return cleared;
      }
      // Of a project's own exchange nothing is said to anybody else, nor is why it went kept, which nobody could read.
      if (going.some(({ isProjects }) => !isProjects))
        keepAct(state, tx, ctx, one.id, { did: "expunged", wrote: { words: reason } });
      else tell(state, tx, one.id);
      keepHold(state, tx, clearing, one.id);
      return accept({ candidate: one.id });
    }),
  );
}
const hasExchange = (state: ContradictionState, candidate: string, project: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${RESPONSE} WHERE candidate = ${candidate} AND project = ${project} UNION SELECT 1 FROM ${ASKED_WORDS} WHERE candidate = ${candidate} AND project = ${project}`,
  ) !== null;
/** The other acts on a candidate that wrote the same words, which go with them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const sameWords = (state: ContradictionState, { key }: Going): readonly Going[] =>
  state
    .rows(
      sql`SELECT o.act, o.candidate FROM ${WORDS} o JOIN ${WORDS} g ON g.words = o.words AND g.candidate = o.candidate WHERE g.act = ${key.act ?? null} AND o.act <> g.act`,
    )
    .map(({ act = null, candidate = null }) => ({ table: WORDS, key: { act, candidate }, isProjects: false }));
function nameOf(words: C.ExpungedWords | undefined): string {
  if (words === undefined || "raised" in words) return "raised";
  if ("act" in words) return words.act;
  if ("recommendation" in words) return words.recommendation;
  return "asked" in words ? words.asked.project : words.response.at;
}

// ---- a document that goes ----

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetContradicted(
  contradictions: C.Contradictions,
  open: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, GroundIncomplete> {
  const state = ContradictionState.of(contradictions);
  const tx = state.join(open);
  const clearing = { tx, by, ground, hold };
  const remove = (table: TableDeclaration, key: Row): Outcome<true, GroundIncomplete> => {
    const cleared = clear(clearing, table, key);
    if (cleared.ok || cleared.code === "ground_incomplete") return cleared as Outcome<true, GroundIncomplete>;
    throw new TypeError(`contradiction: a document's own expunging was let through and this was not (${cleared.code})`);
  };
  const gone = runIn(tx, sql`SELECT DISTINCT candidate FROM ${SIDE} WHERE document = ${document}`);
  for (const { candidate = null } of gone) {
    for (const table of OF_ONE) {
      const removed = remove(table, { candidate });
      if (!removed.ok) return removed;
    }
    keepHold(state, tx, clearing, String(candidate));
  }
  // What it showed of a difference elsewhere goes too, and that difference is only explained again.
  const showed = runIn(tx, sql`SELECT DISTINCT candidate FROM ${EVIDENCE} WHERE named = ${document}`);
  if (showed.length > 0) {
    const removed = remove(EVIDENCE, { named: document });
    if (!removed.ok) return removed;
    for (const { candidate } of showed) tell(state, tx, String(candidate));
  }
  runIn(tx, sql`DELETE FROM ${HELD_CONCERN} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${HELD_LEG} WHERE kind = 'content' AND target = ${document}`);
  return accept(true);
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function contradictionsExpungedUnderHold(
  contradictions: C.Contradictions,
  after: C.ContradictionPosition | null,
  limit: number,
) {
  const rows = ContradictionState.of(contradictions).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.ContradictionPosition,
    candidate: String(row.candidate) as C.CandidateId,
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
