// What here rests on documents about to be limited to some projects, by no edge of the record, and how an obligation
// would then stand. An obligation is seen only with everything each of its versions names, so it goes with the first of
// these to go; what it names besides is left behind. Where a money fact's table names no document, what turns on it
// can't be told, and is `null`.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  documentOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import { factsOutside } from "@civicsmith/substrate-money";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { Obligations, ObligationVersion, OccurrenceTrigger } from "../contract.ts";
import { areGone, fallen, type Gone, proposedFrom, seenBy, textsGone } from "./held.ts";
import { json, text } from "./shapes.ts";
import { ObligationsState } from "./state.ts";
import { MATCH, OBLIGATION, TRANSITION, USE_LINK, VERSION } from "./tables.ts";

/** Something still seen outside the projects, part of which goes with the documents. */
const LEFT_BEHIND: readonly StandsOutside[] = ["apart", "goes"];

const isTold = (stands: StandsOutside | null): stands is StandsOutside => stands !== null;

/** How obligations stand once the documents asked are limited. */
class Outside {
  readonly #state: ObligationsState;
  readonly #whole: () => CallContext;
  readonly #documents: readonly string[];
  readonly #within: readonly Id<string>[];
  readonly #document: (bundle: Id<string>) => StandsOutside;
  readonly #event: (event: Id<string>) => StandsOutside;
  readonly #fact: (fact: Id<string>) => StandsOutside | null;

  constructor(state: ObligationsState, whole: () => CallContext, asked: LimitAsked) {
    this.#state = state;
    this.#whole = whole;
    this.#documents = asked.documents;
    this.#within = asked.within;
    this.#document = documentOutside(state.record, asked);
    this.#event = eventsOutside(state.time, asked);
    this.#fact = factsOutside(state.money, whole, asked);
  }

  /** How each thing stands that an obligation is seen by, in any of its versions. A clause that even a sight of the whole
   *  record doesn't find is seen by nobody, and so is a passage that stands no more: one in a document asked of went with
   *  it, as the packages above ask once it is deleted or its file gave way. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  seenBy(obligation: string): readonly (StandsOutside | null)[] {
    const [row] = this.#state.rows(sql`SELECT behind FROM ${OBLIGATION} WHERE id = ${obligation}`);
    const texts: Gone = row === undefined ? () => new Map() : textsGone(this.#state, row);
    return this.#versions(obligation).flatMap((one) => this.#named(one, texts));
  }

  #versions(obligation: string): readonly Pick<ObligationVersion, "fields" | "at">[] {
    return this.#state
      .rows(sql`SELECT fields, made_at FROM ${VERSION} WHERE obligation = ${obligation}`)
      .map((row) => ({ fields: json(row.fields), at: text(row.made_at) as Instant }));
  }

  /** How what went with a text that an obligation was adopted from stands: as that text, where it is held still; else seen
   *  outside unless that was limited; `null` for what didn't go so. */
  #text(gone: ReturnType<Gone>, id: string): StandsOutside | null {
    const text = gone.get(id);
    if (text === undefined) return null;
    if (text.limitedTo === null) return this.#document(text.document);
    const isOutside = (projects: readonly Id<string>[]) => projects.some((one) => !this.#within.includes(one));
    return text.limitedTo.every(isOutside) ? "apart" : "hidden";
  }

  #named(version: Pick<ObligationVersion, "fields" | "at">, texts: Gone): readonly (StandsOutside | null)[] {
    const { fields, at } = version;
    const gone = texts(at);
    if (areGone(fields)) return ["hidden"];
    const { held, facts } = seenBy(this.#state, this.#whole, fields, gone);
    const went = fallen(this.#state, version, gone);
    return [
      ...went.map((document) => (this.#documents.includes(document) ? "goes" : "hidden")),
      ...held.map((id) => (id === null ? "hidden" : (this.#text(gone, id) ?? this.#document(id)))),
      ...facts.map((fact) => this.#text(gone, fact) ?? this.#fact(fact)),
    ];
  }

  /** Whether nobody is shown the obligation, since a passage it cites stands no more. */
  isFallen(obligation: string): boolean {
    const [row] = this.#state.rows(sql`SELECT behind FROM ${OBLIGATION} WHERE id = ${obligation}`);
    const texts: Gone = row === undefined ? () => new Map() : textsGone(this.#state, row);
    return this.#versions(obligation).some((one) => fallen(this.#state, one, texts(one.at)).length > 0);
  }

  /** The events and payments a member matched an obligation's occurrences to, or linked to a power, in any act: every
   *  act is kept and read. */
  acts(obligation: string): readonly (StandsOutside | null)[] {
    const matches = this.#state.rows(sql`SELECT event, payment FROM ${MATCH} WHERE obligation = ${obligation}`);
    const links = this.#state.rows(sql`SELECT event FROM ${USE_LINK} WHERE obligation = ${obligation}`);
    const events = [...matches, ...links].filter((row) => row.event !== null);
    const facts = matches.flatMap((row) => (row.payment === null ? [] : json<readonly Id<string>[]>(row.payment)));
    return [
      ...events.map((row) => this.#event(text(row.event) as Id<string>)),
      ...facts.map((fact) => this.#fact(fact)),
    ];
  }

  /** The document that the proposal an obligation was adopted from was read from: why it was proposed goes with it
   *  (`whySeen` in `held.ts`). */
  proposedFrom(row: Row): readonly StandsOutside[] {
    const from = proposedFrom(this.#state, row);
    return from === null ? [] : [this.#document(from.document as Id<string>)];
  }

  /** Whether an event that goes set off an occurrence recorded of the obligation. */
  setOff(obligation: string): boolean {
    return this.#state
      .rows(sql`SELECT DISTINCT trigger FROM ${TRANSITION} WHERE obligation = ${obligation}`)
      .map((row) => json<OccurrenceTrigger>(row.trigger))
      .some((trigger) => trigger.kind === "event" && this.#event(trigger.ref as Id<string>) === "goes");
  }
}

/** How something seen by all of these stands, or `null` where that turns on what can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
function together(on: readonly (StandsOutside | null)[]): StandsOutside | null {
  const [gone, stays] = (["goes", "apart"] as const).map((untold) => outsideTogether(on.map((one) => one ?? untold)));
  return gone === stays ? (stays ?? null) : null;
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function dutiesOutside(obligations: Obligations, whole: () => CallContext): OutsideReader {
  const state = ObligationsState.of(obligations);
  return (asked) => {
    const outside = new Outside(state.serve(), whole, asked);
    return (id) => together(outside.seenBy(id));
  };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function dutiesResting(obligations: Obligations, whole: () => CallContext): RestingReader {
  const state = ObligationsState.of(obligations);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const outside = new Outside(state, whole, asked);
    const kept: KeptOnDocuments[] = [];
    const doubtful: KeptOnDocuments[] = [];
    for (const row of state.rows(sql`SELECT id, withdrawn_at, proposal FROM ${OBLIGATION}`) as readonly Row[]) {
      const id = text(row.id) as Id<string>;
      const seenBy = outside.seenBy(id);
      if (seenBy.includes("hidden") || outside.isFallen(id)) continue;
      const standing = row.withdrawn_at === null;
      const goes = seenBy.includes("goes");
      if (standing) {
        // The acts on one that goes, and why it was proposed, go with it.
        const beside = goes ? [] : [...outside.acts(id), ...outside.proposedFrom(row)];
        if (seenBy.includes(null) || beside.includes(null)) return null;
        if (goes) kept.push({ id, on: seenBy.filter(isTold) });
        else if (beside.includes("goes")) kept.push({ id, on: LEFT_BEHIND });
      } else if (goes) kept.push({ id, on: ["goes"] });
      else if (seenBy.includes(null)) doubtful.push({ id, on: ["goes"] });
      // What cites it doesn't say which occurrence it is of, so it may be of one that goes.
      if (!goes && outside.setOff(id)) kept.push({ id, on: ["goes"] });
    }
    // What cites one that may go with the documents may rest on them.
    if (restingOutside(state.record, asked, doubtful).length > 0) return null;
    return restingOutside(state.record, asked, kept);
  };
}
