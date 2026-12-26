// What this package does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). An
// adoption or an imposition that cites it stays for what names it by its id, with the document's id where its passage
// stood, by which nobody sees it: whether the norm binds is answered as if it weren't held, as since the document was
// deleted, and the feed tells it once as withdrawn.
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PlaceUndetermined } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { namedBy } from "./facts.ts";
import { type FactKind, tell } from "./feed.ts";
import { accept, must, refuse } from "./outcome.ts";
import { canonical, json, text } from "./shapes.ts";
import { appendRow, BindingState, runIn } from "./state.ts";
import { EXPUNGED, PLACE_UNDETERMINED, PROPOSAL, TABLE_OF, WITHDRAWAL } from "./tables.ts";

/** Before norms' own (32), and after that of every package that rests on this one. */
const PHASE = 31;

/** The kinds of fact that cite a passage. */
const CITING = ["adoption", "imposition"] as const satisfies readonly FactKind[];

/** Of the documents named, those that this package holds anything read from. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE d.value IN (SELECT json_extract(cites, '$.document') FROM ${TABLE_OF.adoption} WHERE json_type(cites, '$.extent') IS NOT NULL UNION SELECT json_extract(cites, '$.document') FROM ${TABLE_OF.imposition} WHERE json_type(cites, '$.extent') IS NOT NULL UNION SELECT json_extract(p.value, '$.document') FROM ${PLACE_UNDETERMINED} u, json_each(u.passages) p UNION SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.names), json(p.uptake))) t WHERE t.key = 'document')`,
  ).map((row) => text(row.document) as Id<string>);
}

/** The facts of the kind that still say where in one of the documents they were read. */
const readFrom = (kind: (typeof CITING)[number], documents: readonly string[]): Statement =>
  sql`SELECT * FROM ${TABLE_OF[kind]} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${canonicalJson(documents)})) ORDER BY write_order`;

/** What holds a passage of the document whose place in it was untold. */
const untoldIn = (document: string): Statement =>
  sql`SELECT u.subject, u.passages FROM ${PLACE_UNDETERMINED} u WHERE EXISTS (SELECT 1 FROM json_each(u.passages) p WHERE json_extract(p.value, '$.document') = ${document})`;

/** Tells the feed that each standing fact read from the documents is one no more. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: BindingState, tx: Transaction, documents: readonly string[]): void {
  for (const kind of CITING)
    for (const row of runIn(tx, readFrom(kind, documents))) {
      const fact = text(row.id);
      if (runIn(tx, sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact = ${fact}`).length > 0) continue;
      tell(tx, state.now(), { fact, is: kind, norms: namedBy(kind, row).norms, did: "withdrawn" });
    }
}

/** Writes each fact read from the document anew under its own id without its passage and, of an adoption, the day and
 *  the detail stated there; and the passages whose place was untold, without the document's. The norms, the body and an
 *  event it names, who recorded it, when and the member's own reason stand. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
function takeFacts(tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  const cites = canonical({ document });
  for (const kind of CITING)
    for (const { write_order: _, ...row } of runIn(tx, readFrom(kind, [document]))) {
      must(expunge(tx, TABLE_OF[kind], { id: row.id } as Row, ground, by, hold), "an expunging of what a fact cites");
      const start = kind === "adoption" && json<{ readonly event?: string }>(row.start).event === undefined;
      appendRow(tx, TABLE_OF[kind], {
        ...row,
        cites,
        ...(start && { start: "{}" }),
        ...(kind === "adoption" && { detail: "null" }),
      } as Row);
    }
  for (const { subject, passages } of runIn(tx, untoldIn(document))) {
    must(expunge(tx, PLACE_UNDETERMINED, { subject } as Row, ground, by, hold), "an expunging of undetermined places");
    const left = json<PlaceUndetermined>(passages).filter((one) => one.document !== document);
    if (left.length > 0) appendRow(tx, PLACE_UNDETERMINED, { subject, passages: canonical(left) } as Row);
  }
}

/** Of a proposal, takes what was proposed and what a member took up in its place, each where it cites the document: one
 *  not decided goes whole, and one decided keeps who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeProposals(tx: Transaction, document: string): void {
  const citing = (part: "proposed" | "taken") =>
    canonicalJson(
      runIn(
        tx,
        sql`SELECT DISTINCT p.id FROM ${PROPOSAL} p JOIN json_tree(iif(${part} = 'proposed', json_array(json(p.proposal), json(p.names)), json_array(json(p.uptake)))) t WHERE t.key = 'document' AND t.atom = ${document}`,
      ).map((row) => text(row.id)),
    );
  const proposed = citing("proposed");
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE adopted_as IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = 'null', names = NULL WHERE id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${citing("taken")}))`,
  );
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function bindingsFollowExpunged(
  bindings: C.NormBindings,
  scheduler: SchedulerHold,
): Outcome<true, C.RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> {
  const state = BindingState.of(bindings);
  const { store, record, clock } = state.given;
  const registered = registerConsumer(
    scheduler,
    whenExpunged({
      ...{ store, record, clock, producedBy: PRODUCED_BY, name: "bindings-expunged", tables: EXPUNGED },
      phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
      files: false,
      held: (tx, _ctx, documents) => heldOf(tx, documents),
      files: false,
      marks: (tx, _ctx, documents) => tellGone(state, tx, documents),
      remove: (tx, _ctx, { document }) => takeProposals(tx, document),
      under: [],
      // A fact rests on the norms it names too, and belongs to no document.
      elsewhere: (document) =>
        [...CITING.map((kind) => readFrom(kind, [document])), untoldIn(document)].every(
          (rows) => state.rows(rows).length === 0,
        )
          ? []
          : [{ over: { form: "whole" }, remove: (tx, _ctx, gone) => takeFacts(tx, gone) }],
    }),
  );
  return registered.ok
    ? accept(true)
    : refuse("registration_refused", { kernel: "kernel/scheduler", kernelCode: registered.code });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const bindingsExpungedUnderHold = (
  bindings: C.NormBindings,
  after: C.BindingsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<C.BindingsUnderHold>> =>
  despiteHold(
    BindingState.of(bindings).serve().given.store,
    PACKAGE_NAME,
    [TABLE_OF.adoption, TABLE_OF.imposition, PLACE_UNDETERMINED],
    after,
    limit,
  );
