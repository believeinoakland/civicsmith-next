// What this package does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). A row stays with its act, its part, its document's id, who made it and when,
// and what was read is taken out of it; it is answered to nobody from the commit in which the document went (`stands` in
// `src/state.ts`), and `removedFrom` in `src/reading.ts` tells whoever may know that something went. What was read in the
// copy that took a file's place stays. A column that comes to hold what a document says is emptied here.
// Beside it stands what forgets an AI's own words once any document that its run had read is expunged
// (`forgetOfficeActsWords`).
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import { type DocumentWent, despiteHold, type FileWent, forgetsWords, whenExpunged } from "@civicsmith/kernel-passages";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { OFFICE_ACTS_FREE_WORDS, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { canonical, json, text } from "./shapes.ts";
import { ActsState, runIn } from "./state.ts";
import { EXPUNGED, PROPOSAL, SAID } from "./tables.ts";
import { takenIn } from "./told.ts";

/** Before obligations' own (29). */
const PHASE = 28;

type Went = DocumentWent | FileWent;

/** Whether what was read of the document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

type Read = { readonly said: readonly Row[]; readonly proposed: readonly Row[]; readonly taken: readonly Row[] };

/** What still holds something read of what went: rows said, proposals, and what a member took up in place of one. */
function readFrom(tx: Transaction, went: Went): Read {
  const { document } = went;
  const goes = ({ at }: Row): boolean => goesWith(went, at);
  return {
    said: runIn(tx, sql`SELECT id, at FROM ${SAID} WHERE document = ${document} AND says IS NOT NULL`).filter(goes),
    proposed: runIn(
      tx,
      sql`SELECT id, made_at AS at FROM ${PROPOSAL} WHERE json_extract(proposal, '$.cites.document') = ${document}`,
    ).filter(goes),
    taken: runIn(
      tx,
      sql`SELECT id, taken_at AS at FROM ${PROPOSAL} WHERE json_extract(uptake, '$.content.cites.document') = ${document}`,
    ).filter(goes),
  };
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:2fvj3r — Expunging
function take(tx: Transaction, went: Went): void {
  const { said, proposed, taken } = readFrom(tx, went);
  const ids = (rows: readonly Row[]): string => canonicalJson(rows.map(({ id }) => text(id)));
  runIn(
    tx,
    sql`UPDATE ${SAID} SET says = NULL, words = NULL, cites = NULL, unchecked = NULL, in_text = NULL, said_by = NULL, decided = NULL, until_day = NULL, withdrawn_reason = NULL WHERE id IN (SELECT value FROM json_each(${ids(said)}))`,
  );
  // One not decided goes whole; one decided keeps who decided it, when, and as what.
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE taken_as IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${ids(proposed)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = 'null', aside_reason = NULL WHERE id IN (SELECT value FROM json_each(${ids(proposed)}))`,
  );
  // Why an AI proposed it, left as it was in an edit, was the member's own by that edit alone, and goes with it: what it
  // rests on may be gone already, and then nobody could be told it from here on, nor would anything else remove it.
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content'), proposal = iif(machine = 1 AND json_extract(proposal, '$.why') = json_extract(uptake, '$.content.why'), json_set(proposal, '$.why', ''), proposal) WHERE id IN (SELECT value FROM json_each(${ids(taken)}))`,
  );
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function officeActsFollowExpunged(
  acts: C.OfficeActs,
  scheduler: SchedulerHold,
): Outcome<true, C.RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> {
  const { store, record, clock } = ActsState.of(acts).given;
  const registered = registerConsumer(
    scheduler,
    whenExpunged({
      store,
      record,
      clock,
      producedBy: PRODUCED_BY,
      name: "office-acts-expunged",
      phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
      tables: EXPUNGED,
      files: true,
      held: (tx, _ctx, asked) =>
        asked.filter((went) => Object.values(readFrom(tx, went)).some((rows: readonly Row[]) => rows.length > 0)),
      remove: (tx, _ctx, went) => take(tx, went),
      under: [],
      stays: () => [],
    }),
  );
  return registered.ok
    ? accept(true)
    : refuse("registration_refused", { kernel: "kernel/scheduler", kernelCode: registered.code });
}

/** Removes for good why an AI proposed what it did from an instant on, once something that its run had read is expunged,
 *  and why members set that aside, which may quote it. The rest of what it proposes is its document's, and stays, as does
 *  what a member took up: why, where they took it as it was told them, or left it so in an edit whose document stands. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetOfficeActsWords = (state: ActsState): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from}`,
      )) {
        const held = json<C.StatementProposal | null>(row.proposal);
        const taken = takenIn(row, ({ document }, at) => state.stands(document, at));
        const left = held === null ? null : withoutFreeWords(OFFICE_ACTS_FREE_WORDS, held, taken);
        if (left !== held || row.aside_reason !== null)
          rows.put(PROPOSAL, { id: text(row.id) }, row, { proposal: canonical(left), aside_reason: null });
      }
    },
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const officeActsExpungedUnderHold = (
  acts: C.OfficeActs,
  after: C.OfficeActsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<C.OfficeActsUnderHold>> =>
  despiteHold(ActsState.of(acts).serve().given.store, PACKAGE_NAME, [EXPUNGED.gaveWay, PROPOSAL], after, limit);
