// Reads a document to its end in a thread of its own, whose heap is held to what the test allows, and answers what it
// came to. A reading that holds too much ends the thread.
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import * as C from "../../contract.ts";

/** A document read: its units, their characters and the last line's row, and what was not read; or its refusal. */
export type Came =
  | { readonly units: number; readonly chars: number; readonly row: number; readonly unread: readonly C.Unread[] }
  | C.DocumentRefusal;

type Asked = { readonly bytes: Uint8Array; readonly format: C.DocumentFormat };

/** Reads `bytes` in a heap of `megabytes`. */
export const readWithin = (megabytes: number, asked: Asked): Promise<Came> =>
  new Promise((answer, fail) => {
    const worker = new Worker(new URL(import.meta.url), {
      workerData: asked,
      resourceLimits: { maxOldGenerationSizeMb: megabytes },
    });
    worker.once("message", answer);
    worker.once("error", fail);
  });

async function read({ bytes, format }: Asked): Promise<Came> {
  const doc = await C.openDocument(bytes, format);
  if (!doc.ok) return doc;
  let units = 0;
  let chars = 0;
  let row = 0;
  const unread: C.Unread[] = [];
  for (let cursor: C.UnitsCursor | null = null; ; ) {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
    if (!piece.ok) return piece;
    units += piece.units.length;
    for (const u of piece.units) {
      chars += u.text.length;
      row = u.lineRows?.at(-1) ?? row;
    }
    unread.push(...piece.unread);
    if (piece.next === null) return { units, chars, row, unread };
    cursor = piece.next;
  }
}

if (!isMainThread) parentPort?.postMessage(await read(workerData as Asked));
