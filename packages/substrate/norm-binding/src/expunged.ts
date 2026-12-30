// What this package does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). A fact that cites it stays for what names it by its id,
// with the document's id where its passage stood, by which nobody sees it: whether the norm binds is answered as if it
// weren't held, as since the document was deleted or the file gave way (`stands` in `src/state.ts`), and the feed tells
// it once as withdrawn. What was read in the copy that took a file's place stays.
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  forgetsWords,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Uptake, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import type { PlaceUndetermined } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { NORMS_FREE_WORDS, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { editionsBeside } from "./editions.ts";
import { namedBy } from "./facts.ts";
import { type FactKind, tell } from "./feed.ts";
import { accept, must, refuse } from "./outcome.ts";
import { canonical, json, text } from "./shapes.ts";
import { appendRow, BindingState, runIn } from "./state.ts";
import { CHANGE, EXPUNGED, PLACE_UNDETERMINED, PROPOSAL, TABLE_OF } from "./tables.ts";

/** Before norms' own (32), and after that of every package that rests on this one. */
const PHASE = 31;

/** The kinds of fact that cite a passage. */
const CITING = ["adoption", "imposition", "reliance", "outside"] as const satisfies readonly FactKind[];

type Went = DocumentWent | FileWent;

/** Whether what was read of the document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

/** Of what went, what this package holds anything read from. */
function heldOf(tx: Transaction, asked: readonly Went[]): readonly Went[] {
  const documents = canonicalJson(asked.map(({ document }) => document));
  const cited = CITING.flatMap((kind) =>
    runIn(
      tx,
      sql`SELECT json_extract(cites, '$.document') AS document, at FROM ${TABLE_OF[kind]} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${documents}))`,
    ),
  );
  const proposed = runIn(
    tx,
    sql`SELECT document, at FROM (SELECT t.atom AS document, p.made_at AS at FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.names))) t WHERE t.key = 'document' UNION SELECT t.atom, p.taken_at FROM ${PROPOSAL} p JOIN json_tree(p.uptake) t WHERE t.key = 'document') WHERE document IN (SELECT value FROM json_each(${documents}))`,
  );
  return asked.filter(
    (went) =>
      [...cited, ...proposed].some((row) => row.document === went.document && goesWith(went, row.at)) ||
      untoldIn((statement) => runIn(tx, statement), went).length > 0,
  );
}

type Rows = (statement: Statement) => readonly Row[];

/** The facts of the kind that still say where they were read in what went. */
const readFrom = (rows: Rows, kind: (typeof CITING)[number], went: Went): readonly Row[] =>
  rows(
    sql`SELECT * FROM ${TABLE_OF[kind]} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') = ${went.document} ORDER BY write_order`,
  ).filter(({ at }) => goesWith(went, at));

/** What holds a passage of what went whose place in it was untold: each goes by when the fact or the proposal that it
 *  is held beside was made, and one of a proposal that is gone goes whenever that was. */
const untoldIn = (rows: Rows, went: Went): readonly Row[] =>
  rows(
    sql`SELECT u.subject, u.passages, coalesce((SELECT at FROM ${TABLE_OF.adoption} WHERE id = u.subject), (SELECT at FROM ${TABLE_OF.imposition} WHERE id = u.subject), (SELECT at FROM ${TABLE_OF.reliance} WHERE id = u.subject), (SELECT at FROM ${TABLE_OF.outside} WHERE id = u.subject), (SELECT made_at FROM ${PROPOSAL} WHERE id = u.subject)) AS at FROM ${PLACE_UNDETERMINED} u WHERE EXISTS (SELECT 1 FROM json_each(u.passages) p WHERE json_extract(p.value, '$.document') = ${went.document})`,
  ).filter(({ at }) => at === null || goesWith(went, at));

/** Tells the feed, once, that each standing fact read from what went is one no more. One that a hold kept is told of
 *  with the first of what goes, and not again with a later file or the document. */
// canon:tnxf4b — The removal of cited material is never silent
function tellGone(state: BindingState, tx: Transaction, ctx: CallContext, went: Went): void {
  for (const kind of CITING)
    for (const row of readFrom((statement) => runIn(tx, statement), kind, went)) {
      const fact = text(row.id);
      if (runIn(tx, sql`SELECT subject FROM ${CHANGE} WHERE subject = ${fact} AND did = 'withdrawn'`).length > 0)
        continue;
      const beside = kind === "adoption" ? editionsBeside(state, ctx, text(row.norm), text(row.body)) : [];
      tell(tx, state.now(), { fact, is: kind, norms: [...namedBy(kind, row).norms, ...beside], did: "withdrawn" });
    }
}

/** Writes each fact read from what went anew under its own id without its passage and, of an adoption, the day and
 *  the detail stated there, how much of the norm it or an imposition took in, or of an office outside, the days; and
 *  the passages whose place was untold, without the document's. The norms, the body and an
 *  event it names, who recorded it, when and the member's own reason stand. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
function takeFacts(tx: Transaction, went: ExpungedDocument): void {
  const { document, ground, by, hold } = went;
  const rows = (statement: Statement) => runIn(tx, statement);
  const cites = canonical({ document });
  const untold = untoldIn(rows, went);
  for (const kind of CITING)
    for (const { write_order: _, ...row } of readFrom(rows, kind, went)) {
      must(expunge(tx, TABLE_OF[kind], { id: row.id } as Row, ground, by, hold), "an expunging of what a fact cites");
      const start = kind === "adoption" && json<{ readonly event?: string }>(row.start).event === undefined;
      appendRow(tx, TABLE_OF[kind], {
        ...row,
        cites,
        ...(start && { start: "{}" }),
        ...(kind === "adoption" && { detail: "null" }),
        ...((kind === "adoption" || kind === "imposition") && { takes: null }),
        ...(kind === "outside" && { first_day: "{}", last_day: "{}" }),
      } as Row);
    }
  for (const { subject, passages } of untold) {
    must(expunge(tx, PLACE_UNDETERMINED, { subject } as Row, ground, by, hold), "an expunging of undetermined places");
    const left = json<PlaceUndetermined>(passages).filter((one) => one.document !== document);
    if (left.length > 0) appendRow(tx, PLACE_UNDETERMINED, { subject, passages: canonical(left) } as Row);
  }
}

/** Of a proposal, takes what was proposed and what a member took up in its place, each where it was read from what
 *  went: one not decided goes whole, and one decided keeps who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeProposals(tx: Transaction, went: Went): void {
  const citing = (rows: readonly Row[]) =>
    canonicalJson(rows.filter(({ at }) => goesWith(went, at)).map((row) => text(row.id)));
  const { document } = went;
  const proposed = citing(
    runIn(
      tx,
      sql`SELECT DISTINCT p.id, p.made_at AS at FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.names))) t WHERE t.key = 'document' AND t.atom = ${document}`,
    ),
  );
  const taken = citing(
    runIn(
      tx,
      sql`SELECT DISTINCT p.id, p.taken_at AS at FROM ${PROPOSAL} p JOIN json_tree(p.uptake) t WHERE t.key = 'document' AND t.atom = ${document}`,
    ),
  );
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE adopted_as IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = 'null', names = NULL, aside_reason = NULL WHERE id IN (SELECT value FROM json_each(${proposed}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${taken}))`,
  );
}

/** Removes the words of what a run proposed, once something it had read is expunged: of one open, all of it where they are
 *  the proposal; of one decided, what a member didn't make their own, and why it was set aside. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetNormsWords = (state: BindingState): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from} AND proposal <> 'null'`,
      )) {
        const [key, held] = [{ id: text(row.id) }, json<C.NormsProposal>(row.proposal)];
        const taken = row.uptake === null ? null : json<Uptake<C.NormsProposal>>(row.uptake);
        const left = withoutFreeWords(NORMS_FREE_WORDS, held, taken);
        if (left === null && row.adopted_as === null && row.aside_by === null) {
          rows.take(PROPOSAL, key);
          rows.take(PLACE_UNDETERMINED, { subject: key.id });
        } else if (left !== held || row.aside_reason !== null)
          rows.put(PROPOSAL, key, row, {
            proposal: canonical(left),
            names: left === null ? null : (row.names ?? null),
            aside_reason: null,
          });
      }
    },
  });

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
      held: (tx, _ctx, went) => heldOf(tx, went),
      files: true,
      marks: (tx, ctx, went) => {
        for (const one of went) tellGone(state, tx, ctx, one);
      },
      remove: (tx, _ctx, went) => takeProposals(tx, went),
      under: [],
      stays: () => [],
      // A fact rests on the norms it names too, and belongs to no document.
      elsewhere: (went) => {
        const rows = (statement: Statement) => state.rows(statement);
        return [...CITING.map((kind) => readFrom(rows, kind, went)), untoldIn(rows, went)].every(
          (held) => held.length === 0,
        )
          ? []
          : [{ over: { form: "whole" }, remove: (tx, _ctx, gone) => takeFacts(tx, gone) }];
      },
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
    [...CITING.map((kind) => TABLE_OF[kind]), PLACE_UNDETERMINED, PROPOSAL, EXPUNGED.gaveWay],
    after,
    limit,
  );
