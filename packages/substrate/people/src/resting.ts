// What here rests on documents about to be limited to some projects, by no edge of the record, and how an identity claim
// or a person fact would then stand. Each is seen only with everything it names, so it goes with the first of them to
// go; what it names besides is left behind.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import {
  documentOutside,
  goneOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { People } from "../contract.ts";
import { claimRests, claimRow, claimStands, claimWent } from "./identity.ts";
import { factRow, factStands } from "./people.ts";
import { text } from "./shapes.ts";
import { PeopleState, type Standing } from "./state.ts";
import { IDENTITY_CLAIM, PERSON_FACTS } from "./tables.ts";

/** How what each thing here is seen by stands, once the documents asked are limited. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
class Outside {
  readonly #state: PeopleState;
  readonly #within: readonly Id<string>[];
  readonly #document: (bundle: Id<string>) => StandsOutside;
  readonly #event: (event: Id<string>) => StandsOutside;
  readonly #gone: (went: readonly string[]) => StandsOutside;
  readonly #stands: Standing;

  constructor(state: PeopleState, asked: LimitAsked) {
    this.#state = state;
    this.#within = asked.within;
    this.#document = documentOutside(state.record, asked);
    this.#event = eventsOutside(state.time, asked);
    this.#gone = goneOutside(state.record, asked);
    this.#stands = state.standing();
  }

  /** A document by which a line since expunged was seen: one removed too stands as it was limited when it went, and one
   *  purged is seen by nobody. */
  #whenHeld(document: Id<string>): StandsOutside {
    const { record } = this.#state;
    const limited = wholeRestriction(record, document);
    if (purgedBundle(record, document) || limited?.every((one) => this.#within.includes(one))) return "hidden";
    return this.#document(document);
  }

  /** What a line that a claim names adds to how the claim stands: how the line does. One since expunged is not itself
   *  left behind, so it adds something only while it hides the claim. One that part of what it is seen by hides already
   *  adds each part, so that the claim it hides counts for nothing though another part goes. One that went with its
   *  document or its file, or of which nothing is kept, stands as `goneOutside` says. */
  #line(line: string): readonly StandsOutside[] {
    const by = lineSeenBy(this.#state.organisations, line as Id<string>);
    if (by === null || by.purged) return [this.#gone(by?.documents ?? [])];
    const on = [
      ...by.documents.map((document) => (by.held ? this.#document(document) : this.#whenHeld(document))),
      ...by.events.map((event) => this.#event(event)),
    ];
    if (on.includes("hidden")) return on;
    const stands = outsideTogether(on);
    return by.held || stands === "goes" ? [stands] : [];
  }

  /** An identity claim: each document it cites, and each line that corroborates it; once what it says stands no
   *  more, as `goneOutside` says too, `hidden` settling it. */
  claim(row: Row): readonly StandsOutside[] {
    const gone = claimStands(this.#state, row, this.#stands) ? [] : [this.#gone(claimWent(row, this.#stands))];
    if (gone.includes("hidden")) return gone;
    const { documents, lines } = claimRests(row);
    return [
      ...gone,
      ...documents.map((document) => this.#document(document as Id<string>)),
      ...lines.flatMap((line) => this.#line(line)),
    ];
  }

  personFact(row: Row): readonly StandsOutside[] {
    const document = text(row.document);
    return [factStands(row, this.#stands) ? this.#document(document as Id<string>) : this.#gone([document])];
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function peopleOutside(people: People): OutsideReader {
  const state = PeopleState.of(people);
  return (asked) => {
    const outside = new Outside(state.serve(), asked);
    return (id) => {
      const claim = claimRow(state, id);
      if (claim !== null) return outsideTogether(outside.claim(claim));
      const fact = factRow(state, id);
      return outsideTogether(fact === null ? [] : outside.personFact(fact.row));
    };
  };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function peopleResting(people: People): RestingReader {
  const state = PeopleState.of(people);
  return (documents, within, projects) => {
    const asked = { documents, within, projects };
    const outside = new Outside(state.serve(), asked);
    const kept: KeptOnDocuments[] = [];
    /** Keeps a thing that goes; one withdrawn is no longer left behind, and only what cites it still rests on it. */
    const keep = (row: Row, on: readonly StandsOutside[]): void => {
      if (!on.includes("goes") || on.includes("hidden")) return;
      kept.push({ id: text(row.id) as Id<string>, on: row.withdrawn_at === null ? on : ["goes"] });
    };
    for (const row of state.rows(sql`SELECT * FROM ${IDENTITY_CLAIM}`)) keep(row, outside.claim(row));
    const limited = canonicalJson(documents);
    for (const table of PERSON_FACTS)
      for (const row of state.rows(
        sql`SELECT * FROM ${table} WHERE document IN (SELECT value FROM json_each(${limited}))`,
      ))
        keep(row, outside.personFact(row));
    return restingOutside(state.record, asked, kept);
  };
}
