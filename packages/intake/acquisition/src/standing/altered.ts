// Judging the bytes of a document that a worker said are not those captured, by reading its file whole.
//
// A worker's word is not enough to take a text away, since it may err; and once the bytes are found altered they are read
// again each day, since only the bytes themselves say that they are back.
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
import { heldDocuments } from "@civicsmith/intake-capture";
import { readForUse, useOf } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, instantAt, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type BytesRow, bytesOf, putBytes } from "../bytes.ts";
import { documentRow } from "../documents.ts";
import {
  beginTry,
  disownAll,
  failTry,
  finish,
  goOn,
  type Held,
  isOurs,
  passTry,
  putOff,
  takeBackTry,
  type Worker,
  wakeDocument,
} from "../queue.ts";
import type { State } from "../state.ts";
import { accept, DAY } from "../values.ts";
import { startAnew } from "./anew.ts";
import { cameBack } from "./following.ts";

const RANGE = 4 * 1024 * 1024;
const STEP = "whole";
/** What a turn judges; `null` where there is nothing to judge or the file may not be read now, the row being moved. */
function begin(state: State, ctx: CallContext, held: Held): BytesRow | null {
  const { document } = held;
  return state.transact(null, (tx) => {
    if (!isOurs(state, held)) return accept<BytesRow | null>(null);
    const row = bytesOf(state, document);
    const use = useOf(state.given.safety, ctx, document, null);
    if (!use.ok) disownAll(tx, document);
    else if (!row.doubted && row.altered === null) finish(state, tx, held);
    // Out of use for a reason of file safety's, it is read as it comes back.
    else if (use.value.use === "held") putOff(state, tx, held, null);
    else return accept<BytesRow | null>(row);
    return accept<BytesRow | null>(null);
  }).value;
}
type Judged = "captured" | "altered" | { readonly read: number; readonly hash: BytesRow["hash"] };
/** Reads the file on until its end or the turn's; or answers the code by which a range was refused. */
async function readOn(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  { read, hash }: BytesRow,
  until: number,
): Promise<{ readonly judged: Judged } | { readonly refused: string }> {
  const [file] = heldDocuments(state.given.capturing, ctx, [document]);
  if (file === null || file === undefined || file.capture === null) return { refused: "document_unknown" };
  const stream = startSha256(hash ?? undefined);
  for (let at = read; ; ) {
    const range = await readForUse(state.given.safety, ctx, document, null, { offset: at, length: RANGE });
    // One that has no such range ends before it.
    if (!range.ok && range.code !== "range_malformed") return { refused: range.code };
    const { bytes, size } = range.ok ? range.value : { bytes: new Uint8Array(), size: at };
    if (size !== file.bytes) return { judged: "altered" };
    stream.update(bytes);
    at += bytes.length;
    if (at >= size || bytes.length === 0) return { judged: stream.digest() === file.capture ? "captured" : "altered" };
    if (state.now() >= until) return { judged: { read: at, hash: stream.snapshot() } };
  }
}

const tomorrow = (state: State): Instant => instantAt(state.now() + DAY, "millisecond");
/** `bytes`: whether a document's bytes are those captured. It asks file safety itself for use, since the document is held
 *  here for the very thing it judges. */
export const bytesWorker: Worker = {
  turn: async (state, ctx, held, until) => {
    const row = begin(state, ctx, held);
    if (row === null) return;
    const { document } = held;
    const go = beginTry(state, held, STEP);
    if (!go.go) return go.why === "lost" ? undefined : bytesWorker.end(state, ctx, held, go.code);
    const got = await readOn(state, ctx, document, row, until);
    const isSpent = state.transact(null, (tx) => {
      if (!isOurs(state, held)) return accept(false);
      if ("refused" in got) {
        if (got.refused !== "file_not_in_use" && got.refused !== "document_unknown")
          return accept(failTry(state, tx, held, STEP, got.refused) === "spent");
        // Why, the next turn asks.
        takeBackTry(tx, held, STEP);
        goOn(state, tx, held);
        return accept(false);
      }
      passTry(tx, held, STEP);
      const { judged } = got;
      if (typeof judged === "object") {
        putBytes(state, tx, document, judged);
        goOn(state, tx, held);
        return accept(false);
      }
      const now = state.instant();
      const { altered } = bytesOf(state, document);
      const to = { doubted: false, read: 0, hash: null };
      if (judged === "altered") {
        putBytes(state, tx, document, { ...to, altered: altered ?? now });
        startAnew(state, tx, document, now);
        putOff(state, tx, held, tomorrow(state));
        return accept(false);
      }
      putBytes(state, tx, document, { ...to, altered: null, ...(altered === null ? {} : { mended: now }) });
      finish(state, tx, held);
      const file = documentRow(state, document)?.capture;
      if (altered === null) wakeDocument(state, tx, document);
      else if (file !== undefined) cameBack(state, tx, ctx, { document, file });
      return accept(false);
    }).value;
    if (isSpent) await bytesWorker.end(state, ctx, held, "files_unavailable");
  },
  /** The file could not be read: bytes known to be altered stay so and are read again after a day; and what was only
   *  doubted is let stand, for the step that waits for it to be tried on. */
  end: async (state, _ctx, held) => {
    state.transact(null, (tx) => {
      if (!isOurs(state, held)) return accept(false);
      const { document } = held;
      const isAltered = bytesOf(state, document).altered !== null;
      putBytes(state, tx, document, { doubted: false, read: 0, hash: null });
      passTry(tx, held, STEP);
      if (isAltered) putOff(state, tx, held, tomorrow(state));
      else {
        finish(state, tx, held);
        wakeDocument(state, tx, document);
      }
      return accept(true);
    });
  },
};
