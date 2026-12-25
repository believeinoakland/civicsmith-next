// What a frozen table of uses tells of the record rests on, where it tells more than the ids it names: who decided an act
// and when, as whoever froze it could read them. It is seen only by who may see a document, or a record, that states
// each.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Attestation,
  type AttestationId,
  datedFactOf,
  type Event,
  eventOf,
  eventsListed,
} from "@civicsmith/substrate-time";
import type { DatasetsState } from "./state.ts";

/** What each value told rests on: the statements any one of which tells it, each the ids it takes to see that
 *  statement. */
export type Rests = readonly (readonly (readonly string[])[])[];

/** Whether the call may see an id that something kept here rests on: an event through time, anything else through the
 *  record. */
export const restSeen = (state: DatasetsState, ctx: CallContext, id: string): boolean =>
  id.startsWith("EVT-") ? eventOf(state.time, ctx, id).ok : state.sees(ctx, id);

/** Whether the call may see every value told stated by something. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const restsSeen = (state: DatasetsState, ctx: CallContext, rests: Rests): boolean =>
  rests.every((statements) => statements.some((ids) => ids.every((id) => restSeen(state, ctx, id))));

/** The attestation an event's grade and day are taken from: its governing one, else its first. */
export const governingOf = (event: Event): Attestation | undefined =>
  event.attestations.find((one) => one.governs) ?? event.attestations[0];

/** The most events one page of time's listing answers. */
const EVENTS_PAGE = 1_000;

/** Gathers what the values told rest on, each once. */
export class Stated {
  readonly #state: DatasetsState;
  readonly #ctx: CallContext;
  readonly #rests = new Map<string, readonly (readonly string[])[]>();
  #listed: ReadonlyMap<string, Attestation> | null = null;

  constructor(state: DatasetsState, ctx: CallContext) {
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
    if (fact === null) throw new TypeError("datasets: an attestation seen rests on no dated fact");
    return [...new Set([fact.passage.document, ...(by.passage === null ? [] : [by.passage.document])])].sort();
  }

  /** An attestation another event holds since a split, though it still states something of the event it left. */
  #elsewhere(id: AttestationId): Attestation {
    if (this.#listed === null) {
      const listed = new Map<string, Attestation>();
      let after: string | null = null;
      do {
        const page: ReturnType<typeof eventsListed> = eventsListed(this.#state.time, this.#ctx, after, EVENTS_PAGE);
        if (!page.ok) throw new TypeError(`datasets: the events were not listed (${page.code})`);
        for (const event of page.value.items) for (const one of event.attestations) listed.set(one.id, one);
        after = page.value.next;
      } while (after !== null);
      this.#listed = listed;
    }
    const found = this.#listed.get(id);
    if (found === undefined) throw new TypeError("datasets: an attestation seen is held by no event");
    return found;
  }
}
