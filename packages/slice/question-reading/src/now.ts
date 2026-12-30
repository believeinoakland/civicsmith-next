// How a thing that a leg names stands with its owner now, and what became of it since the leg was written. Everything
// here answers at once, so that it can be read again within an open transaction; what must be waited for, an
// occurrence, is brought in.
import { outOfUseSince } from "@civicsmith/intake-capture";
import { citedFacts } from "@civicsmith/intake-text";
import { ownerOf, type Relationship, type RelationshipKindName, rederive } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory } from "@civicsmith/kernel-record";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type Content, contentNamed, OBSERVATION_ID, observationsNamed } from "@civicsmith/slice-content";
import { editionsOf, type FindingPublished, findingAt } from "@civicsmith/slice-publication";
import {
  actsHeld,
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  type TargetLimit,
  targetLimit,
} from "@civicsmith/slice-question-keeping";
import { gradeFactsOf, type StalePosition, staleSince } from "@civicsmith/substrate-analysis";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId, statesOf } from "@civicsmith/substrate-money";
import { type Norm, normOf, portionOf } from "@civicsmith/substrate-norms";
import {
  type EventOutside,
  type Obligation,
  type OccurrenceRead,
  obligationOf,
} from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { digestOf, isObject, must, orNull } from "./values.ts";

type Of<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;
type Calculated = Extract<ReturnType<typeof gradeFactsOf>, { readonly ok: true }>["value"];

/** How the thing stands, by its kind; `null` in the place of what its owner doesn't have, or can't give. */
export type Now =
  | {
      readonly kind: "content";
      readonly piece: Content | null;
      readonly out: Instant | null;
      readonly cleared: boolean;
      readonly taken: Instant | null;
    }
  | { readonly kind: "inquiry"; readonly question: HeldQuestion | null }
  | {
      readonly kind: "published_case";
      readonly found: FindingPublished | null;
      readonly editions: ReturnType<typeof editionsOf>;
    }
  | { readonly kind: "imported_finding"; readonly accepted: C.AcceptedFinding | null }
  | {
      readonly kind: "standard";
      readonly norm: Norm | null;
      /** The passages of the text a leg rests on: the portion's own, or all of the norm's. */
      readonly text: readonly CitedPassage[] | null;
      readonly successor: Norm | null;
    }
  | { readonly kind: "calculation"; readonly computed: Calculated | null }
  | { readonly kind: "occurrence"; readonly obligation: Obligation | null }
  | { readonly kind: "derived_connection"; readonly derived: Relationship | null };

const isObservation = (id: string): boolean => parseId(OBSERVATION_ID, id).ok;

export function nowOf(state: State, target: LegTarget): Now {
  const { given, whole } = state;
  switch (target.kind) {
    case "content": {
      const [piece = null] = contentNamed(given.contents, whole, [target]);
      if (isObservation(target.document)) {
        const [account = null] = observationsNamed(given.contents, whole, [target.document]);
        return { kind: "content", piece, out: null, cleared: false, taken: account?.withdrawn?.at ?? null };
      }
      const out = orNull(outOfUseSince(given.capturing, whole, target.document));
      const facts = piece?.earlierSince ? citedFacts(given.text, target.document) : null;
      return { kind: "content", piece, out, cleared: facts !== null && !facts.ok, taken: null };
    }
    case "inquiry":
      return { kind: "inquiry", question: orNull(heldQuestion(given.held, whole, target.inquiry)) };
    case "published_case": {
      const at = { case: target.case, edition: target.edition };
      const found = orNull(findingAt(given.publication, at, target.finding));
      return { kind: "published_case", found, editions: found ? editionsOf(given.publication, target.case) : [] };
    }
    case "imported_finding":
      return { kind: "imported_finding", accepted: state.accepted?.(target) ?? null };
    case "standard": {
      const norm = orNull(normOf(given.norms, whole, target.norm));
      const held = norm?.held.state === "text" ? norm.held.text : null;
      const portion =
        target.portion === null ? null : orNull(portionOf(given.norms, whole, target.norm, target.portion));
      const text = target.portion === null ? held : portion && [portion.passage];
      const next = norm?.supersededBy ?? null;
      return {
        kind: "standard",
        norm,
        text,
        successor: next && orNull(normOf(given.norms, whole, next)),
      };
    }
    case "calculation":
      return { kind: "calculation", computed: orNull(gradeFactsOf(given.analysis, whole, target.calculation)) };
    case "occurrence": {
      // The day only settles whether it is in force then, which nothing here asks.
      const day = state.instant().slice(0, 10);
      return {
        kind: "occurrence",
        obligation: orNull(obligationOf(given.obligations, whole, target.obligation, day)),
      };
    }
    case "derived_connection":
      return { kind: "derived_connection", derived: derivedAgain(state, target) };
  }
}

/** The connection as its method derives it now, or `null` where it derives none, or not the one the leg names. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function derivedAgain(state: State, target: Of<"derived_connection">): Relationship | null {
  const kind = target.relationship as RelationshipKindName;
  const owner = ownerOf(state.given.dimensions, kind);
  if (owner === null) return null;
  const { from, to, method, asOf } = target;
  const again = orNull(
    rederive(state.given.dimensions, state.whole, owner, { kind, from, to, derivation: { method, asOf } }),
  );
  return again !== null && again.id === target.id ? again : null;
}

/** The ids by which the record knows what a target names. */
export function namedBy(target: LegTarget): readonly Id<string>[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.from, target.to];
  }
}

// ---- to whom it is limited ----

/** To whom the thing is limited, an occurrence to those who may see both its obligation and the event that started it:
 *  that both are needed is what a connection between the two is judged by. */
export function limitOf(state: State, target: LegTarget, startedBy: Id<string> | null): TargetLimit {
  if (target.kind !== "occurrence" || startedBy === null) return targetLimit(state.given.held, target);
  const own = targetLimit(state.given.held, target);
  const both: LegTarget = {
    kind: "derived_connection",
    id: target.occurrence,
    relationship: "started_by",
    from: target.obligation,
    to: startedBy,
    method: "started_by",
    asOf: "",
  };
  return own === "purged" ? own : targetLimit(state.given.held, both);
}
/** Whether everybody who may see a question may see a thing: a question limited to several projects is seen by the
 *  members of each. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export const reaches = (limit: TargetLimit, question: readonly Id<string>[] | null): boolean =>
  limit === null || (limit !== "purged" && question !== null && question.every((project) => limit.includes(project)));

// ---- what became of it ----

/** What a condition does to what the leg counts for: `none` leaves it as its owner's facts have it; `undetermined`;
 *  `nothing`, a letter stated on it included; and `stated`, that a D stated on connection alone still counts. */
type Weight = "none" | "undetermined" | "nothing" | "stated";
/** Each condition and what the leg then counts for. A thing `gone` counts for nothing where it is a passage, since its
 *  letter was its own, and is undetermined where it is anything else. */
export const CONDITIONS: Readonly<Record<C.LegConditionCode, Weight>> = Object.freeze({
  out_of_use: "stated",
  read_again: "none",
  text_cleared: "none",
  account_withdrawn: "nothing",
  gone: "nothing",
  set_aside: "none",
  reopened: "none",
  concluded_anew: "none",
  superseded: "none",
  edition_withdrawn: "none",
  acceptance_ended: "undetermined",
  norm_superseded: "none",
  obligation_revised: "none",
  obligation_withdrawn: "undetermined",
  occurrence_moved: "none",
  stale: "none",
  underived: "undetermined",
});
export const weightOf = (kind: LegTarget["kind"], what: C.LegConditionCode): Weight =>
  what === "gone" && kind !== "content" ? "undetermined" : CONDITIONS[what];

/** A condition, with what would be told by it that a call may not see: a later norm; or the amounts by which it is told
 *  whether an event sets a duty running. */
export type Raised = C.LegCondition & { readonly tells: readonly (Id<"STD"> | MoneyFactId)[] };

/** What a later reading is compared with, in `LegStood.compared`: each move known as the leg was written; and of what is
 *  told only by how it stood, that. Digests, numbers, codes and ids alone. */
type Compared = {
  readonly moves: readonly string[];
  /** The digest of the account a question's own conclusion stood on. */
  readonly concluded?: string | null;
  /** The version an obligation was at, and how the occurrence stood. */
  readonly version?: number;
  readonly state?: string | null;
  /** The amounts and limits it stood so by. */
  readonly amounts?: readonly MoneyFactId[];
  /** The newest edition of the case. */
  readonly newest?: number;
  /** When it was so known, in milliseconds, of a calculation: a leg changed where it stands has a later day of its own. */
  readonly known?: number;
};
const comparedOf = (value: JsonValue | undefined): Compared | null =>
  isObject(value) && Array.isArray(value.moves) ? (value as unknown as Compared) : null;

/** What an occurrence was read as: `null` where nobody waited for it. One whose event lies outside its duty's limits by
 *  what the amounts say now is none, and is told by those amounts. */
export type OccurrenceNow = OccurrenceRead | Pick<EventOutside, "heldAgainst"> | "unknown" | "unread" | null;
export const isRead = (occurrence: OccurrenceNow): occurrence is OccurrenceRead =>
  occurrence !== null && typeof occurrence === "object" && "occurrence" in occurrence;
/** Whether the record derives no such occurrence. */
export const isNone = (occurrence: OccurrenceNow): boolean =>
  occurrence === "unknown" || (occurrence !== null && typeof occurrence === "object" && "heldAgainst" in occurrence);
/** The amounts by which it is told whether an occurrence's event lies within the limits of its duty, and those limits,
 *  each with every state of its figure; none where its duty states no limits. */
export function amountsOf(state: State, now: Now, occurrence: OccurrenceNow): readonly MoneyFactId[] {
  const facts = isRead(occurrence)
    ? occurrence.occurrence.derivation.heldAgainst?.facts
    : occurrence !== null && typeof occurrence === "object"
      ? occurrence.heldAgainst
      : undefined;
  const trigger = now.kind === "occurrence" ? now.obligation?.fields.trigger : undefined;
  if (facts === undefined || trigger?.kind !== "event") return [];
  const { from = null, upTo = null } = trigger.onlyWhere ?? {};
  const limits = [from, upTo].flatMap((one) => (one === null ? [] : [one.limit]));
  const states = statesOf(state.given.money, state.whole, limits).held.flatMap((one) => one?.states ?? []);
  return [...new Set([...facts, ...limits, ...states.map(({ fact }) => fact)])];
}

/** Which move of a thing a condition tells of: a digest, so nothing may go into it that a call it is told to can't see. */
const moveOf = (what: C.LegConditionCode, target: LegTarget, by: string | number | null): C.LegMove =>
  digestOf(what, JSON.stringify(target), by) as C.LegMove;

/** Every move its owner tells of the thing, whoever asks, against what it is compared with: `null` for how it stands to be
 *  compared with later. That a calculation went stale is none: it is so to each from another day (`staleTold`). */
function movesOf(
  state: State,
  target: LegTarget,
  now: Now,
  occurrence: OccurrenceNow,
  before: Compared | null,
): readonly Raised[] {
  const raised: Raised[] = [];
  const raise = (
    what: C.LegConditionCode,
    since: Instant | null,
    by: string | number | null,
    tells: Raised["tells"] = [],
  ) => raised.push({ what, since, move: moveOf(what, target, by), tells });
  const gone = (bundle: Id<string> | null, tells: Raised["tells"] = []) => {
    const since = bundle === null ? null : deletedAt(state, bundle);
    raise("gone", since, since, tells);
  };
  switch (now.kind) {
    case "content": {
      if (now.piece === null) gone((target as Of<"content">).document);
      else {
        if (now.out !== null) raise("out_of_use", now.out, now.out);
        // canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
        const earlier = now.piece.earlierSince;
        if (earlier !== null) raise(now.cleared ? "text_cleared" : "read_again", earlier, earlier);
        if (now.piece.withdrawn) raise("account_withdrawn", now.taken, now.taken);
      }
      return raised;
    }
    case "inquiry": {
      const { question } = now;
      const { inquiry } = target as Of<"inquiry">;
      if (question === null) gone(inquiry);
      else {
        const { aside, conclusion, state: stands } = question;
        if (stands === "deferred" || stands === "dismissed") raise("set_aside", aside?.at ?? null, aside?.at ?? null);
        // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
        if (stands === "divided") {
          // Dividing it took its conclusion, and nobody reopened it.
          const at = actAt(state, question, "divided");
          raise("set_aside", at, at);
        } else if (before?.concluded && conclusion === null) {
          const at = actAt(state, question, "reopened");
          raise("reopened", at, at);
        } else if (before?.concluded && conclusion !== null && conclusion.digest !== before.concluded)
          raise("concluded_anew", conclusion.at, conclusion.at);
      }
      return raised;
    }
    case "published_case": {
      if (now.found === null) gone(null);
      else {
        // canon:t5sg25 — A citation names an edition, and is never silently redirected
        const { edition } = target as Of<"published_case">;
        const known = Math.max(edition, before?.newest ?? edition);
        const next = now.editions.find((one) => one.edition > known);
        if (next !== undefined) raise("superseded", next.publishedAt, now.editions.at(-1)?.edition ?? next.edition);
        const stamp = now.found.standing.stamps.find((one) => one.is === "withdrawn");
        if (now.found.standing.withdrawn) raise("edition_withdrawn", stamp?.at ?? null, stamp?.at ?? null);
      }
      return raised;
    }
    case "imported_finding":
      if (now.accepted === null) gone(null);
      else if (!now.accepted.inForce) raise("acceptance_ended", now.accepted.since, now.accepted.since);
      return raised;
    case "standard": {
      if (now.text === null) gone(now.norm === null ? (target as Of<"standard">).norm : null);
      else if (now.successor !== null) raise("norm_superseded", now.successor.at, now.successor.id, [now.successor.id]);
      return raised;
    }
    case "calculation": {
      if (now.computed === null) gone(null);
      return raised;
    }
    case "occurrence": {
      const { obligation } = now;
      // One that went or was withdrawn since would be told of by the move too. What is held no more tells nothing.
      const stoodBy = (before?.amounts ?? []).filter((one) => factOf(state.given.money, state.whole, one).ok);
      const amounts = [...stoodBy, ...amountsOf(state, now, occurrence)];
      if (obligation === null) gone(null);
      else if (isNone(occurrence)) gone(null, amounts);
      if (obligation === null) return raised;
      if (obligation.withdrawn !== null)
        raise("obligation_withdrawn", obligation.withdrawn.at, obligation.withdrawn.at);
      if (before?.version !== undefined && obligation.version > before.version) {
        const revised = obligation.versions.find((one) => one.version === obligation.version);
        raise("obligation_revised", revised?.at ?? null, obligation.version);
      }
      if (before?.state && isRead(occurrence)) {
        const { state: stands, transitions } = occurrence.occurrence;
        const last = transitions.at(-1);
        const at = last?.state === stands ? last.at : null;
        if (stands !== before.state) raise("occurrence_moved", at, at ?? stands, amounts);
      }
      return raised;
    }
    case "derived_connection":
      if (now.derived === null) raise("underived", null, null);
      return raised;
  }
}

/** What a later reading of the thing is compared with, as it stands now. Of an occurrence nobody waited for, how it
 *  stood stays as it was last known. */
export function compare(
  state: State,
  target: LegTarget,
  now: Now,
  occurrence: OccurrenceNow,
  stood?: JsonValue,
): JsonValue {
  const moves = movesOf(state, target, now, occurrence, null).map((one) => one.move);
  const compared: Compared =
    now.kind === "inquiry"
      ? { moves, concluded: now.question?.conclusion?.digest ?? null }
      : now.kind === "published_case"
        ? { moves, newest: now.editions.at(-1)?.edition ?? 0 }
        : now.kind === "occurrence"
          ? {
              moves,
              version: now.obligation?.version ?? 0,
              state: isRead(occurrence) ? occurrence.occurrence.state : (comparedOf(stood)?.state ?? null),
              amounts: isRead(occurrence) ? amountsOf(state, now, occurrence) : (comparedOf(stood)?.amounts ?? []),
            }
          : now.kind === "calculation"
            ? { moves, known: state.given.clock.now() }
            : { moves };
  return compared as unknown as JsonValue;
}

/** What became of the thing since the leg was written. What stood so already is no condition. Of a leg older than that
 *  is kept, what its owner dates after the leg is told, and what says how the thing is now. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export function raisedOn(
  state: State,
  leg: { readonly target: LegTarget; readonly at: Instant; readonly stood: { readonly compared: JsonValue } | null },
  now: Now,
  occurrence: OccurrenceNow,
): readonly Raised[] {
  const before = comparedOf(leg.stood?.compared);
  const moves = movesOf(state, leg.target, now, occurrence, before);
  return before === null
    ? moves.filter((one) =>
        one.since === null ? one.what === "gone" || one.what === "underived" : later(one.since, leg.at),
      )
    : moves.filter((one) => !before.moves.includes(one.move));
}
const later = (one: Instant, than: Instant): boolean => Date.parse(one) > Date.parse(than);

/** Since when, in milliseconds, what became of a calculation is told on a leg: since what it names was judged, though the
 *  leg was changed after that. Of a leg from before that was kept, whatever is so where nothing was known then, and else
 *  what is so since the leg's own day. */
function knownFrom({ at, stood }: Pick<HeldLeg, "at" | "stood">): number {
  const before = comparedOf(stood?.compared);
  return before?.known ?? (before?.moves.length === 0 ? 0 : Date.parse(at));
}
/** That the calculation a leg names went stale to this call since the leg cited it: by papers that it may see, and
 *  with the day on which it did for it. So it is asked for each call, and compared by its day, never with what stood for
 *  the whole record: nobody is told that it is so for others only. No letter turns on it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export function staleTold(
  state: State,
  ctx: CallContext,
  leg: Pick<HeldLeg, "target" | "at" | "stood">,
): readonly C.LegCondition[] {
  const { target } = leg;
  if (target.kind !== "calculation") return [];
  const read = orNull(gradeFactsOf(state.given.analysis, ctx, target.calculation));
  const since = read?.status === "stale" ? staleAt(state, ctx, target.calculation) : null;
  if (since === null || Date.parse(since) <= knownFrom(leg)) return [];
  return [{ what: "stale", since, move: moveOf("stale", target, since) }];
}

// ---- when it moved, where its owner says so apart ----

/** When a bundle was deleted, by the record's history of it. */
function deletedAt(state: State, bundle: Id<string>): Instant | null {
  const history = orNull(bundleHistory(state.given.record, state.whole, bundle, 0, 1));
  return history?.deletion?.at ?? null;
}
const ACTS = 200;
function actAt(state: State, question: HeldQuestion, did: ReturnType<typeof actsHeld>[number]["did"]): Instant | null {
  for (let after: number | null = null; ; ) {
    const acts = actsHeld(state.given.held, question.id, after, ACTS);
    const found = acts.find((one) => one.did === did);
    if (found !== undefined) return found.at;
    const last = acts.at(-1);
    if (last === undefined || acts.length < ACTS) return null;
    after = last.place;
  }
}
const STALE = 500;
type StalePage = Extract<ReturnType<typeof staleSince>, { readonly ok: true }>["value"];
/** Since when a calculation is stale to a call. */
function staleAt(state: State, ctx: CallContext, calculation: Id<"CALC">): Instant | null {
  let found: Instant | null = null;
  for (let after: StalePosition | null = null; ; ) {
    const page: StalePage = must(staleSince(state.given.analysis, ctx, after, STALE), "a page of what went stale");
    for (const one of page.items) if (one.calculation === calculation) found = one.at;
    if (page.items.length < STALE || page.next === null) return found;
    after = page.next;
  }
}
