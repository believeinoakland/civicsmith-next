// What people does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A person
// fact read from it goes as one that a member expunges, and whoever might have seen it is told so. An identity claim that
// cites it stays between its two records, without what it said and with the ids of its documents, by which it is seen by
// nobody. A claim that only a line read from it corroborated says nothing of it, and organisations tells that the line is
// seen by nobody (`lineSeenBy`).
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { People } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { must } from "./outcome.ts";
import { KEPT, KEPT_OF_CONTACT, keepRemoved } from "./removed.ts";
import { text } from "./shapes.ts";
import { PeopleState, runIn } from "./state.ts";
import { CONTACT, EXPUNGED, IDENTITY_CLAIM, PERSON_FACT, PERSON_FACTS } from "./tables.ts";

/** Before that of organisations, time and entities, beneath, and after that of every package that rests on people. */
const PHASE = 31;

/** A validity that states neither bound. */
const UNBOUNDED = canonicalJson({ valid: { from: null, to: null } });

/** Of the documents named, those that people holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE EXISTS (SELECT 1 FROM ${PERSON_FACT} f WHERE f.document = d.value) OR EXISTS (SELECT 1 FROM ${CONTACT} f WHERE f.document = d.value) OR EXISTS (SELECT 1 FROM ${IDENTITY_CLAIM} c JOIN json_each(c.documents) o WHERE o.value = d.value AND c.basis <> '{}')`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Expunges each person fact read from the document by the fact's own id, by which it is told of, and keeps what is kept
 *  of one a member expunges. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeFacts(state: PeopleState, tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  for (const table of PERSON_FACTS)
    for (const { id, person } of runIn(
      tx,
      sql`SELECT id, person FROM ${table} WHERE document = ${document} ORDER BY seq`,
    )) {
      must(expunge(tx, table, { id: text(id) } as Row, ground, by, hold), "an expunging of a person fact");
      const kept = {
        item: text(id),
        what: "person_fact",
        person: text(person),
        documents: [document],
        events: [],
      } as const;
      keepRemoved(state, tx, table === CONTACT ? KEPT_OF_CONTACT : KEPT, kept);
    }
}

export function registerPeopleExpunged(people: People, scheduler: SchedulerHold): ReturnType<typeof registerConsumer> {
  return registerConsumer(scheduler, peopleExpunged(PeopleState.of(people)));
}

/** The consumer `people-expunged`. A claim keeps its two records, who made it, when and at what grade; its note and its
 *  basis say what the document does, and its validity is made of its documents' dates. */
// canon:2fvj3r — Expunging
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
const peopleExpunged = (state: PeopleState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "people-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    remove: (tx, _ctx, expunged) => {
      takeFacts(state, tx, expunged);
      runIn(
        tx,
        sql`UPDATE ${IDENTITY_CLAIM} SET basis = '{}', note = '', valid = ${UNBOUNDED} WHERE EXISTS (SELECT 1 FROM json_each(documents) o WHERE o.value = ${expunged.document})`,
      );
    },
    under: [],
  });
