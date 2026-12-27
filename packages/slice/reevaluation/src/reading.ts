// What moved under a question: every cause of it, worked out from everything it rests on, one step down. All that this
// package answers of a cause, and all that its consumer keeps, is told from what `lookAt` returns, and what the call may
// not be told of leaves by `isTold`, there and nowhere else.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { purgedBundle } from "@civicsmith/kernel-record";
import {
  type FrozenStrength,
  freezeStrength,
  GRADING_VERSION,
  gradeFinding,
  type LegTarget,
} from "@civicsmith/slice-basis";
import { MARKED_MAX, type SideRestedOn, tensionsOn } from "@civicsmith/slice-contradiction";
import { type FilingId, readFiling } from "@civicsmith/slice-docket";
import { type ImportedEditionId, movesOf } from "@civicsmith/slice-import";
import { type Question, questionOf } from "@civicsmith/slice-inquiry";
import { type EditionRef, editionStanding } from "@civicsmith/slice-public-docket";
import type { FindingPublished } from "@civicsmith/slice-publication";
import {
  type BasisHeld,
  type Chain,
  chainOf,
  type FlagStamp,
  flagOf,
  type LegCondition,
  type LegConditionCode,
} from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { basesOf, legsOf } from "./bases.ts";
import { causeId, isNewer, mayWeaken } from "./causes.ts";
import { type AllClosings, closingsOf } from "./closed.ts";
import { seesBoth, thingOfConflict, undisclosedIn, unseenOn } from "./conflicts.ts";
import { editionsNow, editionsOf, readsNow, signedAt } from "./editions.ts";
import { type EventKey, eventKey, flagRead } from "./events.ts";
import { openFlags } from "./flags.ts";
import { Gathered, type HeldCause, held, type LegHeld, newestFirst, thingOf } from "./found.ts";
import { actsSince, contestsOf } from "./heard.ts";
import { actedAt, heldBackAtLastLook, metSince, seenByNobody, timesMet } from "./met.ts";
import { isOwnSession, takesPart } from "./sight.ts";
import type { State } from "./state.ts";
import { AXES, fallNow, fallsKept, isWeaker, type KeptFalls, type StrengthRead, strongestOf } from "./strengths.ts";
import { accept, isAfter, latestOf, refuse } from "./values.ts";

/** Something that couldn't be read: a leg, by the version it is in; or a published edition, by the version it pins. */
export type HeldUnread =
  | { readonly of: "leg"; readonly leg: LegHeld }
  | { readonly of: "edition"; readonly edition: EditionRef; readonly about: string | null };

export type Look = {
  readonly question: Question;
  readonly bases: readonly BasisHeld[];
  readonly legs: readonly LegHeld[];
  /** Every cause that stands and no act has closed, the newest first, whether or not the call may be told of it. */
  readonly causes: readonly HeldCause[];
  readonly unread: readonly HeldUnread[];
  readonly closings: AllClosings;
  /** The record's flag, with each event and the cause whose closing answers it. */
  readonly flag: {
    readonly stamp: FlagStamp;
    readonly events: readonly { readonly key: EventKey; readonly by: C.CauseId | null }[];
    /** For the consumer: the events that not even it is told of, since everything they happened to was purged. */
    readonly nobodys: readonly EventKey[];
  } | null;
  /** Every strength it is held against, for its falls to be counted by. */
  readonly strengths: readonly StrengthRead[];
  /** Whether what moved beneath it is its own to look at first: a cause stands on it by which it may read weaker, newer
   *  than the last act of a member there, or will once a question beneath was looked at. */
  readonly heldBack: boolean;
  /** Every side found wrong and every conflict not disclosed, closed or not, that may still be told by the code for it
   *  that ends in `_unseen` to whoever sees one side. */
  readonly unseen: readonly HeldCause[];
};

/** The conditions of a leg that are causes as they are, by the code each is told by; the others are told otherwise. */
const AS_THEY_ARE: Readonly<Record<LegConditionCode, C.CauseCode | null>> = {
  set_aside: "set_aside",
  reopened: "reopened",
  concluded_anew: "concluded_anew",
  out_of_use: "out_of_use",
  gone: "gone",
  account_withdrawn: "account_withdrawn",
  norm_superseded: "norm_superseded",
  acceptance_ended: "acceptance_ended",
  obligation_revised: "obligation_revised",
  obligation_withdrawn: "obligation_withdrawn",
  occurrence_moved: "occurrence_moved",
  stale: "calculation_stale",
  underived: "underived",
  superseded: "later_edition",
  edition_withdrawn: "edition_withdrawn",
  // The leg counts as it was cited, and `slice/citing` tells whoever cited it.
  read_again: null,
  text_cleared: null,
};

/** The conditions of a thing that legs on several of its parts share, as two passages of one document do. `LegMove` is one
 *  leg's, and may differ from part to part where the thing moved once. */
const OF_THE_WHOLE: ReadonlySet<C.CauseCode> = new Set([
  "out_of_use",
  "gone",
  "account_withdrawn",
  "norm_superseded",
  "edition_withdrawn",
  "obligation_revised",
  "obligation_withdrawn",
]);
/** Those of them that happen once and are never undone. */
const ONCE: ReadonlySet<C.CauseCode> = new Set(["gone", "edition_withdrawn"]);
/** Which move of a thing a condition tells of, the same for every leg it is reached through. */
const moveOf = (code: C.CauseCode, since: Instant | null, move: string): string =>
  ONCE.has(code) ? "once" : OF_THE_WHOLE.has(code) && since !== null ? since : move;

/** The scheduler, for which the consumer looks. It sees everything, and takes no part in what is a member's to read. */
const isSystem = (ctx: CallContext): boolean => ctx.class === "scheduler";

type Moved = Pick<Look, "bases" | "legs" | "closings" | "flag" | "heldBack"> & {
  readonly question: Question;
  readonly standing: readonly HeldCause[];
  readonly unread: readonly HeldUnread[];
  readonly strengths: readonly StrengthRead[];
  readonly chains: ReadonlyMap<string | null, Chain>;
  readonly kept: KeptFalls;
};

/** One reading: what it has read already of each question it came to, for as long as one call lasts. */
export class Reading {
  readonly state: State;
  readonly ctx: CallContext;
  readonly #moved = new Map<string, Promise<Moved | null>>();
  readonly #going = new Set<string>();
  #acts: ReadonlyMap<string, Instant> | null = null;
  constructor(state: State, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** What a question's own legs, and the flag on it, tell; `null` for one the call may not see. */
  moved(question: string): Promise<Moved | null> {
    const known = this.#moved.get(question);
    if (known !== undefined) return known;
    const made = this.#read(question);
    this.#moved.set(question, made);
    return made;
  }

  /** When a member last changed a question's basis or its conclusion, whoever asks: an act on a leg that this call may
   *  not see counts too, so that what is held back is held back for all alike. */
  // canon:m3nb22 — A count is a disclosure
  #actedOn(question: string): Instant | null {
    this.#acts ??= actsSince(this.state);
    return latestOf([actedAt(this.state, question), this.#acts.get(question)]);
  }

  /** Whether what moved beneath a question is its own to look at first, so that nothing is told yet of how it reads. Two
   *  questions that rest on each other hold nothing back from each other. */
  // canon:byg757 — A cascade goes one hop
  async #isHeldBack(question: string): Promise<boolean> {
    if (this.#going.has(question)) return false;
    const its = await this.moved(question);
    return its === null ? heldBackAtLastLook(this.state, question) : its.heldBack;
  }

  async #read(id: string): Promise<Moved | null> {
    const { state, ctx } = this;
    const asked = questionOf(state.given.inquiries, ctx, id);
    const accounts = basesOf(state, ctx, id);
    if (!asked.ok || !accounts.ok) return null;
    this.#going.add(id);
    const bases = accounts.value;
    const legs = legsOf(bases);
    const closings = closingsOf(state, id);
    const kept = fallsKept(state, id);
    const gathered = new Gathered();
    const unread: HeldUnread[] = [];
    const chains = new Map<string | null, Chain>();
    for (const { version } of bases) {
      const chain = await chainOf(state.given.reading, ctx, {
        question: id as Id<string>,
        version,
        stands: new Map(),
        audience: "team",
        credits: [],
      });
      const its = legs.filter((leg) => leg.version === version);
      if (!chain.ok) {
        unread.push(...its.map((leg) => ({ of: "leg", leg }) as const));
        continue;
      }
      chains.set(version, chain.value);
      const resolved = chain.value.findings.get(id)?.legs ?? [];
      for (const leg of its) {
        const conditions = resolved.find((one) => one.leg === leg.leg)?.conditions ?? [];
        const found = conditions.flatMap((one) => this.#conditionOf(id, leg, one) ?? []);
        for (const one of found) gathered.add(one);
        if (found.length === 0 && couldNotRead(chain.value, id, leg)) unread.push({ of: "leg", leg });
      }
    }
    for (const { version, legs: cited } of bases)
      for (const { leg, target, at } of cited) {
        const its = legs.find((one) => one.leg === leg && one.version === version);
        if (target.kind === "imported_finding" && its !== undefined)
          for (const one of this.#publisherMoved(id, its, target, at)) gathered.add(one);
      }
    const conditions = gathered.all();
    const flag = flagOf(state.given.reading, ctx, id as Id<string>);
    const raised = flag.ok ? flag.value : null;
    const {
      causes: falls,
      strengths,
      unread: beneath,
      waiting,
    } = await this.#restsOnWeaker(id, bases, legs, chains, kept);
    unread.push(...beneath);
    const weaker = falls.filter(({ cause }) => !waiting.has(cause));
    const nobodysNow = isSystem(ctx)
      ? (raised?.events ?? []).filter(({ seen }) => !seen).map(eventKey)
      : seenByNobody(state, id);
    const nobodys = new Set(nobodysNow);
    const read = flagRead(id, raised?.events ?? [], [...conditions, ...weaker], legs, {
      ...closings,
      isFlaggedAlone: (thing) => metSince(state, id, "record_flagged", thing) !== null,
      isSeenByNobody: ({ source }, key) => nobodys.has(key) || purgedBundle(state.given.record, source as Id<string>),
    });
    const standing = [...conditions, ...read.causes, ...weaker].filter(({ cause }) => !closings.has(cause));
    const lastAct = latestOf([this.#actedOn(id), closings.lastAct]);
    // A fall that waits for a question beneath to be looked at will stand here next, so what rests on this one waits too.
    const isToCome = falls.some(({ cause }) => waiting.has(cause) && !closings.has(cause));
    this.#going.delete(id);
    return {
      question: asked.value,
      bases,
      legs,
      closings,
      chains,
      kept,
      standing,
      unread,
      strengths,
      flag: raised === null ? null : { stamp: raised.stamp, events: read.events, nobodys: nobodysNow },
      heldBack: isToCome || standing.some((one) => mayWeaken(one) && isNewer(one.since, lastAct)),
    };
  }

  /** What a condition of a leg is as a cause, or `null` for one that is none. */
  #conditionOf(question: string, leg: LegHeld, { what, since, move }: LegCondition): HeldCause | null {
    const { target } = leg;
    const code = AS_THEY_ARE[what];
    if (code === null) return null;
    // What another team did to an edition is told by import's own word of it (`#publisherMoved`).
    if (target.kind === "imported_finding" && (code === "later_edition" || code === "edition_withdrawn")) return null;
    const given = { thing: thingOf(target, code), move: moveOf(code, since, move), since, legs: [leg] };
    if (target.kind === "published_case" && code === "edition_withdrawn")
      return held(question, code, { ...given, says: { cited: target.edition } });
    if (target.kind === "published_case" && code === "later_edition") {
      const latest = editionStanding(this.state.given.published, target).newest;
      const says = { cited: target.edition, latest: latest ?? 0 };
      return latest === null ? null : held(question, code, { ...given, move: latest, says });
    }
    return held(question, code, { ...given, says: {} as never });
  }

  /** What the publisher of an edition of another team's did since a leg was written on it. */
  // canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
  #publisherMoved(
    question: string,
    leg: LegHeld,
    target: Extract<LegTarget, { readonly kind: "imported_finding" }>,
    cited: Instant,
  ): readonly HeldCause[] {
    const moves = movesOf(this.state.given.importing, target.imported as ImportedEditionId).filter(({ seenAt }) =>
      isAfter(seenAt, cited),
    );
    const found: HeldCause[] = [];
    const later = moves.flatMap((one) =>
      one.happened === "new_edition" &&
      one.edition > target.edition &&
      (one.takenBack === null || one.verifiedBy === "signed_text")
        ? [one]
        : [],
    );
    const [first, ...rest] = later;
    if (first !== undefined) {
      const latest = rest.reduce((newest, one) => (one.edition > newest.edition ? one : newest), first);
      found.push(
        held(question, "later_edition", {
          thing: thingOf(target, "later_edition"),
          move: latest.edition,
          since: latest.seenAt,
          says: { cited: target.edition, latest: latest.edition },
          legs: [leg],
        }),
      );
    }
    const withdrawn = moves.find(({ happened }) => happened === "withdrawn");
    if (withdrawn !== undefined)
      found.push(
        held(question, "edition_withdrawn", {
          thing: thingOf(target, "edition_withdrawn"),
          move: withdrawn.entry ?? withdrawn.seenAt,
          since: withdrawn.seenAt,
          says: { cited: target.edition },
          legs: [leg],
        }),
      );
    return found;
  }

  /** The questions it rests on that read weaker than when each leg was cited, a cause for each question and axis; and
   *  which of the causes wait, since what moved beneath that question is its own to look at first. */
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  async #restsOnWeaker(
    question: string,
    bases: readonly BasisHeld[],
    legs: readonly LegHeld[],
    chains: ReadonlyMap<string | null, Chain>,
    kept: KeptFalls,
  ) {
    const reads = new Map<string, { readonly leg: LegHeld; readonly cited: FrozenStrength; readonly now: Now }[]>();
    const unread: HeldUnread[] = [];
    for (const { version, legs: itsLegs } of bases)
      for (const { leg, target, cited } of itsLegs) {
        const chain = chains.get(version);
        const its = legs.find((one) => one.leg === leg && one.version === version);
        if (target.kind !== "inquiry" || cited === null || chain === undefined || its === undefined) continue;
        const now = readIn(chain, target.inquiry);
        if (now === null) unread.push({ of: "leg", leg: its });
        else
          reads.set(target.inquiry, [...(reads.get(target.inquiry) ?? []), { leg: its, cited: cited.strength, now }]);
      }
    const causes: HeldCause[] = [];
    const strengths: StrengthRead[] = [];
    const waiting = new Set<C.CauseId>();
    for (const [beneath, all] of reads) {
      const isWaiting = all.some(({ now, cited }) => AXES.some((axis) => isWeaker(now.strength[axis], cited[axis])))
        ? await this.#isHeldBack(beneath)
        : false;
      for (const axis of AXES) {
        // What reads undetermined only since something beneath could not be read hasn't fallen, and isn't as it was.
        const lost = all.filter(({ now }) => now.strength[axis].state === "undetermined" && !now.whole);
        const letters = all.filter((one) => !lost.includes(one));
        const [first, ...rest] = letters;
        const isLost = lost.filter(({ cited }) => cited[axis].state === "graded");
        unread.push(...isLost.map(({ leg }) => ({ of: "leg", leg }) as const));
        if (first === undefined) continue;
        const now = first.now.strength[axis];
        const cited = strongestOf([first.cited[axis], ...rest.map((one) => one.cited[axis])]);
        const strength = `${beneath}/${axis}`;
        const read = { strength, now, then: cited, kept: kept(strength) };
        strengths.push(read);
        const falls = letters.filter((one) => isWeaker(now, one.cited[axis]));
        if (falls.length === 0) continue;
        const cause = held(question, "rests_on_weaker", {
          thing: strength,
          move: fallNow(read),
          since: null,
          says: { axis, cited, now },
          legs: falls.map(({ leg }) => leg),
        });
        causes.push(cause);
        if (isWaiting) waiting.add(cause.cause);
      }
    }
    return { causes, strengths, unread, waiting };
  }
}

type Now = { readonly strength: FrozenStrength; readonly whole: boolean };
/** How a question beneath reads in a chain, and whether all it comes to rest on was read. */
function readIn(chain: Chain, question: string): Now | null {
  const read = gradeFinding(GRADING_VERSION, chain.facts, question);
  return read.ok ? { strength: freezeStrength(read.value), whole: chain.whole || isWhole(chain, question) } : null;
}
function isWhole({ facts }: Chain, question: string, seen: ReadonlySet<string> = new Set()): boolean {
  const legs = facts.get(question);
  if (legs === undefined) return false;
  const path = new Set([...seen, question]);
  return legs.every(({ inherits }) => {
    if (inherits === null || inherits.from === "edition") return true;
    if (inherits.from === "unread") return false;
    return path.has(inherits.finding) || isWhole({ facts } as Chain, inherits.finding, path);
  });
}
/** Whether what a leg names, one step down, could not be read, so that nobody can say whether it moved. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
function couldNotRead(chain: Chain, question: string, leg: LegHeld): boolean {
  if (chain.whole) return false;
  const at = chain.findings.get(question)?.legs.findIndex((one) => one.leg === leg.leg) ?? -1;
  const facts = chain.facts.get(question)?.[at];
  if (facts === undefined) return true;
  if (facts.inherits !== null) return facts.inherits.from === "unread";
  return [...facts.own.capture, ...facts.own.connection].some(({ letter }) => letter === null);
}

// ---- what is told beside the legs' own conditions ----

/** The sides that a leg rests on, as `slice/contradiction` names one. */
function sideOf(
  state: State,
  chains: ReadonlyMap<string | null, Chain>,
  { target, version }: LegHeld,
): SideRestedOn | null {
  switch (target.kind) {
    case "content":
      return { passage: { document: target.document, address: target.address } };
    case "standard":
      return { rule: { norm: target.norm, portion: target.portion } } as SideRestedOn;
    case "inquiry": {
      const read = chains.get(version)?.findings.get(target.inquiry)?.version ?? null;
      return read === null ? null : ({ claim: { question: target.inquiry, version: read } } as SideRestedOn);
    }
    case "published_case": {
      const read = signedAt(state, target)?.chain.get(target.finding);
      return read === undefined ? null : ({ claim: { question: target.finding, version: read } } as SideRestedOn);
    }
    default:
      return null;
  }
}
/** The sides found wrong that the question rests on. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
function foundWrong({ state, ctx }: Reading, question: string, { legs, chains, closings }: Moved) {
  const sides = legs.flatMap((leg) => {
    const side = sideOf(state, chains, leg);
    return side === null ? [] : [{ leg, side }];
  });
  const causes: HeldCause[] = [];
  const unread: HeldUnread[] = [];
  const unseen: HeldCause[] = [];
  for (let i = 0; i < sides.length; i += MARKED_MAX) {
    const page = sides.slice(i, i + MARKED_MAX);
    const markedFor = (who: CallContext) =>
      tensionsOn(
        state.given.contradictions,
        who,
        page.map(({ side }) => side),
      );
    const marked = markedFor(ctx);
    let whole: ReturnType<typeof markedFor> | null = null;
    /** When a side was found wrong, by the whole record: it says which time this is, and is told to nobody by it. */
    const foundAt = (n: number, candidate: string): Instant | null => {
      whole ??= markedFor(state.given.whole());
      const its = whole[n]?.marks.find((one) => one.candidate === candidate && one.mark === "stale");
      return its?.mark === "stale" ? its.at : null;
    };
    page.forEach(({ leg }, n) => {
      const its = marked[n];
      if (its?.more === true) unread.push({ of: "leg", leg });
      for (const one of its?.marks ?? []) {
        const thing = one.candidate;
        if (one.mark === "stale") {
          const { candidate, by, reason, at } = one;
          const says = { candidate, by, reason };
          const cause = held(question, "found_wrong", { thing, move: at, since: at, says, legs: [leg] });
          causes.push(cause);
          const { last } = closings.of("found_wrong_unseen", thing);
          if (last === null || isAfter(at, last)) unseen.push(cause);
        } else if (one.mark === "found_wrong_unseen") {
          const move = timesFoundWrong(state, question, thing, closings, foundAt(n, thing));
          const says = { project: one.project };
          causes.push(held(question, "found_wrong_unseen", { thing, move, since: null, says, legs: [leg] }));
        }
      }
    });
  }
  return { causes, unread, unseen };
}
/** Which time a side was found wrong, for whoever is told no instant: as many as the consumer met, though nobody closed
 *  the one before; and never the number of one that was closed, where it met another since. `next` is the instant of
 *  the one that stands, which it may not have met yet: it is counted all the same, so that its number is one and the
 *  same before and after. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
function timesFoundWrong(
  state: State,
  question: string,
  candidate: string,
  closings: AllClosings,
  next: Instant | null,
): number {
  const { times, last } = closings.of("found_wrong_unseen", candidate);
  const met = metSince(state, question, "found_wrong", candidate);
  const isUnmet = next !== null && (met === null || isAfter(next, met));
  const latest = isUnmet ? next : met;
  const count = timesMet(state, question, "found_wrong", candidate) + (isUnmet ? 1 : 0);
  return Math.max(1, count, times + (latest !== null && last !== null && isAfter(latest, last) ? 1 : 0));
}
/** The id by which a side found wrong is told to whoever sees one side alone. */
export const unseenId = (state: State, question: string, { thing, since }: HeldCause, closings: AllClosings) =>
  causeId(question, "found_wrong_unseen", thing, timesFoundWrong(state, question, thing, closings, since));

/** The open flags on the editions of other teams that a leg cites. The scheduler reads none: import's feed tells it. */
async function flagged({ state, ctx }: Reading, question: string, { legs }: Moved) {
  const causes: HeldCause[] = [];
  const unread: HeldUnread[] = [];
  for (const leg of isSystem(ctx) ? [] : legs) {
    if (leg.target.kind !== "imported_finding" || !leg.seen) continue;
    const flags = await openFlags(state, ctx, leg.target);
    if (flags === null) unread.push({ of: "leg", leg });
    for (const { flag, at } of flags ?? [])
      causes.push(held(question, "flagged", { thing: flag, move: "raised", since: at, says: {}, legs: [leg] }));
  }
  return { causes, unread };
}

/** The published editions that somebody outside contests, by the filing. */
// canon:3r4djs — How responses are found and placed after publication
async function contested({ state, ctx }: Reading, question: string, editions: readonly FindingPublished[]) {
  const causes: HeldCause[] = [];
  for (const { at } of editions)
    for (const { filing, since } of contestsOf(state, at.case, at.edition))
      causes.push(
        held(question, "contested", {
          thing: filing,
          move: since,
          since,
          says: { edition: { case: at.case, edition: at.edition }, filing: filing as FilingId },
          told: isSystem(ctx) || (await call(state.given.ops, ctx, readFiling, { filing })).ok,
          about: signedAt(state, at)?.chain.get(question) ?? null,
        }),
      );
  return causes;
}

/** The published editions than which the finding reads weaker now. */
// canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
async function weakened({ state }: Reading, question: string, { kept }: Moved, editions: readonly FindingPublished[]) {
  const causes: HeldCause[] = [];
  const unread: HeldUnread[] = [];
  const strengths: StrengthRead[] = [];
  for (const { at, strength: frozen } of editions) {
    const edition = { case: at.case, edition: at.edition };
    const signed = signedAt(state, at);
    const about = signed?.chain.get(question) ?? null;
    const now = signed === null ? null : await readsNow(state, question, signed);
    let isUnread = now === null;
    for (const axis of now === null ? [] : AXES) {
      const letter = (now as Now).strength[axis];
      if (letter.state === "undetermined" && !(now as Now).whole) {
        isUnread ||= frozen[axis].state === "graded";
        continue;
      }
      const strength = `${at.case}/${at.edition}/${axis}`;
      const read = { strength, now: letter, then: frozen[axis], kept: kept(strength) };
      strengths.push(read);
      if (!isWeaker(letter, frozen[axis])) continue;
      causes.push(
        held(question, "weakened", {
          thing: strength,
          move: fallNow(read),
          since: null,
          says: { edition, axis, frozen: frozen[axis], now: letter },
          about,
        }),
      );
    }
    if (isUnread) unread.push({ of: "edition", edition, about });
  }
  return { causes, unread, strengths };
}

/** The conflicts that the published editions don't disclose of the finding, the call being told of each by both sides or
 *  by its own alone. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
async function conflicted(
  { state, ctx }: Reading,
  question: string,
  { legs, chains, closings }: Moved,
  published: readonly FindingPublished[],
) {
  const causes: HeldCause[] = [];
  const unread: HeldUnread[] = [];
  const unseen: HeldCause[] = [];
  for (const { at, project } of editionsNow(published)) {
    const edition = { case: at.case, edition: at.edition };
    const about = signedAt(state, at)?.chain.get(question) ?? null;
    const before = published
      .flatMap((one) => (one.at.case === at.case && one.at.edition < at.edition ? [one.at] : []))
      .sort((one, other) => other.edition - one.edition);
    const found = await undisclosedIn(state, edition, before, question);
    if (found === null) unread.push({ of: "edition", edition, about });
    // The project that published it rests on the finding by what it signed, whether or not it draws on it now.
    const isTheirs = isOwnSession(ctx) && takesPart(state, ctx, project);
    const its = legs.filter(({ version }) => version === about);
    // Asked whether or not anything was found, so that a side with too many marks to tell by says nothing of what was.
    const theirs =
      about === null || isTheirs || !isOwnSession(ctx)
        ? null
        : unseenOn(
            state,
            ctx,
            { claim: { question, version: about } } as SideRestedOn,
            its.flatMap((leg) => sideOf(state, chains, leg) ?? []),
          );
    if (theirs?.hasMore === true) unread.push({ of: "edition", edition, about });
    // Whether one that was closed has begun again can't be said where an earlier edition couldn't be read.
    let isInDoubt = false;
    for (const { candidate, since, isSure, over } of found ?? []) {
      const thing = thingOfConflict(candidate, edition);
      const isClosed = (code: C.CauseCode) =>
        [since, ...over].some((from) => closings.has(causeId(question, code, thing, from)));
      const add = (one: HeldCause) => {
        if (isClosed(one.code)) return;
        if (isSure || closings.of(one.code, thing).times === 0) causes.push(one);
        else isInDoubt = true;
      };
      if (isSystem(ctx) || (await seesBoth(state, ctx, candidate))) {
        const says = { edition, candidate };
        const cause = held(question, "conflict_found", { thing, move: since, since, says, about });
        add(cause);
        if (!isClosed("conflict_found_unseen")) unseen.push(cause);
        continue;
      }
      const theirProject = isTheirs ? project : theirs?.projects.get(candidate);
      if (theirProject === undefined) continue;
      // When it began says something of the other side.
      const says = { edition, project: theirProject };
      add(held(question, "conflict_found_unseen", { thing, move: since, since: null, says, about }));
    }
    if (isInDoubt) unread.push({ of: "edition", edition, about });
  }
  return { causes, unread, unseen };
}

/** Of a look, what comes through some of the legs alone, and what is about the finding itself where it is asked for. */
export function narrowed(
  look: Look,
  comes: {
    readonly through: (leg: LegHeld) => boolean;
    /** Of a cause about the finding itself, and of an edition that couldn't be read. */
    readonly itself: (about: string | null, edition: EditionRef | null) => boolean;
  },
): Look {
  const editionOf = ({ says }: HeldCause) => (says.edition ?? null) as EditionRef | null;
  const ofThese = (causes: readonly HeldCause[]) =>
    causes.flatMap((one) => {
      if (one.code === "record_flagged") return [];
      if (one.legs.length === 0) return comes.itself(one.about, editionOf(one)) ? [one] : [];
      const legs = one.legs.filter(comes.through);
      return legs.length === 0 ? [] : [{ ...one, legs }];
    });
  return {
    ...look,
    causes: ofThese(look.causes),
    unseen: ofThese(look.unseen),
    unread: look.unread.filter((one) =>
      one.of === "leg" ? comes.through(one.leg) : comes.itself(one.about, one.edition),
    ),
  };
}

/** Looks at a question whole, as the call may see it; or, for `basis`, leaves out what is told of its editions alone. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export async function lookAt(
  reading: Reading,
  asked: string,
  of: "whole" | "basis" = "whole",
): Promise<Outcome<Look, "question_unknown" | "question_divided">> {
  const known = questionOf(reading.state.given.inquiries, reading.ctx, asked);
  if (!known.ok) return refuse("question_unknown");
  if (known.value.state === "divided") return refuse("question_divided");
  const { id } = known.value;
  const its = await reading.moved(id);
  if (its === null) return refuse("question_unknown");
  const published = of === "basis" ? [] : editionsOf(reading.state, id);
  const wrong = foundWrong(reading, id, its);
  const flags = await flagged(reading, id, its);
  const reads = await weakened(reading, id, its, editionsNow(published));
  const conflicts = await conflicted(reading, id, its, published);
  const beside = new Gathered();
  for (const one of [
    ...wrong.causes,
    ...flags.causes,
    ...(await contested(reading, id, published)),
    ...reads.causes,
    ...conflicts.causes,
  ])
    beside.add(one);
  const { bases, legs, closings, flag, heldBack } = its;
  return accept({
    question: its.question,
    bases,
    legs,
    closings,
    flag,
    heldBack,
    causes: [...its.standing, ...beside.all().filter(({ cause }) => !closings.has(cause))].sort(newestFirst),
    unread: [...its.unread, ...wrong.unread, ...flags.unread, ...reads.unread, ...conflicts.unread],
    strengths: [...its.strengths, ...reads.strengths],
    unseen: [...wrong.unseen, ...conflicts.unseen],
  });
}
