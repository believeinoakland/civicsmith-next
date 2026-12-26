// What tells a norm's text again in another file, without a word of it: the digests of the files it lay in, of each
// original that one is a redacted copy of and of the archives that hold it, the digest of its text as read, and the
// addresses it was captured from. It is kept from the declaring on, so that it is there once the document is expunged,
// and looked over at every firing, since a document may be read anew or come in again. No read answers any of it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { parseSha256, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DocumentId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isObject, text } from "./shapes.ts";
import { NormsState, runIn } from "./state.ts";
import { MARKED_TO, NORM, TEXT_MARK } from "./tables.ts";

const KINDS = ["made", "within", "at", "text"] as const;
/** The marks of a document: `made`, its file and each original that it is a redacted copy of; `within`, the archives that
 *  any of these was cut from; `at`, the addresses they are of, each as its digest; and `text`, its text as read. */
export type Marks = { readonly [Of in (typeof KINDS)[number]]: ReadonlySet<string> };
type Gathered = { readonly [Of in keyof Marks]: Set<string> };
const none = (): Gathered => ({ made: new Set(), within: new Set(), at: new Set(), text: new Set() });

export const registerTextsRead: typeof C.registerTextsRead = (norms, texts) => {
  const state = NormsState.of(norms);
  if (state.texts !== null || state.served) return refuse("slot_closed");
  state.texts = texts;
  return accept(true);
};

// ---- the marks as they are read now ----

/** Adds what the receipts of these files tell of where each came from, one original after another. */
function gather(state: NormsState, ctx: CallContext, files: Iterable<string>, into: Gathered): void {
  const seen = new Set<string>();
  const from = [...files];
  for (let one = from.pop(); one !== undefined; one = from.pop()) {
    if (seen.has(one)) continue;
    seen.add(one);
    into.made.add(one);
    for (const receipt of receiptsOf(state.given.provenance, ctx, one as Sha256Hex)) {
      const address = addressOf(receipt);
      if (address !== null) into.at.add(sha256(address));
      for (const { evidence } of receipt.hops) {
        const { container, original } = factsOf(evidence);
        if (typeof container === "string") into.within.add(container);
        if (typeof original === "string") from.push(original);
      }
    }
  }
}
function factsOf(evidence: string): Readonly<Record<string, unknown>> {
  try {
    const facts: unknown = JSON.parse(evidence);
    return isObject(facts) ? facts : {};
  } catch {
    return {};
  }
}
/** The address a file was found at. One cut back names no one document, and nor does that of another team's case or of
 *  a register, which every file of it has. */
function addressOf({ hops, route, addressCut }: Receipt): string | null {
  const locator = hops[0]?.asserts.locator;
  if (addressCut || route === "imported" || route === "register_part") return null;
  return locator?.locator === "address" ? locator.address : null;
}

/** The captured file of a document, `null` where the call sees none. */
function captureOf(state: NormsState, ctx: CallContext, document: string): string | null {
  const view = readBundle(state.record, ctx, document as Id<string>);
  if (!view.ok || view.value.capture === null) return null;
  const file = view.value.files.find(({ path }) => path === view.value.capture);
  return file?.sha256 ?? null;
}

const kept = (state: NormsState, document: string, tx: Transaction | null = null) =>
  state
    .rowsIn(tx, sql`SELECT kind, mark, reading FROM ${TEXT_MARK} WHERE document = ${document}`)
    .map((row) => ({ kind: text(row.kind) as keyof Marks, mark: text(row.mark), reading: text(row.reading) }));

/** The marks of a document, or of a file by its digest, as the call may read them. To the scheduler's call, whose asker
 *  keeps them, those kept of a norm's document are among them; to any other they aren't, since an original's address is
 *  told to nobody who sees its copy alone. The text is read where it is asked for and no digest of it is kept. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function marksOf(state: NormsState, ctx: CallContext, asked: string, withText: boolean): Marks {
  const marks = none();
  if (ctx.class === "scheduler") for (const { kind, mark } of kept(state, asked)) marks[kind].add(mark);
  const isFile = parseSha256(asked).ok;
  const capture = isFile ? asked : captureOf(state, ctx, asked);
  gather(state, ctx, capture === null ? marks.made : [...marks.made, capture], marks);
  if (withText && !isFile && capture !== null && marks.text.size === 0) {
    const digest = state.texts?.digestOf(asked as DocumentId) ?? null;
    if (digest !== null) marks.text.add(digest);
  }
  return marks;
}

const meet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => [...a].some((one) => b.has(one));
/** How two files stand to each other: `text`, one holds the text of the other, being of the same bytes, a redacted copy
 *  of it, its original or another copy of that one, an archive that has it or a file of one, or read as the same text;
 *  `address`, they were served at one address, and nobody has said that their texts are one; or `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function tieOf(one: Marks, other: Marks): "text" | "address" | null {
  const isSame =
    meet(one.made, other.made) ||
    meet(one.made, other.within) ||
    meet(one.within, other.made) ||
    meet(one.text, other.text);
  return isSame ? "text" : meet(one.at, other.at) ? "address" : null;
}

// ---- keeping them ----

type Mark = { readonly document: string; readonly kind: keyof Marks; readonly mark: string; readonly reading: string };

/** The marks of these documents that aren't kept yet, as the call reads them. */
export function marksToKeep(state: NormsState, ctx: CallContext, documents: Iterable<string>): readonly Mark[] {
  const all: Mark[] = [];
  for (const document of new Set(documents)) {
    const capture = captureOf(state, ctx, document);
    if (capture === null) continue;
    const held = kept(state, document);
    const now = none();
    gather(state, ctx, [capture], now);
    for (const kind of ["made", "within", "at"] as const)
      for (const mark of now[kind])
        if (!held.some((one) => one.kind === kind && one.mark === mark))
          all.push({ document, kind, mark, reading: "" });
    const reading = state.texts?.readingOf(document as DocumentId) ?? null;
    if (reading === null || held.some((one) => one.kind === "text" && one.reading === reading)) continue;
    const mark = state.texts?.digestOf(document as DocumentId) ?? null;
    if (mark !== null) all.push({ document, kind: "text", mark, reading });
  }
  return all;
}

/** Keeps the marks, but for any that was kept meanwhile. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function keepMarks(state: NormsState, tx: Transaction, marks: readonly Mark[]): void {
  for (const mark of marks) {
    const isKept = kept(state, mark.document, tx).some(
      (one) => one.kind === mark.kind && one.mark === mark.mark && one.reading === mark.reading,
    );
    if (!isKept) must(append(tx, TEXT_MARK, mark), "a mark of a norm's text");
  }
}

/** Before what follows an expunging (32), and after what brings documents in and reads them. */
const PHASE = 31;
/** The most documents one firing looks over: a receipt or two is read of each. */
const LOOKED_OVER = 200;

/** Looks over the marks of the norms' documents, all of them at each firing but where they are more than one reaches:
 *  whatever reads a document anew or brings it in again leaves a firing at hand, and tells nobody here of it. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const marksConsumer = (state: NormsState): ConsumerSpec => ({
  name: "norms-text-marks",
  phase: must(parsePhase(PHASE), "the phase of the marks of norms' texts"),
  wake: () => null,
  due: () => "every_firing",
  holdsItself: false,
  async run(ctx) {
    const [from] = state.rows(sql`SELECT document FROM ${MARKED_TO}`);
    const documents = state
      .rows(
        sql`SELECT DISTINCT json_extract(t.value, '$.document') AS document FROM ${NORM} n, json_each(n.held, '$.text') t WHERE n.held_state = 'text' AND json_extract(t.value, '$.document') > ${text(from?.document ?? "")} ORDER BY document LIMIT ${LOOKED_OVER}`,
      )
      .map(({ document }) => text(document));
    const marks = marksToKeep(state, ctx, documents);
    const last = documents.length === LOOKED_OVER ? (documents.at(-1) ?? null) : null;
    if (marks.length > 0 || last !== null || from !== undefined)
      must(
        state.transact(ctx, (tx) => {
          keepMarks(state, tx, marks);
          runIn(tx, sql`DELETE FROM ${MARKED_TO}`);
          if (last !== null) runIn(tx, sql`INSERT INTO ${MARKED_TO} (one, document) VALUES (1, ${last})`);
          return accept(true);
        }),
        "the marks of norms' texts",
      );
    return { endedRows: false };
  },
});
