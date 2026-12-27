// What people does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A person
// fact read from it goes as one that a member expunges, and whoever might have seen it is told so. An identity claim that
// cites it, or whose identifier it alone stated of one of the two records, stays between them, without what it said and
// with the id of the document, by which it is seen by nobody. All of it goes by the hold's answer for the whole store, as
// what a member expunges here does. A claim that only a line read from it corroborated says nothing of it, and
// organisations tells that the line is seen by nobody (`lineSeenBy`).
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { People } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { claimRests, statedNow, statedStill } from "./identity.ts";
import { must } from "./outcome.ts";
import { KEPT, KEPT_OF_CONTACT, keepRemoved } from "./removed.ts";
import { text } from "./shapes.ts";
import { PeopleState, runIn } from "./state.ts";
import { CONTACT, EXPUNGED, IDENTITY_CLAIM, PERSON_FACT, PERSON_FACTS } from "./tables.ts";

/** Before that of organisations, time and entities, beneath, and after that of every package that rests on people. */
const PHASE = 31;

/** A validity that states neither bound. */
const UNBOUNDED = canonicalJson({ valid: { from: null, to: null } });

/** Of the documents named, those that people holds anything of. A claim made before it was kept what states its
 *  identifier is given that first. */
function heldOf(state: PeopleState, tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  for (const row of runIn(
    tx,
    sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE stated_in IS NULL AND json_type(basis, '$.identifiers') IS NOT NULL`,
  ))
    runIn(tx, sql`UPDATE ${IDENTITY_CLAIM} SET stated_in = ${statedNow(state, row)} WHERE id = ${text(row.id)}`);
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE EXISTS (SELECT 1 FROM ${PERSON_FACT} f WHERE f.document = d.value) OR EXISTS (SELECT 1 FROM ${CONTACT} f WHERE f.document = d.value) OR EXISTS (SELECT 1 FROM ${IDENTITY_CLAIM} c JOIN json_tree(json_array(json(c.documents), json(c.stated_in))) o WHERE o.atom = d.value AND c.basis <> '{}')`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Expunges each person fact read from the document by the fact's own id, by which it is told of, and keeps what is kept
 *  of one a member expunges. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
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

/** Expunges each identity claim that rests on the document, and writes it again under its own id without what it said: it
 *  keeps its two records, who made it, when and at what grade, and its withdrawal. Its note and its basis say what the
 *  document does, and its validity is made of its documents' dates. One whose identifier something else states stands,
 *  resting on that. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function takeClaims(state: PeopleState, tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  for (const row of runIn(
    tx,
    sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE basis <> '{}' AND EXISTS (SELECT 1 FROM json_tree(json_array(json(documents), json(stated_in))) o WHERE o.atom = ${document}) ORDER BY seq`,
  )) {
    const id = text(row.id);
    const cites = claimRests(row).documents.includes(document);
    const still = cites ? "lost" : statedStill(state, row);
    if (still !== "lost") {
      runIn(tx, sql`UPDATE ${IDENTITY_CLAIM} SET stated_in = ${canonicalJson(still)} WHERE id = ${id}`);
      continue;
    }
    must(expunge(tx, IDENTITY_CLAIM, { id }, ground, by, hold), "an expunging of what a claim says");
    runIn(
      tx,
      sql`INSERT INTO ${IDENTITY_CLAIM} (seq, id, a, b, kind, basis, grade, note, valid, documents, lines, author, made_at, withdrawn_by, withdrawn_at, withdrawn_reason, stated_in) VALUES (${Number(row.seq)}, ${id}, ${text(row.a)}, ${text(row.b)}, ${text(row.kind)}, '{}', ${text(row.grade)}, '', ${UNBOUNDED}, ${cites ? text(row.documents) : canonicalJson([document])}, ${text(row.lines)}, ${text(row.author)}, ${text(row.made_at)}, ${row.withdrawn_by ?? null}, ${row.withdrawn_at ?? null}, ${row.withdrawn_reason ?? null}, NULL)`,
    );
  }
}

export function registerPeopleExpunged(people: People, scheduler: SchedulerHold): ReturnType<typeof registerConsumer> {
  return registerConsumer(scheduler, peopleExpunged(PeopleState.of(people)));
}

/** The consumer `people-expunged`. */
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
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(state, tx, documents),
    remove: () => {},
    under: [],
    // Any hold in the team covers a person fact and a claim, whatever document it rests on.
    elsewhere: () => [
      {
        over: { form: "whole" },
        remove: (tx, _ctx, expunged) => {
          takeFacts(state, tx, expunged);
          takeClaims(state, tx, expunged);
        },
      },
    ],
  });
