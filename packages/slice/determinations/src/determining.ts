// The acts that judge: a determination made, another in its place, and the look by which one that something moved under
// is settled again.

import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { barredFrom, determinationActed, superseded } from "./acting.ts";
import { clearFlag, createBundle, rewriteConsequence, rewriteDetermination } from "./bundles.ts";
import { drawOn } from "./comparing.ts";
import {
  curesWhere,
  type Determination,
  determinationHeld,
  type HeldNorm,
  type HeldRest,
  partsOf,
  type SaysDetermination,
} from "./held.ts";
import { askedByDetermination, type Draft, judgeDetermination, judgeFindings, judgeForce } from "./judging.ts";
import { DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, each, type Judged, refuse } from "./outcome.ts";
import { Penned } from "./penned.ts";
import { determinationShown, shownAtOnce } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { determinationStoodNow, restNow, unplaced, unsettledBy } from "./standing.ts";
import { type DeterminationsState, runIn } from "./state.ts";
import { ACT, CONSEQUENCE, CURE, DETERMINATION, JUDGED, LOOKED, WORDS } from "./tables.ts";
import { plain } from "./values.ts";
import { act, keepAct, keepRests, markWhatRestsOn, newAct, noteRepublished, tell } from "./write.ts";

type ActRefused =
  | "arguments_malformed"
  | "not_a_session"
  | "capability_missing"
  | "project_absent"
  | "not_a_participant"
  | "not_joined"
  | "not_an_owner"
  | C.TextMalformed;

export const kept = (value: unknown): string => canonicalJson(plain<JsonValue>(value));

/** Keeps a determination judged, and answers it as it is held. */
function keep(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  project: string,
  { event, office, says }: Draft,
  supersedes: C.DeterminationId | null,
  penned: Penned,
): Determination {
  const id = createBundle(state, tx, ctx, "determination", project) as C.DeterminationId;
  const at = state.instant();
  const stood = determinationStoodNow(state, { project, event: event.id, office, says });
  runIn(
    tx,
    sql`INSERT INTO ${DETERMINATION} (determination, project, event, office, by_actor, at, act, says, supersedes, looked_by, looked_at, stood, unsettled) VALUES (${id}, ${project}, ${event.id}, ${office}, ${ctx.caller}, ${at}, ${penned.act}, ${kept(says)}, ${supersedes}, ${ctx.caller}, ${at}, ${kept(stood)}, 0)`,
  );
  for (const [place, { norm, portion, outcome }] of says.norms.entries())
    runIn(
      tx,
      sql`INSERT INTO ${JUDGED} (determination, place, norm, portion, outcome) VALUES (${id}, ${place}, ${norm}, ${portion}, ${outcome})`,
    );
  keepRests(tx, id, says.rests);
  keepAct(state, tx, ctx, { bundle: id, project }, "determined", penned);
  if (says.comparison !== null) drawOn(tx, says.comparison.proposal, id);
  const held = heldNow(state, id);
  tell(state, tx, held, "made", at);
  return held;
}
export function heldNow(state: DeterminationsState, id: string): Determination {
  const held = determinationHeld(state, id);
  if (held === null) throw new TypeError("determinations: a determination just written is not held");
  return held;
}

// canon:h7kqz5 — A determination is always made by a member of the team itself
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export async function determineRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: C.DeterminationAsked,
): Answer<{ readonly determination: C.DeterminationId }, ActRefused | C.DeterminationRefused> {
  const { project } = args;
  const barred = barredFrom(new Eyes(state, ctx), project);
  if (barred !== null) return refuse(barred);
  const asked = await askedByDetermination(state, ctx, args);
  return act(
    state,
    ctx,
    (tx): Judged<{ readonly determination: C.DeterminationId }, ActRefused | C.DeterminationRefused> => {
      const eyes = new Eyes(state, ctx);
      const again = barredFrom(eyes, project);
      if (again !== null) return refuse(again);
      const penned = new Penned(newAct(state));
      const judged = judgeDetermination(eyes, tx, project, args, asked, penned, null);
      if (!judged.ok) return refuse(judged.code as Exclude<typeof judged.code, C.ActDiffers>, judged);
      const held = keep(state, tx, ctx, project, judged.value, null, penned);
      rewriteDetermination(state, tx, ctx, held);
      return accept({ determination: held.id });
    },
  );
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function supersedeRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: {
    readonly determination: string;
    readonly by: Omit<C.DeterminationAsked, "project">;
    readonly reason: C.Wording;
  },
): Answer<
  { readonly determination: C.DeterminationId },
  ActRefused | C.DeterminationUnknown | C.DeterminationSuperseded | C.ActDiffers | C.DeterminationRefused
> {
  const first = determinationActed(new Eyes(state, ctx), args.determination);
  if (!first.ok) return first;
  const asked = await askedByDetermination(state, ctx, args.by);
  return act(state, ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const acted = determinationActed(eyes, args.determination);
    if (!acted.ok) return acted;
    const before = acted.value;
    const taken = superseded(before);
    if (!taken.ok) return taken;
    const penned = new Penned(newAct(state));
    const why = penned.take("why", args.reason, DETERMINATIONS_TEXT_MAX.statement);
    if (!why.ok) return why;
    const judged = judgeDetermination(eyes, tx, before.project, args.by, asked, penned, before);
    if (!judged.ok) return judged;
    const { says } = judged.value;
    const draft = { ...judged.value, says: { ...says, why: why.value } };
    const held = keep(state, tx, ctx, before.project, draft, before.id, penned);
    runIn(
      tx,
      sql`UPDATE ${DETERMINATION} SET superseded_by = ${held.id}, unsettled_at = NULL WHERE determination = ${before.id}`,
    );
    carryOver(state, tx, ctx, before, held);
    rewriteDetermination(state, tx, ctx, held);
    tell(state, tx, before, "superseded");
    markWhatRestsOn(state, tx, ctx, before.id);
    return accept({ determination: held.id });
  });
}

/** Has what was recorded of a breach that both determinations find go on under the later: the parts of its consequence
 *  and its cures; and each cure the earlier gave where the later finds the act compliant with the same norm. */
function carryOver(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  before: Determination,
  held: Determination,
): void {
  const both = (outcome: C.NormOutcome): readonly HeldNorm[] =>
    held.says.norms.filter(
      (one) =>
        one.outcome === outcome &&
        before.says.norms.some(
          (other) => other.norm === one.norm && other.portion === one.portion && other.outcome === outcome,
        ),
    );
  for (const { norm, portion } of both("noncompliant")) {
    runIn(
      tx,
      sql`UPDATE ${CONSEQUENCE} SET determination = ${held.id} WHERE determination = ${before.id} AND norm = ${norm} AND portion IS ${portion}`,
    );
    const cures = curesWhere(state, { breach: before.id }).filter(
      (cure) => cure.norm === norm && cure.portion === portion,
    );
    for (const cure of cures) {
      runIn(tx, sql`UPDATE ${CURE} SET breach = ${held.id} WHERE cure = ${cure.id}`);
      const acts = JSON.stringify([cure.id, ...(cure.ended === null ? [] : [cure.ended.why.act])]);
      for (const table of [ACT, WORDS])
        runIn(
          tx,
          sql`UPDATE ${table} SET bundle = ${held.id} WHERE bundle = ${before.id} AND act IN (SELECT value FROM json_each(${acts}))`,
        );
      retie(state, tx, ctx, cure.curedBy);
    }
  }
  for (const { norm, portion } of both("compliant"))
    runIn(
      tx,
      sql`UPDATE ${CURE} SET cured_by = ${held.id} WHERE cured_by = ${before.id} AND norm = ${norm} AND portion IS ${portion}`,
    );
  for (const part of partsOf(state, held.id)) rewriteConsequence(state, tx, ctx, part);
}
/** Writes a determination's edges anew where the member may write it. One of a project they did not join keeps the edge
 *  to the earlier determination, which says what took its place. */
export function retie(state: DeterminationsState, tx: Transaction, ctx: CallContext, id: string): void {
  const acted = determinationActed(new Eyes(state, ctx), id);
  if (acted.ok) rewriteDetermination(state, tx, ctx, acted.value);
}

// ---- looking again ----

/** A finding as it stands now, as an act would name it. */
function askedAs(state: DeterminationsState, project: string, rest: HeldRest): C.FindingAsked {
  const now = restNow(state, project, rest);
  if (now.from === "published") return { from: "published", ...now.at, finding: now.finding };
  if (now.from === "held") return { from: "held", preparation: now.preparation, finding: now.finding };
  const { imported, edition, finding } = now.finding;
  return { from: "accepted", imported, edition, finding };
}

type LookRefused =
  | ActRefused
  | C.DeterminationUnknown
  | C.DeterminationSuperseded
  | C.DeterminationMoved
  | C.FindingsMissing
  | C.FindingRefused
  | C.NormRefused
  | C.TooMany;

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export async function reevaluateRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: {
    readonly determination: string;
    readonly seen: string;
    readonly findings: readonly C.FindingAsked[] | null;
    readonly reason: C.Wording;
  },
): Answer<{ readonly determination: C.DeterminationShown }, LookRefused> {
  const done = await act(state, ctx, (tx): Judged<C.DeterminationId, LookRefused> => {
    const eyes = new Eyes(state, ctx);
    const acted = determinationActed(eyes, args.determination);
    if (!acted.ok) return acted;
    const before = acted.value;
    const taken = superseded(before);
    if (!taken.ok) return taken;
    // canon:343836 — A write over a stale base is never silently applied
    if (shownAtOnce(eyes, before).seen !== args.seen) return refuse("determination_moved");
    const penned = new Penned(newAct(state));
    const why = penned.take("why", args.reason, DETERMINATIONS_TEXT_MAX.statement);
    if (!why.ok) return why;
    const { project } = before;
    const named = args.findings ?? before.says.rests.map((rest) => askedAs(state, project, rest));
    const rests = judgeFindings(eyes, project, named);
    if (!rests.ok) return rests;
    const standing = stillInForce(eyes, before);
    if (!standing.ok) return standing;

    const says: SaysDetermination = { ...before.says, rests: rests.value };
    const at = state.instant();
    // What the consumer has not told yet is told here, since what it would tell it by is written anew.
    noteRepublished(state, tx, before);
    if (before.unsettledAt === null && unsettledBy(state, before).length > 0) tell(state, tx, before, "unsettled", at);
    const stood = determinationStoodNow(state, { ...before, says });
    runIn(
      tx,
      sql`UPDATE ${DETERMINATION} SET says = ${kept(says)}, looked_by = ${ctx.caller}, looked_at = ${at}, stood = ${kept(stood)}, unsettled_at = NULL, unread = 0 WHERE determination = ${before.id}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${LOOKED} (act, determination, by_actor, at, says) VALUES (${penned.act}, ${before.id}, ${ctx.caller}, ${at}, ${kept(why.value)})`,
    );
    keepRests(tx, before.id, says.rests);
    keepAct(state, tx, ctx, { bundle: before.id, project }, "looked_again", penned);
    clearFlag(state, tx, ctx, before.id, rewriteDetermination(state, tx, ctx, heldNow(state, before.id)));
    tell(state, tx, before, "settled", at);
    return accept(before.id);
  });
  if (!done.ok) return done;
  return accept({ determination: await determinationShown(new Eyes(state, ctx), heldNow(state, done.value)) });
}

/** Whether each outcome could still be given of the act as its norms read now. */
function stillInForce(eyes: Eyes, held: Determination): Judged<true, C.NormRefused> {
  const event = eyes.event(held.event) ?? unplaced(held.event);
  const read = each(held.says.norms, (one) => judgeForce(eyes, { event, office: held.office }, one));
  return read.ok ? accept(true) : read;
}
