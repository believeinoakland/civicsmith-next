// What people does once a document is expunged, or stays while its file gives way, by the consumer that `kernel/passages`
// makes (`whenExpunged`). A person fact read from it goes as one that a member expunges, and whoever might have seen it is
// told so. An identity claim that cites it, or whose identifier it alone stated of one of the two records, stays between
// them, without what it said and with the id of the document, by which it is seen by nobody. All of it goes by the hold's
// answer for the whole store, as what a member expunges here does. A claim that only a line read from it corroborated
// says nothing of it, and organisations tells that the line is seen by nobody (`lineSeenBy`); it is marked on both its
// records that one went so. Of a file, that goes which
// was read up to when it gave way, hidden since then by the reads themselves (`standing` of `PeopleState`), and nothing is
// kept that tells by which act; what was read in the copy stays.
import { canonicalJson, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  type ExpungedDocument,
  type FileWent,
  readBefore,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { People } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { claimRests, isStated, statedStill } from "./identity.ts";
import { isLineGone, keepClaimNote, keepFactNote, linesUnder } from "./notes.ts";
import { must } from "./outcome.ts";
import { KEPT, KEPT_OF_CONTACT, keepRemoved } from "./removed.ts";
import { json, text } from "./shapes.ts";
import { entityAt } from "./sight.ts";
import { PeopleState, runIn, type Standing } from "./state.ts";
import { CONTACT, EXPUNGED, IDENTITY_CLAIM, PERSON_FACTS } from "./tables.ts";

/** Before that of organisations, time and entities, beneath, and after that of every package that rests on people. */
const PHASE = 31;

/** A validity that states neither bound. */
const UNBOUNDED = canonicalJson({ valid: { from: null, to: null } });

type Went = DocumentWent | FileWent;

/** Up to when what was read of a document goes with what went, in the form in which a row says when it was made: `null`
 *  for all of it, with the document. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const untilOf = (went: Went): string | null =>
  went.went === "document" ? null : instantAt(Date.parse(went.until), "millisecond");

const goesWith = (went: Went, at: string): boolean => {
  const until = untilOf(went);
  return until === null || at <= until;
};

/** Keeps with each claim made before it was kept what states its identifier, as with any other. Where nothing states it
 *  any more of a record that held it, what stated it is among what went: a document expunged, or a letter by which the
 *  record itself says that an identifier went. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function keepStated(
  state: PeopleState,
  tx: Transaction,
  ctx: CallContext,
  asked: readonly Went[],
  stands: Standing,
): void {
  for (const row of runIn(
    tx,
    sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE stated_in IS NULL AND json_type(basis, '$.identifiers') IS NOT NULL`,
  )) {
    const stated = Object.entries(statedStill(state, row, stands)).map(([record, documents]) => {
      if (documents.length > 0) return [record, documents] as const;
      const told = new Set<string>((entityAt(state, ctx, record)?.removed ?? []).map((one) => one.document));
      const went = asked.filter((one) => one.went === "document" || told.has(one.document));
      return [record, went.map((one): string => one.document)] as const;
    });
    if (stated.length === 0 || stated.some(([, documents]) => documents.length === 0)) continue;
    const isLost = !isStated(statedStill(state, row, stands));
    const at = isLost ? null : state.readAt(...stated.flatMap(([, documents]) => documents));
    runIn(
      tx,
      sql`UPDATE ${IDENTITY_CLAIM} SET stated_in = ${canonicalJson(Object.fromEntries(stated))}, stated_at = ${at} WHERE id = ${text(row.id)}`,
    );
  }
}

/** The claims that a line alone may have taken. */
const linedClaims = (tx: Transaction): readonly Row[] =>
  runIn(tx, sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE basis <> '{}' AND lines <> '[]' AND withdrawn_at IS NULL`);

/** Whether a claim that a line of the document took with it is marked as that goes, by its row: where the line was read in
 *  a file that gave way, of which organisations keeps nothing, though the document may be expunged itself by now. */
const leavesMark = (state: PeopleState, row: Row, went: Went): boolean =>
  goesWith(went, text(row.made_at)) &&
  (went.went === "file" || readBefore(state.record, went.document, text(row.made_at) as Instant));

/** Of what went, what people holds anything of. */
function heldOf(state: PeopleState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  const stands = state.standing();
  keepStated(state, tx, ctx, asked, stands);
  const lined = linedClaims(tx);
  const named = canonicalJson(asked.map(({ document }) => document));
  // Each the document of what a row holds and when that was first read.
  const held = [
    ...PERSON_FACTS.map(
      (table) =>
        sql`SELECT document, min(made_at) AS at FROM ${table} WHERE document IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    ),
    sql`SELECT d.value AS document, min(c.made_at) AS at FROM ${IDENTITY_CLAIM} c JOIN json_each(c.documents) d WHERE c.basis <> '{}' AND d.value IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    sql`SELECT t.atom AS document, min(coalesce(c.stated_at, c.made_at)) AS at FROM ${IDENTITY_CLAIM} c JOIN json_tree(c.stated_in) t WHERE c.stated_in IS NOT NULL AND t.atom IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
  ].flatMap((statement) => runIn(tx, statement));
  return asked.filter(
    (went) =>
      held.some((row) => row.document === went.document && goesWith(went, text(row.at))) ||
      lined.some((row) => leavesMark(state, row, went) && isLineGone(state, row, went.document, stands)),
  );
}

/** Expunges each person fact that goes by the fact's own id, and keeps what is kept of one a member expunges, by which it is
 *  told of. Of one read in a file that gave way nothing is kept but the note that something read there went, though its
 *  document is expunged by now. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function takeFacts(state: PeopleState, tx: Transaction, went: ExpungedDocument): void {
  const { document, ground, by, hold } = went;
  for (const table of PERSON_FACTS)
    for (const row of runIn(
      tx,
      sql`SELECT id, person, document, made_at, withdrawn_at FROM ${table} WHERE document = ${document} ORDER BY seq`,
    )) {
      const { id, person, made_at: at } = row;
      if (!goesWith(went, text(at))) continue;
      keepFactNote(state, tx, row);
      must(expunge(tx, table, { id: text(id) } as Row, ground, by, hold), "an expunging of a person fact");
      if (readBefore(state.record, document, text(at) as Instant)) continue;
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

/** Expunges each identity claim that rests on what went, and writes it again under its own id without what it said: it
 *  keeps its two records, who made it, when and at what grade, and its withdrawal. Its note and its basis say what the
 *  document does, and its validity is made of its documents' dates. In the place of a line that goes with what it cites
 *  it names the line's document, since organisations keeps nothing of that line. One whose identifier something else states, the copy
 *  of the letter among it, stands, resting on that. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function takeClaims(state: PeopleState, tx: Transaction, went: ExpungedDocument): void {
  const { document, ground, by, hold } = went;
  const stands = state.standing();
  for (const row of linedClaims(tx))
    if (leavesMark(state, row, went) && isLineGone(state, row, document, stands)) keepClaimNote(state, tx, row, stands);
  for (const row of runIn(
    tx,
    sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE basis <> '{}' AND EXISTS (SELECT 1 FROM json_tree(json_array(json(documents), json(stated_in))) o WHERE o.atom = ${document}) ORDER BY seq`,
  )) {
    const id = text(row.id);
    const cites = claimRests(row).documents.includes(document) && goesWith(went, text(row.made_at));
    if (!cites) {
      if (row.stated_in === null || !goesWith(went, text(row.stated_at ?? row.made_at))) continue;
      const stated = statedStill(state, row, stands);
      const kept = json<typeof stated>(row.stated_in);
      const isLost = Object.keys(kept).some((one) => kept[one]?.includes(document) && stated[one]?.length === 0);
      if (!isLost) {
        // Where all that stated it of the other record went by an act of its own, that act takes it.
        const at = state.readAt(...Object.values(stated).flat());
        if (isStated(stated))
          runIn(
            tx,
            sql`UPDATE ${IDENTITY_CLAIM} SET stated_in = ${canonicalJson(stated)}, stated_at = ${at} WHERE id = ${id}`,
          );
        continue;
      }
    }
    must(expunge(tx, IDENTITY_CLAIM, { id }, ground, by, hold), "an expunging of what a claim says");
    const under = linesUnder(state, row, stands);
    const documents = [...new Set([...claimRests(row).documents, ...under.documents])];
    runIn(
      tx,
      sql`INSERT INTO ${IDENTITY_CLAIM} (seq, id, a, b, kind, basis, grade, note, valid, documents, lines, author, made_at, withdrawn_by, withdrawn_at, withdrawn_reason, stated_in, stated_at) VALUES (${Number(row.seq)}, ${id}, ${text(row.a)}, ${text(row.b)}, ${text(row.kind)}, '{}', ${text(row.grade)}, '', ${UNBOUNDED}, ${canonicalJson(cites ? documents : [document])}, ${canonicalJson([...under.lines])}, ${text(row.author)}, ${text(row.made_at)}, ${row.withdrawn_by ?? null}, ${row.withdrawn_at ?? null}, ${row.withdrawn_reason ?? null}, NULL, ${row.stated_at ?? null})`,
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
    files: true,
    tables: EXPUNGED,
    held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
    remove: () => {},
    under: [],
    stays: () => [],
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
