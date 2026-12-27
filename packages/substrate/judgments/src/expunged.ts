// What judgments does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`): the caption's passage goes from every version of a proceeding's facet that cites the document, and with it the number and
// the description, which a member read there. In a document that a call may not see, all three are answered as none
// already, and nothing rests on them; read in a file that gave way, they are hidden from everybody from the moment it
// did (`src/proceedings.ts`). A number or a description that the version before says too, from a source that stays, is
// noted as such (`restated`), so that whoever may see that source reads it on. A version made since is of the copy and stays; whoever may see that document
// is told that something read there went, from that moment and once it is removed alike. What a judgment read from the document stands in the core, which
// takes it out.
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  keepRemovedNote,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { EXPUNGED, FACET, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { restatedIn, versionsUpTo } from "./given.ts";
import { accept, must, refuse } from "./outcome.ts";
import { captionNoted, captionRead } from "./proceedings.ts";
import { JudgmentsState, placeOf, runIn } from "./state.ts";

/** Before the core's own (32), on which judgments rests. */
const PHASE = 26;

/** What a version says in the place of what was read from its caption. */
const GONE = { number: "", description: "", caption: null, caption_undetermined: null };

/** The versions of facets whose caption lies in one of the documents. */
const captionedBy = (documents: readonly string[]) =>
  sql`SELECT f.*, json_extract(f.caption, '$.document') AS document FROM ${FACET} f WHERE json_extract(f.caption, '$.document') IN (SELECT value FROM json_each(${canonicalJson(documents)})) ORDER BY f.proceeding, f.version`;

/** Whether a version goes with what went: each that its document captions, or, of a file, each made while it stood. */
const goesWith = (went: DocumentWent | FileWent, row: Row): boolean =>
  row.document === went.document &&
  (went.went === "document" || Date.parse(String(row.made_at)) <= Date.parse(went.until));

/** Adds each version again under its own key without its caption, its number and its description, in the place it was
 *  written in; and of a file, the mark by which that is told. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeCaptions(state: JudgmentsState, tx: Transaction, went: ExpungedDocument): void {
  const { document, ground, by, hold } = went;
  for (const held of runIn(tx, captionedBy([document])).filter((row) => goesWith(went, row))) {
    const { write_order: _, document: _of, ...row } = held;
    const { proceeding, version } = held;
    const same = restatedIn(runIn(tx, versionsUpTo(proceeding as Id<string>, Number(version))));
    const restated = same.length === 0 ? null : canonicalJson(same);
    if (went.went === "file") {
      const caption = JSON.parse(String(held.caption)) as CitedPassage;
      keepRemovedNote(tx, state.keepsNotes(), captionNoted(held), [captionRead(held, caption)]);
    }
    must(expunge(tx, FACET, { proceeding, version } as Row, ground, by, hold), "an expunging of a facet's version");
    must(
      append(tx, FACET, { ...row, ...GONE, restated, place: placeOf(held) }),
      "a facet's version without its caption",
    );
  }
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function judgmentsFollowExpunged(
  judgments: C.Judgments,
  record: RecordHold,
  scheduler: SchedulerHold,
): Outcome<true, C.RegistrationRefused, { readonly kernelCode?: string }> {
  const state = JudgmentsState.of(judgments);
  const { store, clock } = state.given;
  state.record = record;
  const registered = registerConsumer(
    scheduler,
    whenExpunged({
      ...{ store, record, clock, producedBy: PRODUCED_BY, tables: EXPUNGED },
      name: "judgments-expunged",
      phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
      files: true,
      held: (tx, _ctx, went) => {
        const rows = runIn(tx, captionedBy(went.map(({ document }) => document)));
        return went.filter((one) => rows.some((row) => goesWith(one, row)));
      },
      // A facet is of no one document, so its versions go by the hold's answer for the whole store.
      remove: () => {},
      under: [],
      stays: () => [],
      elsewhere: () => [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeCaptions(state, tx, expunged) }],
    }),
  );
  return registered.ok ? accept(true) : refuse("registration_refused", { kernelCode: registered.code });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const judgmentsExpungedUnderHold = (
  judgments: C.Judgments,
  after: C.JudgmentsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<C.JudgmentsUnderHold>> =>
  despiteHold(JudgmentsState.of(judgments).given.store, PACKAGE_NAME, [FACET, EXPUNGED.gaveWay], after, limit);
