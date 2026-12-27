// How a determination stands: worked out at each read, from what is held now and what was pinned at the last look,
// whoever asks. Nothing here is stored.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { officesReadFor } from "@civicsmith/substrate-organisations";
import { eventDateHeld, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { answersPinned, heldFor, isBroken } from "./answers.ts";
import type { Eyes } from "./eyes.ts";
import { figureName, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
import { type Force, forceOf } from "./forces.ts";
import type { Cause, StandingOf, StandingShown, StoodNow } from "./forms.ts";
import { goneFacts } from "./gone.ts";
import { type Grounds, groundsOf } from "./grounds.ts";
import { type DeterminationKept, latestLook, type Pinned, restsAt, type StoodWhat, supersededBy } from "./kept.ts";
import { type Mark, mark } from "./moves.ts";
import { actDay, type Bound, boundBy, type Naming, namingOf, normThenWhole, versionsIn } from "./norms.ts";
import type { QuestionPin } from "./questions.ts";
import { isOurs, normKey } from "./spelling.ts";
import type { State } from "./state.ts";

// ---- what stood at a look ----

/** What is pinned of a norm: what its owners' answers name, `null` where they couldn't be asked; how far the feeds went
 *  that tell what these turn on; what it turned on whether it was in force, and whether another version that the answer
 *  names was; what it turned on whether it bound the office; by what a change of it is told later (`grounds.ts`); how
 *  many offices had been read in the office's place by then; and the adoptions and impositions that were gone by then
 *  though no feed told it (`gone.ts`). It holds ids alone and no day, since a document that states one may go. */
// canon:2fvj3r — Expunging
export type NormPin = {
  readonly named: Naming | null;
  readonly mark: Mark;
  readonly forces: readonly Force[];
  readonly bound: Bound;
  readonly grounds: Grounds;
  readonly offices: number;
  readonly gone: readonly string[];
};
const officesRead = (state: State, office: string): readonly EntityId[] =>
  officesReadFor(state.given.organisations, office as EntityId);
const jsonOf = (pin: NormPin | QuestionPin): string => canonicalJson(pin as unknown as JsonValue);
export const pinIn = <T extends NormPin | QuestionPin>(pin: string): T => JSON.parse(pin) as T;

/** An event's participants, as they are compared: who and as what. */
export const tookPart = (
  participants: readonly { readonly entity: string; readonly role: string }[],
): readonly string[] => [...new Set(participants.map(({ entity, role }) => `${role} ${entity}`))].sort();
/** When an event happened and who took part as what, for a stamp. It is kept nowhere. */
export function eventReads(state: State, event: string): readonly unknown[] {
  const read = eventOf(state.given.time, state.given.whole(), event);
  return [eventDateHeld(state.given.time, event), read.ok ? tookPart(read.value.participants) : []];
}

export const stoodNow: StoodNow = (eyes, tx, stated, rests, questions) => {
  const { state } = eyes;
  const day = actDay(state, stated.event);
  const offices = officesRead(state, stated.office).length;
  const marked = mark(state, tx);
  const figures = stated.norms.flatMap(({ rows }) =>
    rows.flatMap(({ did }) => (did !== null && "calculation" in did ? [{ calculation: did.calculation }] : [])),
  );
  return [
    ...stated.norms.map((one) => {
      const then = normThenWhole(state, stated, one);
      const named = then === null ? null : namingOf(then);
      const forces = [one.norm, ...versionsIn(one, named === null ? [] : [named]).others].map((version) =>
        forceOf(state, version, one.portion, day),
      );
      const bound = boundBy(state, one, stated, day);
      const grounds = groundsOf(state, state.given.whole(), one, stated.office);
      const leads = [...new Set(grounds.grounds.map(({ lead }) => lead))];
      const gone = goneFacts(state, stated.office, leads).map(({ thing }) => thing);
      return {
        what: "norm" as const,
        name: normKey(one.norm, one.portion),
        pin: jsonOf({ named, mark: marked, forces, bound, grounds, offices, gone }),
      };
    }),
    ...answersPinned(state, eyes.ctx, stated, stated.norms),
    ...figures.map((from) => ({ what: "figure" as const, name: figureName(from), pin: figurePin(state, from) })),
    ...rests.filter(isOurs).map(({ finding }) => ({
      what: "question" as const,
      name: finding,
      pin: jsonOf(questions.pinOf(eyes, finding)),
    })),
  ];
};

/** What stood of one thing at the latest look, or `null` for nothing. */
export const pinOf = (pins: readonly Pinned[], what: StoodWhat, name: string): string | null =>
  pins.find((one) => one.what === what && one.name === name)?.pin ?? null;

// ---- how it stands ----

/** The states of a determination, the first that fits: the table of the contract's head. */
const STATES = Object.freeze({
  superseded: (state: State, kept: DeterminationKept) => {
    const by = supersededBy(state, kept.determination);
    return by === null ? null : ({ is: "superseded", by } as const);
  },
  undetermined: (state: State, kept: DeterminationKept) => {
    const rests = restsAt(state, latestLook(state, kept.determination).act);
    const causes: readonly Cause[] = rests.flatMap(({ pin }) => {
      const { named, because } = findingNow(state, pin);
      return because.map((one) => ({ because: one, finding: named }));
    });
    return causes.length === 0 ? null : ({ is: "undetermined", causes } as const);
  },
  live: () => ({ is: "live" }) as const,
});
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:8ghvb1 — Undetermined is a first-class answer
export const standingOf: StandingOf = (state, kept) =>
  STATES.superseded(state, kept) ?? STATES.undetermined(state, kept) ?? STATES.live();

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:cyhzyr — Matter
/** The causes that the eyes may be told of, each once. */
export const causesTold = (eyes: Eyes, causes: readonly Cause[]): readonly C.Unsettled[] => [
  ...new Set(
    causes
      .filter(({ finding }) => eyes.sees(isOurs(finding) ? finding.finding : finding.work))
      .map(({ because }) => because),
  ),
];
export const standingShown: StandingShown = ({ eyes }, kept) => {
  const stands = standingOf(eyes.state, kept);
  if (stands.is !== "undetermined") return stands;
  // That it reads undetermined is one answer for everybody, and so is why: what is named is a finding that the
  // determination shows to whoever sees it, and never what moved it.
  return { is: "undetermined", because: causesTold(eyes, stands.causes) };
};

// ---- a breach ----

/** Whether a determination states now that the office didn't follow a norm. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
export function breachStandsOf(state: State, kept: DeterminationKept, within: CallContext | null): C.BreachStands {
  const { is } = standingOf(state, kept);
  if (is !== "live") return { is };
  const held = heldFor(state, kept, kept.norms, within);
  const norms = kept.norms.filter((_, at) => isBroken(held[at]?.reads)).map(({ norm, portion }) => ({ norm, portion }));
  return norms.length === 0 ? { is: "no_breach" } : { is: "live", norms };
}
