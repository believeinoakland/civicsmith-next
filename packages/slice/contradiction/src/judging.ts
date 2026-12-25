// Judging a pair: what whoever judges it is shown, the asking for it, and a judgment held as a candidate; and a
// member's own word that two things conflict, which needs neither a rule nor an AI.
import type { ArgumentsMalformed, CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import { askForWork, newProposalId, type ProposalHeld, type Proposed } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Candidate, standingOf } from "./candidate.ts";
import { JUDGMENT_WORK } from "./declare.ts";
import { labelOf } from "./facts.ts";
import { PAIRS_MAX, TEXT_MAX } from "./limits.ts";
import { isTested } from "./measured.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { candidatesOver, type Formed, formedBy } from "./pairing.ts";
import { dateText, isUnstated, Stated } from "./shown.ts";
import { askedOf, inOrder, isTeams, KEYS_AWAITING_TEST, passageSide } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { actRefused, type ContradictionState } from "./state.ts";
import { lineOf } from "./values.ts";
import { keepAct, openToAll, raise } from "./write.ts";

/** The pair a rule forms for the call now of two sides as they were asked for, and whether they were given in the
 *  other order than the one they are kept in; `null` where it forms none, or no words of a side can be given to judge
 *  it by. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
async function formedOf(
  eyes: Eyes,
  { key, a, b }: C.PairAsked,
): Promise<{ readonly formed: Formed; readonly turned: boolean } | null> {
  if (KEYS_AWAITING_TEST.includes(key)) return null;
  const [one, other] = [eyes.named(a), eyes.named(b)];
  if (one === null || other === null) return null;
  if (eyes.words(one).words === null || eyes.words(other).words === null) return null;
  const formed = await formedBy(eyes, key, one, other);
  return formed === null ? null : { formed, turned: inOrder(one, other).turned };
}

// ---- what is judged ----

// canon:qtt0qv — The judgment sees only the two sides and their immediate context
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
async function judgedSide(stated: Stated, side: C.Side, role: C.SideRole | undefined): Promise<C.JudgedSide> {
  const { eyes } = stated;
  const document = eyes.documentOf(side);
  const date = document === null ? null : await stated.date(document);
  const kind = document === null ? null : stated.kind(document);
  const { words, inPart } = eyes.words(side);
  if (words === null) throw new TypeError("contradiction: a pair is judged of a side without words");
  return {
    side: askedOf(side),
    words,
    ...(date === null || isUnstated(date) ? {} : { date: dateText(date) }),
    ...(kind === null || isUnstated(kind) ? {} : { kind: kind.value }),
    ...(role === undefined ? {} : { role }),
    ...(inPart ? { inPart } : {}),
  };
}
// canon:8ghvb1 — Undetermined is a first-class answer
function throughWords(eyes: Eyes, { through }: Formed): Pick<C.PairToJudge, "through" | "throughInPart"> {
  if ("question" in through) return { through: eyes.question(through.question)?.words ?? null };
  if ("entity" in through) return { through: labelOf(eyes, through.entity) };
  const { words, inPart } = eyes.words(passageSide(through.passage.document, through.passage.address));
  return { through: words, ...(inPart ? { throughInPart: inPart } : {}) };
}

export async function toJudgeRun(
  state: ContradictionState,
  ctx: CallContext,
  { pairs }: { readonly pairs: readonly C.PairAsked[] },
): Answer<readonly (C.PairToJudge | null)[], ArgumentsMalformed | C.PairsOver> {
  if (pairs.length === 0 || pairs.length > PAIRS_MAX) return refuse("pairs_over");
  const eyes = new Eyes(state, ctx);
  const stated = new Stated(eyes);
  const answered: (C.PairToJudge | null)[] = [];
  for (const asked of pairs) {
    const found = await formedOf(eyes, asked);
    if (found === null) {
      answered.push(null);
      continue;
    }
    const { formed, turned } = found;
    const [a, b] = [
      await judgedSide(stated, formed.a, formed.roles?.a),
      await judgedSide(stated, formed.b, formed.roles?.b),
    ];
    answered.push({ key: formed.key, ...(turned ? { a: b, b: a } : { a, b }), ...throughWords(eyes, formed) });
  }
  return accept(answered);
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: ContradictionState,
  ctx: CallContext,
  { pairs }: { readonly pairs: readonly C.PairAsked[] },
): Answer<
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | C.PairsOver | C.PairUnformed | ForeignCode
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (pairs.length === 0 || pairs.length > PAIRS_MAX) return refuse("pairs_over");
  const eyes = new Eyes(state, ctx);
  for (const pair of pairs) if ((await formedOf(eyes, pair)) === null) return refuse("pair_unformed");
  const asked = await askForWork(state.given.work, ctx, JUDGMENT_WORK, { pairs }, null);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

// ---- a judgment held ----

/** The run a call is in, with the project it is over and whether that is hidden; `null` for a member's own. An id that
 *  names no project hides one. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function runOf(state: ContradictionState, ctx: CallContext) {
  if (ctx.run === null) return null;
  const { id, context } = ctx.run;
  const project = context.kind === "project" ? context.item : null;
  const hides = project !== null && (state.given.hidden(project)?.hidden ?? true);
  return { id, project, hides };
}

/** Keeps a member's word that a lead which could not be told does conflict, which makes it a duty; one dismissed is
 *  reopened first. It says whether anything was written. */
// canon:034d87 — Duty, in a contradiction
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
function sayTheyConflict(eyes: Eyes, tx: Transaction, one: Candidate, reason: string): void {
  const { state, ctx } = eyes;
  const standing = standingOf(eyes, one);
  if (standing.state === "dismissed" && standing.decided !== null) {
    keepAct(state, tx, ctx, one.id, { did: "reopened", wrote: { words: reason }, undoes: standing.decided.act });
    openToAll(tx, one);
  }
  const isUntold = isTeams(one.a) && isTeams(one.b) && standing.weight === "lead";
  if (!isUntold || standing.taken !== null || standing.state === "resolved") return;
  keepAct(state, tx, ctx, one.id, { did: "said_to_conflict", wrote: { words: reason } });
  openToAll(tx, one);
}

type JudgeRefused =
  | ArgumentsMalformed
  | CapabilityMissing
  | C.PairUnformed
  | C.LabelMisplaced
  | C.QuoteAbsent
  | C.TextMalformed
  | C.JudgeUntested;
type JudgmentHeld = ProposalHeld & { readonly candidate: C.CandidateId; readonly already: boolean };

// canon:2kffvd — Pairing and judging are separate
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function proposeRun(
  state: ContradictionState,
  ctx: CallContext,
  { proposal }: Proposed<C.JudgmentProposal>,
): Answer<JudgmentHeld, JudgeRefused> {
  const isMember = ctx.class === "interface";
  if (isMember && !state.given.contribute(ctx)) return refuse("capability_missing");
  const { pair, label, quoted } = proposal;
  const first = await formedOf(new Eyes(state, ctx), pair);
  if (first === null) return refuse("pair_unformed");
  const { formed, turned } = first;
  const { a, b } = formed;
  const areTeams = isTeams(a) && isTeams(b);
  if (label === "record" ? !areTeams : label === "world" && areTeams) return refuse("label_misplaced");
  const quotes = turned ? { a: quoted.b, b: quoted.a } : quoted;
  const done = state.transact(ctx, (tx): Judged<JudgmentHeld, JudgeRefused> => {
    const eyes = new Eyes(state, ctx);
    if (!eyes.isHeld(a) || !eyes.isHeld(b)) return refuse("pair_unformed");
    const at = { a: placeIn(eyes, a, quotes.a), b: placeIn(eyes, b, quotes.b) };
    const absent = (["a", "b"] as const).filter((name) => at[name] === null);
    if (at.a === null || at.b === null)
      return refuseOf(
        "quote_absent",
        absent.map((name) => (turned ? (name === "a" ? "b" : "a") : name)),
      );
    const reason = lineOf(proposal.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    if (!isTested(state, ctx, "judgment", formed.key)) return refuse("judge_untested");

    const over = candidatesOver(eyes, a, b);
    const { conflict } = over;
    // One that there is no conflict, given on text read in part, is given anew once all of it is read.
    // canon:8ghvb1 — Undetermined is a first-class answer
    const none = over.none?.inPart === true && !eyes.areInPart(a, b) ? null : over.none;
    const saysConflict = label !== "precision" && label !== "unrelated";
    if (conflict !== null && isMember && label === "record") sayTheyConflict(eyes, tx, conflict, reason);
    const held = conflict ?? (isMember && saysConflict ? null : none);
    if (held !== null) return accept({ proposal: held.proposal, candidate: held.id, already: true });
    const id = newProposalId(state.given.work);
    const run = runOf(state, ctx);
    const quoting = { a: at.a, b: at.b };
    const made = { a, b, joined: formed, label, machine: !isMember, reason, quoted: quoting, proposal: id, run };
    return accept({ proposal: id, candidate: raise(state, tx, ctx, made), already: false });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

/** Where words quoted stand in a side, word for word, or `null`. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
function placeIn(eyes: Eyes, side: C.Side, quote: string): readonly [number, number] | null {
  const from = quote.trim() === "" ? -1 : (eyes.words(side).words?.indexOf(quote) ?? -1);
  return from < 0 ? null : [from, from + quote.length];
}

// canon:njqjbe — Contradiction is something the system exists to find, drawn attention to and never "fixed"
// canon:kd939c — Tools are advisory, transparent and optional
export async function flagRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly a: C.SideAsked; readonly b: C.SideAsked; readonly reason: string },
): Answer<
  { readonly candidate: C.CandidateId; readonly already: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | C.SideUnknown | C.SidesOne | C.TextMalformed
> {
  const done = state.transact(
    ctx,
    (
      tx,
    ): Judged<
      { readonly candidate: C.CandidateId; readonly already: boolean },
      NotASession | CapabilityMissing | C.SideUnknown | C.SidesOne | C.TextMalformed
    > => {
      const refused = actRefused(state, ctx);
      if (refused !== null) return refuse(refused);
      const eyes = new Eyes(state, ctx);
      const [one, other] = [eyes.named(args.a), eyes.named(args.b)];
      const absent = [
        ...(one !== null && eyes.isHeld(one) ? [] : ["a"]),
        ...(other !== null && eyes.isHeld(other) ? [] : ["b"]),
      ];
      if (one === null || other === null || absent.length > 0) return refuseOf("side_unknown", absent);
      if (eyes.areOne(one, other)) return refuse("sides_one");
      const reason = lineOf(args.reason, TEXT_MAX.reason);
      if (reason === null) return refuse("text_malformed");
      const { a, b } = inOrder(one, other);
      const { conflict } = candidatesOver(eyes, a, b);
      if (conflict !== null) {
        sayTheyConflict(eyes, tx, conflict, reason);
        return accept({ candidate: conflict.id, already: true });
      }
      const flagged = { a, b, joined: null, label: null, machine: false, reason, quoted: null } as const;
      const candidate = raise(state, tx, ctx, { ...flagged, proposal: null, run: null });
      return accept({ candidate, already: false });
    },
  );
  if (done.ok) await arm(state.given.scheduler);
  return done;
}
