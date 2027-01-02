// What a thing kept here tells of the record rests on, where it tells more than the ids it names: what puts a norm in force
// for a body, or what set an occurrence running, as whoever made it could read them. It is seen only by who may see a document,
// or a record, that states each.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { bundleHeld } from "@civicsmith/kernel-record";
import { type BindingBasis, factEvents, whomItBinds } from "@civicsmith/substrate-norm-binding";
import {
  isTakenBack,
  type NormId,
  normEvents,
  normOf,
  relationsAt,
  takenBack,
  versionInForce,
} from "@civicsmith/substrate-norms";
import {
  type Attestation,
  type AttestationId,
  datedFactOf,
  type Event,
  eventIdsSeen,
  eventKnownAs,
  eventLost,
  eventOf,
  eventsListed,
  eventWithdrawn,
  knownBy,
} from "@civicsmith/substrate-time";
import { must } from "./outcome.ts";
import type { AnalysisState } from "./state.ts";

/** What each value told rests on: the statements any one of which tells it, each the ids it takes to see that
 *  statement. */
export type Rests = readonly (readonly (readonly string[])[])[];

/** Whether what was read at an instant of an id that something kept here rests on still stands: of a document held.
 *  What the record doesn't hold as one, a row or a document deleted, is answered by whatever tells whether it is seen. */
export const restStands = (state: AnalysisState, id: string, at: Instant): boolean =>
  !bundleHeld(state.record, id as Id<string>) || state.standsIn(id, at);

/** Whether the call may see an id that something kept here rests on, as it was read at that instant: an event through
 *  time, one withdrawn as it was till then, and by an id that the call knew it by, or that it had as it was read; anything else through the record; and a document that had gone before, where it could as that went.
 *  What rests on one of which all that the call saw was withdrawn as another was joined into it (`eventLost`) is seen still,
 *  and `restsOnWithdrawn` tells of it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function restSeen(state: AnalysisState, ctx: CallContext, id: string, at: Instant, gone: readonly string[]): boolean {
  if (id.startsWith("EVT-")) {
    const event = eventOf(state.time, ctx, id);
    if (event.ok && !event.value.aliases.some((one) => one.startsWith("EVT-"))) return true;
    const isSeen = event.ok || eventWithdrawn(state.time, ctx, id).length > 0;
    if (isSeen && knownBy(state.time, ctx, id as Id<string>, at).length > 0) return true;
    return eventLost(state.time, ctx, id as Id<string>, at) === "withdrawn";
  }
  return gone.includes(id) ? state.saw(ctx, id) : state.sees(ctx, id) && restStands(state, id, at);
}

/** Whether the call may see every value told, as it was read at that instant, stated by something, given the
 *  documents that had gone before what is kept was made (`goneBehind`). What was kept without what it rests on is seen by
 *  nobody, since nothing says whom it may be shown to. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const restsSeen = (
  state: AnalysisState,
  ctx: CallContext,
  rests: Rests | undefined,
  at: Instant,
  gone: readonly string[] = [],
): boolean =>
  rests?.every((statements) => statements.some((ids) => ids.every((id) => restSeen(state, ctx, id, at, gone)))) ??
  false;

/** The attestation an event's day is taken from: its governing one, else its first. */
const governingOf = (event: Event): Attestation | undefined =>
  event.attestations.find((one) => one.governs) ?? event.attestations[0];

/** The most events one page of time's listing answers. */
const EVENTS_PAGE = 1_000;

const NOTHING: ReadonlySet<string> = new Set();

/** The events that something names by the ids that it was recorded by (`normEvents`, `factEvents`). */
type Kept = readonly { readonly event: string }[];

/** Gathers what the values told rest on, each once. */
class Stated {
  readonly #state: AnalysisState;
  readonly #ctx: CallContext;
  readonly #rests = new Map<string, readonly (readonly string[])[]>();
  #listed: ReadonlyMap<string, Attestation> | null = null;

  constructor(state: AnalysisState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  all(): Rests {
    return [...this.#rests.values()];
  }

  /** A value told by what an id names. */
  by(id: string): void {
    this.#hold([[id]]);
  }

  /** A value told by any of an event's attestations. One by a source's row or a member's testimony names no document,
   *  so what it states is told to whoever sees the event. */
  attested(event: Event, by: readonly AttestationId[]): void {
    this.#hold(by.map((id) => this.#documents(event.attestations.find((one) => one.id === id) ?? this.#elsewhere(id))));
  }

  /** The day an event gives: what states it, and what states that the event stands. */
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  dated(event: Event): void {
    const governing = governingOf(event);
    if (governing !== undefined) this.attested(event, [governing.id]);
    if (event.statusBy !== null) this.attested(event, [event.statusBy]);
  }

  /** A value told of an event: that it is held, what states its day, and what states that it stands; and, of one behind
   *  something that was recorded at the time given (`null` where that isn't kept), by what the call knew it then (`known`). */
  happened(id: string, at?: Instant | null, kept?: Kept): void {
    this.by(id);
    const event = eventOf(this.#state.time, this.#ctx, id);
    if (event.ok) this.dated(event.value);
    if (at !== undefined) this.known(id, at, kept);
  }

  /** Where others were joined into an event, any one of the ways by which the call knew it as something was recorded by
   *  that id of it: whoever sees those others alone isn't told of that, and reads otherwise. Who knew none of the ids that
   *  something was recorded by is answered another that they knew (`eventKnownAs`), so it is asked too of each id that is
   *  answered as this one; where the ids that it was recorded by are given (`kept`), of those alone. By an id with no way
   *  nothing was told to the call, and none is held. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  known(event: string, at: Instant | null, kept: Kept = []): void {
    const { time } = this.#state;
    const ids = eventIdsSeen(time, this.#ctx, event as Id<string>);
    if (!ids.some(({ joined }) => Object.keys(joined).length > 0)) return;
    const isIt = (id: Id<string>): boolean => eventKnownAs(time, this.#ctx, id) === event;
    const own = [...new Set(kept.map((one) => one.event as Id<string>))].filter(isIt);
    const others = ids.flatMap(({ id }) => (id !== event && isIt(id) ? [id] : []));
    for (const id of own.length > 0 ? own : [event as Id<string>, ...others]) {
      const ways = knownBy(time, this.#ctx, id, at);
      if (ways.length > 0) this.#hold(ways);
    }
  }

  /** By what the call knew the events at which a norm began and by which it was enacted, as it was declared: by these it is
   *  found that a later vote took back the one that enacted it, or enacted it itself. */
  madeBy(id: NormId): void {
    const norm = normOf(this.#state.norms, this.#ctx, id);
    if (!norm.ok) return;
    const { period, basis, at } = norm.value;
    const kept = normEvents(this.#state.norms, [id]);
    if (period.start.stated && "event" in period.start) this.known(period.start.event, at, kept);
    if (basis !== null && "enactment" in basis && "event" in basis.enactment)
      this.known(basis.enactment.event, at, kept);
  }

  /** Whether a norm was in force on a date: the norm; each bound of its period by its passage or its event; the
   *  captures it starts between; each amendment or repeal of the whole of it, which bounds it too; any one of the
   *  records that it is known in force through that date or a later one; and, past the date its codifier's copy is
   *  current through, what says that date, or any one of the later versions held; and what says that a vote that enacted
   *  it, or that ended it, was taken back by then, with the next version where that enacted one, which tells what became of it. `bySection`: a law imposes the norm, or
   *  another takes it in, by one of its sections, so what was done to a part of it counts: a repeal of that section later
   *  than the date may be what shows it in force then. Of a vote taken back what tells it too is by what the call knew the
   *  events of it (`madeBy`): whoever knew them by none reads no taking back. Which section isn't asked: a paper too many does no harm. Of the
   *  norm measured against, what was done to a part by the date leaves it not known, and is told with that (`BoundBy`). */
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
  inForce(id: NormId, date: string, bySection = false): void {
    this.by(id);
    const norm = must(normOf(this.#state.norms, this.#ctx, id), "a norm a binding rests on");
    for (const bound of [norm.period.start, norm.period.end]) {
      if ("event" in bound) this.happened(bound.event, norm.at, normEvents(this.#state.norms, [id]));
      else if (bound.stated) this.by(bound.cites.document);
    }
    const all = must(relationsAt(this.#state.norms, this.#ctx, id, "temporal"), "a norm's amendments");
    const acts = all.filter(({ to }) => to.norm === id);
    for (const one of acts) {
      if (one.to.path !== null && !bySection) continue;
      this.by(one.from.norm);
      this.by(one.cites.document);
      if (one.effective !== null && "event" in one.effective)
        this.happened(one.effective.event, one.at, normEvents(this.#state.norms, [one.id]));
    }
    for (const one of takenBack(this.#state.norms, this.#ctx, id)) {
      // One that was canceled took nothing back, which whoever doesn't see what says so reads otherwise.
      if (one.isCanceled === true) this.happened(one.event);
      if (!isTakenBack([{ ...one, next: null }], date, NOTHING)) continue;
      for (const document of one.documents) this.by(document);
      this.happened(one.event);
      this.madeBy(id);
      for (const { id: act, from, effective, at } of acts) {
        if (effective !== null && "event" in effective)
          this.known(effective.event, at, normEvents(this.#state.norms, [act]));
        this.madeBy(from.norm);
      }
      for (const version of [one.next, one.link])
        if (version != null) {
          this.by(version);
          this.madeBy(version);
        }
      if (one.next === null || one.until === undefined || one.link !== undefined) continue;
      const next = must(normOf(this.#state.norms, this.#ctx, one.next), "a version that tells of a norm");
      const { start } = next.period;
      if ("event" in start) this.happened(start.event, next.at, normEvents(this.#state.norms, [next.id]));
      else if (start.stated) this.by(start.cites.document);
    }
    if (norm.basis !== null && "captures" in norm.basis) for (const one of norm.basis.captures) this.by(one.document);
    const read = must(versionInForce(this.#state.norms, this.#ctx, { norm: id, date }), "a norm's own answer");
    if (read.knownThrough.length > 0) this.#hold(read.knownThrough.map((one) => [one.source.document]));
    if (read.laterVersions.length > 0)
      this.#hold(
        read.laterVersions.map(({ id: later, period: { start } }) =>
          "cites" in start ? [later, start.cites.document] : [later],
        ),
      );
    if ("pastCurrentThrough" in read.answer.reason && norm.copy.currentThrough !== null)
      this.by(norm.copy.currentThrough.cites.document);
  }

  #hold(statements: readonly (readonly string[])[]): void {
    if (statements.some((ids) => ids.length === 0)) return;
    const each = [...new Map(statements.map((ids) => [ids.join(" "), ids])).entries()].sort(([a], [b]) =>
      a < b ? -1 : 1,
    );
    this.#rests.set(
      each.map(([key]) => key).join("|"),
      each.map(([, ids]) => ids),
    );
  }

  /** The documents that must be seen to see an attestation. */
  #documents({ by }: Attestation): readonly string[] {
    if (!("datedFact" in by)) return [];
    const fact = datedFactOf(this.#state.time, this.#ctx, by.datedFact);
    if (fact === null) throw new TypeError("analysis: an attestation seen rests on no dated fact");
    return [...new Set([fact.passage.document, ...(by.passage === null ? [] : [by.passage.document])])].sort();
  }

  /** An attestation another event holds since a split, though it still states something of the event it left. */
  #elsewhere(id: AttestationId): Attestation {
    if (this.#listed === null) {
      const listed = new Map<string, Attestation>();
      let after: string | null = null;
      do {
        const page: ReturnType<typeof eventsListed> = eventsListed(this.#state.time, this.#ctx, after, EVENTS_PAGE);
        if (!page.ok) throw new TypeError(`analysis: the events were not listed (${page.code})`);
        for (const event of page.value.items) for (const one of event.attestations) listed.set(one.id, one);
        after = page.value.next;
      } while (after !== null);
      this.#listed = listed;
    }
    const found = this.#listed.get(id);
    if (found === undefined) throw new TypeError("analysis: an attestation seen is held by no event");
    return found;
  }
}

/** The core's answer whether a target binds a body, as what it rests on is found: the norm and the date it was asked of
 *  (`null` where the calculation's period gives none, and nothing was asked), and what it names itself resting on; and
 *  `limit`, what must be seen to be told whether the limit stood for the body then, beside the norm's own bounds. */
export type BoundBy = {
  readonly norm: NormId;
  readonly on: string | null;
  readonly restsOn: readonly BindingBasis[];
  readonly limit: readonly string[];
};

/** Everything a binding's basis names: each ground, and those that each incorporating norm's own answer rests on, once
 *  each, where the answer first names it. */
const groundsIn = (basis: readonly BindingBasis[]): readonly BindingBasis[] =>
  basis.flatMap((one) => ("incorporatedBy" in one ? [one, ...groundsIn(one.incorporatedBy.restsOn ?? [])] : [one]));

/** The facts and the lines that grounds name. What a kind of ground rests on is said here for each of them, and one that
 *  isn't known is refused: passed over, a paper's words would be shown to who may not see it. */
function namedIn(basis: readonly BindingBasis[]): { readonly facts: Set<string>; readonly lines: ReadonlySet<string> } {
  const facts = new Set<string>();
  const lines = new Set<string>();
  for (const one of basis) {
    if ("adoption" in one) facts.add(one.adoption);
    else if ("imposition" in one) facts.add(one.imposition);
    else if ("reliance" in one) facts.add(one.reliance);
    else if ("partOf" in one) {
      for (const line of one.partOf.lines) lines.add(line);
      if ("adoption" in one.partOf.by) facts.add(one.partOf.by.adoption);
    } else if ("outside" in one) {
      for (const line of one.outside.lines) lines.add(line);
      facts.add(one.outside.fact);
    } else if (!("issued" in one || "incorporatedBy" in one || "benchmark" in one || "kindDefault" in one))
      throw new TypeError(`analysis: a binding rests on what is not known here (${Object.keys(one satisfies never)})`);
  }
  return { facts, lines };
}

/** What the core's answer whether a norm binds a body rests on, with what tells whether its limit stood (`BoundBy`): that
 *  the norm was in force; each norm that incorporates it, that it was in force, and what makes it bind in turn; each
 *  adoption, by the passage that states it, its act and the days its events give; each imposition, by its passage and
 *  that the law that imposes it was in force; each reliance, by its passage and the decision; each line by which the body
 *  is part of another, by the document it was read in and the events that bound it; and each record of an office as
 *  outside, by its passage. What puts nothing in force (the kind's default, a member's declaration of a benchmark) is
 *  told to whoever sees the norm. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function bindingRests(
  state: AnalysisState,
  ctx: CallContext,
  { norm, on, restsOn, limit }: BoundBy,
): Promise<Rests> {
  const stated = new Stated(state, ctx);
  const basis = groundsIn(restsOn);
  if (on === null || basis.every((one) => "kindDefault" in one || "benchmark" in one)) return stated.all();
  stated.inForce(norm, on);
  for (const id of limit) stated.by(id);
  const incorporating = basis.flatMap((one) => ("incorporatedBy" in one ? [one.incorporatedBy] : []));
  const norms = [norm, ...new Set(incorporating.map((one) => one.norm))];
  for (const one of norms) {
    if (one !== norm) stated.inForce(one, on, true);
    for (const { id, cites } of must(relationsAt(state.norms, ctx, one, "referential"), "a norm's relations"))
      if (incorporating.some(({ relation }) => relation === id)) stated.by(cites.document);
  }
  const { facts, lines } = namedIn(basis);
  for (const line of lines) {
    const seenBy = state.lineSeenBy(line as Id<string>);
    if (seenBy === null) throw new TypeError("analysis: a binding rests on a line that nothing tells of");
    for (const document of seenBy.documents) stated.by(document);
    for (const event of seenBy.events) stated.happened(event, seenBy.at, [{ event }]);
  }
  if (facts.size === 0) return stated.all();
  for (const one of norms) {
    const whom = must(await call(state.ops, ctx, whomItBinds, { norm: one }), "whom a norm binds");
    for (const { id, act, cites, from, at } of whom.adoptions) {
      if (!facts.delete(id)) continue;
      stated.by(cites.document);
      const kept = factEvents(state.bindings, [{ fact: id, is: "adoption" }]);
      if ("norm" in act) stated.by(act.norm);
      else if ("event" in act) stated.happened(act.event, at, kept);
      if ("event" in from) stated.happened(from.event, at, kept);
    }
    for (const { id, by, cites } of whom.impositions) {
      if (!facts.delete(id)) continue;
      stated.by(cites.document);
      stated.inForce(by.norm, on, true);
    }
    for (const { id, decision, cites, at } of whom.reliances) {
      if (!facts.delete(id)) continue;
      stated.by(cites.document);
      if (decision !== null) stated.happened(decision, at, factEvents(state.bindings, [{ fact: id, is: "reliance" }]));
    }
    for (const { id, cites } of whom.outside) if (facts.delete(id)) stated.by(cites.document);
  }
  if (facts.size > 0) throw new TypeError("analysis: a binding rests on a fact no norm of it holds");
  return stated.all();
}
