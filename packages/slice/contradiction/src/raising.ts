// How two sides stand to each other for whoever puts them side by side, and the raising of a candidate over them, in the
// transaction of `slice/contradiction-acts`.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aboutRead, isOf } from "./about.ts";
import { candidatesOver, type Joining, type Stretch, seesSides, seesThrough } from "./candidate.ts";
import { mayGiveNone, noConflictOf, tellingTo } from "./free-words.ts";
import { MARKED_MAX, TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse, textRead } from "./outcome.ts";
import { Stated } from "./shown.ts";
import { inOrder, isTeams } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, runOf } from "./state.ts";
import { refuseSides } from "./told.ts";
import { raise } from "./write.ts";

const NAMES = ["a", "b"] as const;

/** Throws where more is asked at once than the contract allows, which only this package's own user can do. */
function within(count: number): void {
  if (count > MARKED_MAX) throw new TypeError("contradiction: more sides were asked about than one asking takes");
}

// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
export async function sidesShown(
  acting: C.CandidatesHold,
  ctx: CallContext,
  sides: readonly C.Side[],
): Promise<readonly (C.SideShown | null)[]> {
  within(sides.length);
  const stated = new Stated(new Eyes(ContradictionState.holding(acting), ctx));
  const shown: (C.SideShown | null)[] = [];
  for (const side of sides) shown.push(stated.eyes.sees(side) ? await stated.side(side) : null);
  return shown;
}

/** Whether something joins two sides now, as the call may be told: it sees what does, and an entity joins two passages by
 *  what both documents name to it, by no naming that is disputed or stale. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
const joins = (eyes: Eyes, through: Joining["through"], a: C.Side, b: C.Side): boolean =>
  seesThrough(eyes, through) &&
  (!("entity" in through && "passage" in a && "passage" in b) ||
    [a, b].every(({ passage }) => eyes.concerned(passage.document).some((one) => one === through.entity)));

// canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
export function pairsStanding(
  acting: C.CandidatesHold,
  ctx: CallContext,
  about: C.AboutAsked | null,
  forAnyone = false,
): ReturnType<typeof C.pairsStanding> {
  const state = ContradictionState.holding(acting);
  const eyes = new Eyes(state, ctx, forAnyone);
  const read = aboutRead(eyes, about);
  if (!read.ok) return refuse("about_unknown");
  return accept((pairs) => {
    within(pairs.length);
    const tells = tellingTo(eyes);
    return pairs.map(({ a: one, b: other, through: joined }): C.PairStanding | null => {
      const [a, b] = [eyes.named(one), eyes.named(other)];
      if (a === null || b === null || !eyes.isHeld(a) || !eyes.isHeld(b) || eyes.areOne(a, b)) return null;
      // A rule whose words are kept is, to a caller that is no member, one not held; and of a pair kept by what the call
      // doesn't see, nothing may say why.
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const kept = eyes.keptOver(a, b);
      if (eyes.isKeptRule(a) || eyes.isKeptRule(b) || kept === "unseen") return null;
      const through = joined as Joining["through"] | null;
      if (through !== null && !joins(eyes, through, a, b)) return null;
      if (!isOf(eyes, read.value, { a, b, through })) return null;
      const { conflict, none } = candidatesOver(eyes, a, b);
      return {
        a,
        b,
        turned: inOrder(a, b).turned,
        candidate: conflict?.id ?? null,
        noConflict: none === null ? null : noConflictOf(tells, none),
        ...(kept === "seen" && { membersOnly: true }),
      };
    });
  });
}

/** Where words quoted stand in a side, word for word, or `null`. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
function placeIn(eyes: Eyes, side: C.Side, quote: string): Stretch | null {
  const from = quote.trim() === "" ? -1 : (eyes.words(side).words?.indexOf(quote) ?? -1);
  return from < 0 ? null : [from, from + quote.length, sha256(quote)];
}

type Raised = Extract<ReturnType<typeof C.raiseCandidate>, { readonly ok: true }>["value"];
// canon:y69pab — A candidate is append-only
// canon:2kffvd — Pairing and judging are separate
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export function raiseCandidate(
  acting: C.CandidatesHold,
  tx: Transaction,
  ctx: CallContext,
  raised: Parameters<typeof C.raiseCandidate>[3],
): Judged<Raised, C.SideUnknown | C.SidesOne | C.QuoteAbsent | C.TextMalformed> {
  const state = ContradictionState.holding(acting);
  const eyes = new Eyes(state, ctx);
  const sides = { a: eyes.named(raised.a), b: eyes.named(raised.b) };
  const { a: one, b: other } = sides;
  const absent = NAMES.filter((name) => {
    const side = sides[name];
    return side === null || !eyes.isHeld(side);
  });
  if (one === null || other === null || absent.length > 0) return refuseSides("side_unknown", absent);
  const kept = eyes.keptOver(one, other);
  if (kept === "unseen") return refuseSides("side_unknown", NAMES);
  if (eyes.areOne(one, other)) return refuse("sides_one");

  const { joined, judged } = raised;
  const areTeams = isTeams(one) && isTeams(other);
  // canon:wb1wff — The two real cases share a detector, never an obligation
  if (judged !== null && (judged.label === "record" ? !areTeams : judged.label === "world" && areTeams))
    throw new TypeError("contradiction: a judgment was kept under a label that two such sides cannot have");
  // What joined the two was asked before the judgment was waited for: a passage of a file that gave way since joins none.
  if (joined !== null && !seesThrough(eyes, joined.through as Joining["through"]))
    return refuseSides("side_unknown", NAMES);
  const quoted =
    judged === null ? null : { a: placeIn(eyes, one, judged.quoted.a), b: placeIn(eyes, other, judged.quoted.b) };
  const missing = quoted === null ? [] : NAMES.filter((name) => quoted[name] === null);
  if (missing.length > 0) return refuseSides("quote_absent", missing);
  const reason = mayGiveNone(eyes, raised.reason) ? accept("") : textRead("reason", raised.reason, TEXT_MAX.reason);
  if (!reason.ok) return reason;

  const { a, b, turned } = inOrder(one, other);
  const isMember = ctx.class === "interface";
  const label = judged?.label ?? null;
  const over = candidatesOver(eyes, a, b, seesSides);
  // Whether one was there already isn't told where none of it is.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const untold =
    kept === "seen" ? { candidate: null, proposal: null, already: null, membersOnly: true as const } : null;
  // A judgment that there is no conflict, given on text read in part, is given anew once all of it is read.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const none = over.none?.inPart === true && !eyes.areInPart(a, b) ? null : over.none;
  const saysConflict = label !== "precision" && label !== "unrelated";
  const held = over.conflict ?? (isMember && saysConflict ? null : none);
  if (held !== null) return accept(untold ?? { candidate: held.id, proposal: held.proposal, already: true });

  const turn = <T>(two: { readonly a: T; readonly b: T }) => (turned ? { a: two.b, b: two.a } : two);
  const places = quoted === null || quoted.a === null || quoted.b === null ? null : { a: quoted.a, b: quoted.b };
  const joining: Joining | null =
    joined === null
      ? null
      : { key: joined.key, through: joined.through, roles: joined.roles === null ? null : turn(joined.roles) };
  const proposal = judged?.proposal ?? null;
  const candidate = raise(state, state.join(tx), ctx, {
    a,
    b,
    joined: joining,
    label,
    machine: !isMember,
    reason: reason.value,
    quoted: places === null ? null : turn(places),
    proposal,
    run: runOf(state, ctx),
  });
  return accept(untold ?? { candidate, proposal, already: false });
}
