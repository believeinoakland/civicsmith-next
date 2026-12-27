// How a candidate is written, what is done on one kept, and both told in the feed the packages above read.

import { canonicalJson, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CandidateId, Evidence, JudgmentLabel, Respect, Side, SideName } from "../contract.ts";
import { type Candidate, candidateHeld, type Joining, type Said, seesWhole, standingOf, stoodOn } from "./candidate.ts";
import { readAt } from "./given-way.ts";
import { noteLost } from "./gone.ts";
import { CANDIDATE_ID, drawn } from "./ids.ts";
import { must } from "./outcome.ts";
import { kindOf, pairKey, questionIn, sideKey } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, nextPosition, runIn } from "./state.ts";
import { ACT, CANDIDATE, CHANGED, EVIDENCE, OF_ONE, READ_BESIDE, RUN, SIDE, STANDS_ON, WORDS } from "./tables.ts";
import { plain } from "./values.ts";
import type { Did } from "./ways.ts";

/** Tells the packages above that something changed on a candidate, and keeps where it stands as it is told. */
export function tell(state: ContradictionState, tx: Transaction, candidate: string): void {
  const one = candidateHeld(state, candidate);
  if (one !== null) {
    const { state: stands } = standingOf(Eyes.whole(state), one);
    runIn(tx, sql`UPDATE ${CANDIDATE} SET told = ${stands} WHERE candidate = ${candidate}`);
  }
  const position = nextPosition(state, tx, "changed");
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, candidate, at) VALUES (${position}, ${candidate}, ${state.instant()})`,
  );
}

/** Looks again at whether the sides of candidates are held and where each stands, and tells of what is otherwise than
 *  was told last. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:y69pab — A candidate is append-only
export function lookAgain(eyes: Eyes, tx: Transaction, candidates: readonly string[]): void {
  const { state } = eyes;
  for (const id of new Set(candidates)) {
    const one = candidateHeld(state, id);
    if (one === null) continue;
    const now = { a: eyes.isHeld(one.a), b: eyes.isHeld(one.b) };
    runIn(
      tx,
      sql`UPDATE ${CANDIDATE} SET held_a = ${now.a ? 1 : 0}, held_b = ${now.b ? 1 : 0}, looked = ${state.now()} WHERE candidate = ${id}`,
    );
    const { told } = one;
    const isMoved = now.a !== told.a || now.b !== told.b || standingOf(eyes, one).state !== told.state;
    // Of one whose side was purged or expunged nothing is told, so its last change stays one that a reader could read.
    if (isMoved && seesWhole(Eyes.whole(state), one)) tell(state, tx, id);
  }
}
export type Wrote = { readonly words: string | null; readonly a?: string | null; readonly b?: string | null };
type Kept = {
  readonly did: Did;
  readonly question?: Id<string> | null;
  readonly recommendation?: string | null;
  readonly said?: Said;
  readonly wrote?: Wrote | null;
  /** What was given to show each respect said to differ. */
  readonly shownBy?: ReadonlyMap<Respect, readonly Evidence[]>;
  /** The act it takes back, or takes the place of. */
  readonly undoes?: string | null;
};

/** Writes an act on a candidate, with all that is kept beside it, and tells of it. What the member acts on is judged by
 *  whoever calls. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export function writeAct(
  state: ContradictionState,
  tx: Transaction,
  ctx: CallContext,
  candidate: CandidateId,
  { did, question = null, recommendation = null, said, wrote = null, shownBy = new Map(), undoes = null }: Kept,
): { readonly act: Sha256Hex; readonly at: Instant } {
  const act = drawn(state.given.randomness);
  const passages = [...shownBy.values()].flat().flatMap((one) => ("passage" in one ? [one.passage.document] : []));
  const at = readAt(state, passages);
  const beside = said === undefined ? null : canonicalJson(plain(said));
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, candidate, did, by_actor, at, question, recommendation, said) VALUES (${act}, ${candidate}, ${did}, ${ctx.caller}, ${at}, ${question}, ${recommendation}, ${beside})`,
  );
  if (wrote !== null) keepWords(tx, act, candidate, wrote, question);
  for (const [respect, given] of shownBy)
    for (const evidence of given) keepEvidence(tx, { act, candidate, respect }, evidence);
  if (undoes !== null) runIn(tx, sql`UPDATE ${ACT} SET undone = ${act} WHERE act = ${undoes}`);
  tell(state, tx, candidate);
  return { act, at };
}
function keepWords(
  tx: Transaction,
  act: string,
  candidate: string,
  { words, a = null, b = null }: Wrote,
  question: string | null = null,
): void {
  for (const [beside, text] of Object.entries({ own: words, a, b }))
    if (text !== null)
      runIn(
        tx,
        sql`INSERT INTO ${WORDS} (act, candidate, question, beside, words) VALUES (${act}, ${candidate}, ${question}, ${beside}, ${text})`,
      );
}
function keepEvidence(
  tx: Transaction,
  { act, candidate, respect }: { readonly act: string; readonly candidate: string; readonly respect: string },
  evidence: Evidence,
): void {
  const named = "passage" in evidence ? evidence.passage.document : "question" in evidence ? evidence.question : null;
  runIn(
    tx,
    sql`INSERT INTO ${EVIDENCE} (act, candidate, respect, named, shown) VALUES (${act}, ${candidate}, ${respect}, ${named}, ${canonicalJson(plain(evidence))})`,
  );
}

/** Keeps what else the machine went by for a candidate, or for a recommendation on it. */
export function keepBeside(tx: Transaction, thing: string, candidate: string, documents: readonly string[]): void {
  for (const document of new Set(documents))
    runIn(
      tx,
      sql`INSERT INTO ${READ_BESIDE} (thing, candidate, document) VALUES (${thing}, ${candidate}, ${document})`,
    );
}

export type Raising = {
  readonly a: Side;
  readonly b: Side;
  readonly joined: Joining | null;
  readonly label: JudgmentLabel | null;
  readonly machine: boolean;
  readonly reason: string;
  readonly quoted: Candidate["quoted"];
  readonly proposal: string | null;
  /** The run it came from, with the project that was over, and whether that is hidden. */
  readonly run: { readonly id: string; readonly project: string | null; readonly hides: boolean } | null;
};

/** Writes a candidate over two sides in their order. Any other over the same two that only a hidden project sees gives
 *  way to one that everybody may. */
// canon:y69pab — A candidate is append-only
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function raise(state: ContradictionState, tx: Transaction, ctx: CallContext, given: Raising): CandidateId {
  const { a, b, joined, label, machine, reason, quoted, proposal, run } = given;
  const whole = Eyes.whole(state);
  const joining = joined !== null && "passage" in joined.through ? [joined.through.passage.document] : [];
  const eyes = new Eyes(state, ctx);
  const beside = machine ? [...eyes.settledIn(a), ...eyes.settledIn(b)] : [];
  const at = readAt(state, [...whole.documentsOf(a), ...whole.documentsOf(b), ...joining, ...beside]);
  const hides = run?.hides ?? false;
  const pair = pairKey(a, b);
  const id: CandidateId = must(allocateId(tx, CANDIDATE_ID, Number(at.slice(0, 4)), null), "a candidate's id");
  if (!hides) runIn(tx, sql`UPDATE ${CANDIDATE} SET gave_way = 1 WHERE pair = ${pair} AND hides = 1`);
  const on = new Set([...stoodOn(whole, a), ...stoodOn(whole, b)]);
  const [through, roles] = [joined === null ? null : canonicalJson(plain(joined.through)), joined?.roles ?? null];
  runIn(
    tx,
    sql`INSERT INTO ${CANDIDATE} (candidate, pair, a, b, join_key, through, roles, label, raised_by, machine, at, hides, in_part, gave_way, stands_on, quoted, proposal, held_a, held_b, told, looked) VALUES (${id}, ${pair}, ${canonicalJson(plain(a))}, ${canonicalJson(plain(b))}, ${joined?.key ?? null}, ${through}, ${roles === null ? null : canonicalJson(roles)}, ${label}, ${ctx.caller}, ${machine ? 1 : 0}, ${at}, ${hides ? 1 : 0}, ${whole.areInPart(a, b) ? 1 : 0}, 0, ${on.size}, ${quoted === null ? null : canonicalJson(plain(quoted))}, ${proposal}, 1, 1, 'open', ${state.now()})`,
  );
  for (const named of on) runIn(tx, sql`INSERT INTO ${STANDS_ON} (candidate, named) VALUES (${id}, ${named})`);
  for (const [name, side] of [
    ["a", a],
    ["b", b],
  ] as readonly (readonly [SideName, Side])[]) {
    const version = "claim" in side ? side.claim.version : "conclusion" in side ? side.conclusion.version : null;
    const project = "conclusion" in side ? side.conclusion.project : null;
    const address = "passage" in side ? side.passage.address : null;
    const norm = "rule" in side ? side.rule.norm : null;
    const fact = "amount" in side ? side.amount : null;
    runIn(
      tx,
      sql`INSERT INTO ${SIDE} (candidate, side, side_key, kind, question, version, project, document, address, norm, fact, data_table) VALUES (${id}, ${name}, ${sideKey(side)}, ${kindOf(side)}, ${questionIn(side)}, ${version}, ${project}, ${whole.documentOf(side)}, ${address}, ${norm}, ${fact}, ${whole.tableKeptBy(side)})`,
    );
  }
  keepBeside(tx, id, id, beside);
  if ("passage" in a || "passage" in b) state.drawPassageKey(tx);
  if (run !== null)
    runIn(
      tx,
      sql`INSERT INTO ${RUN} (thing, candidate, run, project) VALUES (${id}, ${id}, ${run.id}, ${run.project})`,
    );
  keepWords(tx, id, id, { words: reason });
  tell(state, tx, id);
  return id;
}

/** Makes a candidate that only a hidden project saw everybody's, as any member's act on it does. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function openToAll(tx: Transaction, one: Candidate): void {
  if (!one.hides) return;
  runIn(tx, sql`UPDATE ${CANDIDATE} SET hides = 0 WHERE candidate = ${one.id}`);
  runIn(
    tx,
    sql`UPDATE ${CANDIDATE} SET gave_way = 1 WHERE pair = (SELECT pair FROM ${CANDIDATE} WHERE candidate = ${one.id}) AND hides = 1 AND candidate <> ${one.id}`,
  );
}

/** Removes a candidate whole, once something it stood on was purged. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export function removeCandidate(state: ContradictionState, tx: Transaction, id: string): void {
  noteLost(state, tx, id, "removed");
  for (const table of OF_ONE) runIn(tx, sql`DELETE FROM ${table} WHERE candidate = ${id}`);
}
