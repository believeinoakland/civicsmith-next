// What a thing kept here tells of the record rests on, where it tells more than the ids it names: who decided an act and
// when, or whether a target binds a body, as whoever made it could read them. It is seen only by who may see a document,
// or a record, that states each.
import type { CallContext } from "@civicsmith/kernel-ops";
import { adoptionsOf, type BindingBasis, type NormId } from "@civicsmith/substrate-norms";
import {
  type Attestation,
  type AttestationId,
  datedFactOf,
  type Event,
  eventOf,
  eventsListed,
} from "@civicsmith/substrate-time";
import type { AnalysisState } from "./state.ts";

/** What each value told rests on: the statements any one of which tells it, each the ids it takes to see that
 *  statement. */
export type Rests = readonly (readonly (readonly string[])[])[];

/** Whether the call may see an id that something kept here rests on: an event through time, anything else through the
 *  record. */
export const restSeen = (state: AnalysisState, ctx: CallContext, id: string): boolean =>
  id.startsWith("EVT-") ? eventOf(state.time, ctx, id).ok : state.sees(ctx, id);

/** Whether the call may see every value told stated by something. What was kept without what it rests on is seen by
 *  nobody, since nothing says whom it may be shown to. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const restsSeen = (state: AnalysisState, ctx: CallContext, rests: Rests | undefined): boolean =>
  rests?.every((statements) => statements.some((ids) => ids.every((id) => restSeen(state, ctx, id)))) ?? false;

/** The attestation an event's grade and day are taken from: its governing one, else its first. */
export const governingOf = (event: Event): Attestation | undefined =>
  event.attestations.find((one) => one.governs) ?? event.attestations[0];

/** The most events one page of time's listing answers. */
const EVENTS_PAGE = 1_000;

/** Gathers what the values told rest on, each once. */
export class Stated {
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

  /** Whether a norm binds a body: each adoption the answer rests on, by its act and the days its events give, and each
   *  norm that incorporates it. The core tells anything else such an answer rests on to whoever sees the norm. */
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  binding(norm: NormId, basis: readonly BindingBasis[]): void {
    const incorporating = basis.flatMap((one) => ("incorporatedBy" in one ? [one.incorporatedBy.norm] : []));
    for (const one of incorporating) this.by(one);
    const adopted = basis.flatMap((one) => ("adoption" in one ? [one.adoption] : []));
    if (adopted.length === 0) return;
    const held = [norm, ...incorporating].flatMap((one) => {
      const read = adoptionsOf(this.#state.norms, this.#ctx, one);
      return read.ok ? read.value.map(({ adoption }) => adoption) : [];
    });
    for (const id of adopted) {
      const adoption = held.find((one) => one.id === id);
      if (adoption === undefined) throw new TypeError("analysis: a binding rests on an adoption no norm of it holds");
      if ("norm" in adoption.act) this.by(adoption.act.norm);
      for (const one of [adoption.act, adoption.from]) {
        if (!("event" in one)) continue;
        this.by(one.event);
        const event = eventOf(this.#state.time, this.#ctx, one.event);
        if (event.ok) this.dated(event.value);
      }
    }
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
