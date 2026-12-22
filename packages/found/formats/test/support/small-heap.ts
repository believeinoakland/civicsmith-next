// Reads a document to its end in a thread of its own, whose heap is held to what the test allows, and answers what it
// came to. A reading that holds too much ends the thread.
import { getHeapStatistics } from "node:v8";
import { isMainThread, parentPort, resourceLimits, Worker, workerData } from "node:worker_threads";
import * as C from "../../contract.ts";

/** A document read: its units, their characters and the last line's row, and what was not read; or its refusal. */
export type Came =
  | { readonly units: number; readonly chars: number; readonly row: number; readonly unread: readonly C.Unread[] }
  | C.DocumentRefusal;

type Asked = { readonly bytes: Uint8Array; readonly format: C.DocumentFormat };
/** A reading for analysis: a workbook's envelope, or the cells of its sheet of this name. */
type AskedOf =
  { readonly bytes: Uint8Array; readonly envelope: true } | { readonly bytes: Uint8Array; readonly sheet: string };

/** Reads `bytes` in a heap of `megabytes`. */
export const readWithin = (megabytes: number, asked: Asked): Promise<Came> => within(megabytes, asked);

/** As `readWithin`, for analysis: null for a reading that was had, or its refusal. */
export const analysedWithin = (megabytes: number, asked: AskedOf): Promise<C.CellsRefusal | C.WorkbookRefusal | null> =>
  within(megabytes, asked);

const within = <T>(megabytes: number, asked: Asked | AskedOf): Promise<T> =>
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

async function analysed(asked: AskedOf): Promise<C.CellsRefusal | C.WorkbookRefusal | null> {
  const r =
    "sheet" in asked
      ? await C.readCells(asked.bytes, { sheet: asked.sheet, range: null })
      : await C.readWorkbook(asked.bytes);
  return r.ok ? null : r;
}

if (!isMainThread) {
  // A heap named in NODE_OPTIONS overrides the thread's own, and a reading in it would prove nothing.
  const { maxOldGenerationSizeMb: own = 0, maxYoungGenerationSizeMb: young = 0 } = resourceLimits;
  const given = getHeapStatistics().heap_size_limit / 2 ** 20;
  if (given > own + 3 * young + 16) throw new Error(`a heap of ${given} MB, not ${own}: unset --max-old-space-size`);
  const asked = workerData as Asked | AskedOf;
  parentPort?.postMessage(await ("format" in asked ? read(asked) : analysed(asked)));
}
