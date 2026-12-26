// What a frozen table of uses tells of the record rests on, where it tells more than the ids it names: who decided an act
// and when, as whoever froze it could read them. It is seen only by who may see a document, or a record, that states
// each.
import { type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { OBLIGATION_ID } from "@civicsmith/substrate-obligations";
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

const isEvent = (id: string): boolean => id.startsWith("EVT-");

/** Whether what was read at an instant of an id that something kept here rests on still stands, whoever may see it: of a
 *  document; an event and an obligation are asked of themselves. */
export const restStands = (state: DatasetsState, id: string, at: Instant): boolean =>
  isEvent(id) || parseId(OBLIGATION_ID, id).ok || state.standsIn(id, at);

/** Whether the call may see an id that something kept here rests on, as it was read at that instant: an event through
 *  time, anything else through the record. */
export const restSeen = (state: DatasetsState, ctx: CallContext, id: string, at: Instant): boolean =>
  isEvent(id) ? eventOf(state.time, ctx, id).ok : state.sees(ctx, id) && restStands(state, id, at);

/** Whether the call may see every value told, as it was read at that instant, stated by something. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const restsSeen = (state: DatasetsState, ctx: CallContext, rests: Rests, at: Instant): boolean =>
  rests.every((statements) => statements.some((ids) => ids.every((id) => restSeen(state, ctx, id, at))));

/** Of what states each thing that a frozen table of uses tells, the ids by which the call sees it no more, though it sees
 *  every one of them: what was read there stands no longer. None where the call sees the table whole, or wouldn't have
 *  seen it before. */
export function lostOf(
  state: DatasetsState,
  ctx: CallContext,
  { events, rests }: { readonly events: readonly string[]; readonly rests: Rests },
  at: Instant,
): readonly string[] {
  const isSeen = (id: string) => restSeen(state, ctx, id, at);
  if (!events.every(isSeen)) return [];
  const lost = new Set<string>();
  for (const statements of rests) {
    if (statements.some((ids) => ids.every(isSeen))) continue;
    const seenOnce = statements.find((ids) => ids.every((id) => isSeen(id) || (!isEvent(id) && state.sees(ctx, id))));
    if (seenOnce === undefined) return [];
    for (const id of seenOnce) if (!isSeen(id)) lost.add(id);
  }
  return [...lost];
}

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
