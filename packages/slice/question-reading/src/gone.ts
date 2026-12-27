// What a call is told went, with a passage of a letter removed since, of what a leg is read by: an older statement may
// count again there, and nobody who may be told takes the leg for all that was held. Each owner is asked in the call's
// own sight, whatever the leg was read in, and says who is told; nothing here is kept, nor goes into a chain or a case.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type Op } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type PieceNamed, portionEarns } from "@civicsmith/slice-content";
import type { HeldQuestion } from "@civicsmith/slice-question-keeping";
import { calculationRemoved } from "@civicsmith/substrate-analysis";
import { referencesRemoved } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { OBLIGATION_ID, type Obligation, obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import { connectionsOf } from "@civicsmith/substrate-ties";
import { EVENT_ID, eventListed, eventsRemoved } from "@civicsmith/substrate-time";
import type { LegRead } from "./legs.ts";
import type { State } from "./state.ts";
import { orNull } from "./values.ts";

type Notes = readonly RemovedNote[];

/** Each letter once, by its id, with the last day told of it. */
export function oneEach(notes: Notes): Notes {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** What went of whether what a duty comes from is in force. */
const forceGone = (read: Obligation["inForce"]): Notes => ("answer" in read ? (read.answer.removed ?? []) : []);

/** What one call is told. Legs share documents, so what is told of one is asked once; it ends with the call. */
// canon:tnxf4b — The removal of cited material is never silent
export class Gone {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #asked = new Map<string, Promise<Notes>>();
  constructor(state: State, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  #ask<A, T extends JsonValue & { readonly removed: Notes }, K extends string>(
    of: string,
    op: Op<A, T, K, "look">,
    args: A,
  ): Promise<Notes> {
    const key = `${op.description.name} ${of}`;
    const known =
      this.#asked.get(key) ??
      call(this.#state.given.ops, this.#ctx, op, args).then((read) => (read.ok ? (read.value as T).removed : []));
    this.#asked.set(key, known);
    return known;
  }
  /** Of a duty or a power, by its own package: its words, whether they are in force, and whether they bind whom. */
  #ofDuty(id: string): Notes {
    const { given } = this.#state;
    const day = this.#state.second().slice(0, 10);
    const duty = orNull(obligationOf(given.obligations, this.#ctx, id, day));
    if (duty === null) return [];
    return [...duty.passagesRemoved, ...(duty.obligorBinding?.removed ?? []), ...forceGone(duty.inForce)];
  }
  /** Of one end of a derived connection: a document by what it names, a duty and an event by their own packages. */
  async #ofEnd(id: Id<string>): Promise<Notes> {
    if (parseId(OBLIGATION_ID, id).ok) return this.#ofDuty(id);
    if (parseId(EVENT_ID, id).ok) {
      const { time } = this.#state.given;
      // One that the letter alone attested is gone with it, and tells nothing itself.
      const event = eventListed(time, this.#ctx, id);
      return event === null ? eventsRemoved(time, this.#ctx, { event: id }, "other") : event.removed;
    }
    return this.#named(id);
  }
  /** Of what a document names. What is no document, as a member's account, names nothing that was read in a letter. */
  #named(id: Id<string>): Promise<Notes> {
    return parseId(INFORMATION_ID, id).ok ? this.#ask(id, referencesRemoved, { document: id }) : Promise.resolve([]);
  }
  #connected(document: Id<string>): Promise<Notes> {
    return this.#ask(document, connectionsOf, { of: document, after: null, limit: 1 });
  }
  /** Of the mentions by which the connections of a passage's document count for it. */
  async #mentioned({ document, address }: PieceNamed, { mentionsWent }: LegRead["earns"]): Promise<Notes> {
    const told: RemovedNote[] = [];
    for (const connection of mentionsWent) {
      const read = await portionEarns(this.#state.given.contents, this.#ctx, { document, address }, connection);
      if (read.ok) told.push(...read.value.removed);
    }
    return told;
  }

  /** Of a leg that the call may see, on a question as that call reads it. */
  async ofLeg(question: HeldQuestion, { held: { target }, earns }: LegRead): Promise<Notes> {
    const { given } = this.#state;
    const ctx = this.#ctx;
    // Where no file ever gave way nobody has anything to tell.
    if (bundlesGaveWay(given.record, ctx).size === 0) return [];
    switch (target.kind) {
      case "content": {
        const { document } = target;
        const about = question.about.flatMap((one) => (one.seen ? [one.subject] : []));
        const told = [
          ...(about.some((one) => "entity" in one) ? [await this.#named(document)] : []),
          ...(earns.connectionWent !== false && about.some((one) => "document" in one && one.document !== document)
            ? [await this.#connected(document)]
            : []),
          await this.#mentioned(target, earns),
        ];
        return oneEach(told.flat());
      }
      case "standard":
        return orNull(normOf(given.norms, ctx, target.norm))?.removed ?? [];
      case "occurrence": {
        const { obligation, occurrence } = target;
        const asOf = this.#state.second();
        const read = orNull(await occurrenceAt(given.obligations, ctx, { obligation, occurrence, asOf }));
        if (read === null) return [];
        const { triggerRemoved, matchRemoved, derivation } = read.occurrence;
        return oneEach([
          ...this.#ofDuty(obligation),
          ...triggerRemoved,
          ...matchRemoved,
          ...forceGone(derivation.sourceInForce),
        ]);
      }
      case "calculation":
        return calculationRemoved(given.analysis, ctx, target.calculation);
      case "derived_connection":
        return oneEach([...(await this.#ofEnd(target.from)), ...(await this.#ofEnd(target.to))]);
      default:
        return [];
    }
  }
}
