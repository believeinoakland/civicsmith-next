// Reads a document to its end in a program of its own, whose heap is held to what the test allows, and answers what it
// came to. A reading that holds too much ends the program. It is a program and no thread, since a heap named in
// NODE_OPTIONS stands over a thread's own and not over one named as a program starts. A reading that hangs is ended by
// the processor's time it has taken and not by the clock, which goes as fast for one that waits for other work to be done.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { writeSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { deserialize, getHeapStatistics, serialize } from "node:v8";
import { isMainThread, Worker, workerData } from "node:worker_threads";
import * as C from "../../contract.ts";

/** What came of reading every piece of a document's structure: how many items each list has, how many of the envelope's
 * have a number that is not their ordinal among those of their kind with their part, their anchor and their name, how
 * many links to a place in it have none, what it says was not read, and its end. */
export type Beside = {
  readonly items: { readonly [L in keyof C.StructureLists]: number };
  readonly misnumbered: number;
  readonly unread: readonly C.Unread[];
  readonly astray: number;
  readonly end: C.StructureEnd;
};

/** What came of reading a document of very many things: its units by their kinds and those whose place another has, those
 * with no anchor, and what is beside them. */
export type Many = {
  readonly kinds: Readonly<Record<string, number>>;
  readonly alike: number;
  readonly unanchored: number;
  readonly unread: readonly C.Unread[];
  readonly beside: Beside;
};

/** Reads all of `bytes` and all that is beside its text, in a heap of `megabytes`, and in so many `seconds` of the
 * processor's time. */
export const manyWithin = (megabytes: number, asked: Asked, seconds?: number): Promise<Many | C.DocumentRefusal> =>
  within(megabytes, { ...asked, many: true }, seconds);

/** A document read: its units, their characters and the last line's row, and what was not read; or its refusal. */
export type Came =
  | { readonly units: number; readonly chars: number; readonly row: number; readonly unread: readonly C.Unread[] }
  | C.DocumentRefusal;

type Asked = { readonly bytes: Uint8Array; readonly format: C.DocumentFormat; readonly many?: true };
/** A reading for analysis: a workbook's envelope, or the cells of its sheet of this name. */
type AskedOf =
  { readonly bytes: Uint8Array; readonly envelope: true } | { readonly bytes: Uint8Array; readonly sheet: string };

/** Reads `bytes` in a heap of `megabytes`. */
export const readWithin = (megabytes: number, asked: Asked): Promise<Came> => within(megabytes, asked);

/** As `readWithin`, for analysis: null for a reading that was had, or its refusal. */
export const analysedWithin = (megabytes: number, asked: AskedOf): Promise<C.CellsRefusal | C.WorkbookRefusal | null> =>
  within(megabytes, asked);

const OWN = fileURLToPath(import.meta.url);

/** Some five times what the longest reading takes. */
const PROCESSOR_SECONDS = 900;

const within = <T>(megabytes: number, asked: Asked | AskedOf, seconds = PROCESSOR_SECONDS): Promise<T> =>
  new Promise((answer, fail) => {
    const args = ["--no-warnings", `--max-old-space-size=${megabytes}`, OWN, String(megabytes), String(seconds)];
    const reading = spawn(process.execPath, args, { stdio: ["pipe", "pipe", "pipe"] });
    const said: Buffer[] = [];
    let why = "";
    reading.stdout.on("data", (chunk: Buffer) => said.push(chunk));
    reading.stderr.on("data", (chunk: Buffer) => {
      why += chunk.toString().slice(0, 2000 - why.length);
    });
    reading.once("error", fail);
    // One that ends before it has read what it is given closes the pipe; its end says why.
    reading.stdin.on("error", () => {});
    reading.once("close", (code) => {
      if (code === 0) answer(deserialize(Buffer.concat(said)) as T);
      else fail(new Error(`a reading in ${megabytes} MB ended: ${why}`));
    });
    reading.stdin.end(serialize(asked));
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

/** Counts names that another has too, by a hash of 48 bits of each, kept outside the heap the reading has. */
class Names {
  private hashes = new Float64Array(1024);
  private count = 0;
  add(name: string): void {
    if (this.count === this.hashes.length) {
      const more = new Float64Array(2 * this.count);
      more.set(this.hashes);
      this.hashes = more;
    }
    this.hashes[this.count++] = Number.parseInt(createHash("sha1").update(name).digest("hex").slice(0, 12), 16);
  }
  get alike(): number {
    const sorted = this.hashes.subarray(0, this.count).sort();
    return sorted.reduce((n, hash, k) => (k > 0 && sorted[k - 1] === hash ? n + 1 : n), 0);
  }
}

/** Counts numbers that are not those from zero on of their name, each number once: a hash of 44 bits of the name and 20
 * bits of the number, kept outside the heap the reading has. */
class Numbers {
  private all = new BigUint64Array(1024);
  private count = 0;
  add(name: string, n: number): void {
    if (this.count === this.all.length) {
      const more = new BigUint64Array(2 * this.count);
      more.set(this.all);
      this.all = more;
    }
    const hash = BigInt(`0x${createHash("sha1").update(name).digest("hex").slice(0, 11)}`);
    this.all[this.count++] = (hash << 20n) | BigInt(n);
  }
  get astray(): number {
    const sorted = this.all.subarray(0, this.count).sort();
    let astray = 0;
    let before = -1n;
    for (const one of sorted) {
      const first = before === -1n || one >> 20n !== before >> 20n;
      if (one !== (first ? (one >> 20n) << 20n : before + 1n)) astray++;
      before = one;
    }
    return astray;
  }
}

async function readMany({ bytes, format }: Asked): Promise<Many | C.DocumentRefusal> {
  const doc = await C.openDocument(bytes, format);
  if (!doc.ok) return doc;
  const kinds: Record<string, number> = {};
  const unread: C.Unread[] = [];
  let unanchored = 0;
  const places = new Names();
  for (let cursor: C.UnitsCursor | null = null; ; ) {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
    if (!piece.ok) return piece;
    for (const u of piece.units) {
      kinds[u.kind] = (kinds[u.kind] ?? 0) + 1;
      if (C.unitKinds[u.kind].says === "envelope" && u.anchor === null) unanchored++;
      if (u.kind !== "body") places.add(JSON.stringify(u.place));
    }
    unread.push(...piece.unread);
    if (piece.next === null) break;
    cursor = piece.next;
  }
  const beside = await readBeside(doc);
  return "ok" in beside ? beside : { kinds, alike: places.alike, unanchored, unread, beside };
}

async function readBeside(doc: C.OpenedDocument): Promise<Beside | C.DocumentRefusal> {
  const items = { tables: 0, named: 0, images: 0, links: 0, envelope: 0, active: 0, unread: 0 };
  const numbers = new Numbers();
  const unread: C.Unread[] = [];
  let astray = 0;
  for (let cursor: C.StructureCursor | null = null; ; ) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor);
    if (!piece.ok) return piece;
    for (const name of Object.keys(items) as (keyof typeof items)[]) items[name] += piece.lists[name].length;
    for (const { place } of piece.lists.envelope)
      if (place !== null) numbers.add(JSON.stringify([place.item, place.part, place.at, place.name]), place.n);
    unread.push(...piece.lists.unread);
    for (const link of piece.lists.links) if (link.partition === "undetermined") astray++;
    if (piece.end !== null) return { items, misnumbered: numbers.astray, unread, astray, end: piece.end };
    if (piece.next === null) throw new Error("a last piece with no end");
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
  // Beside the reading, on a thread of its own, since a reading that hangs gives its own thread no turn.
  setInterval(() => {
    const { user, system } = process.cpuUsage();
    if (user + system < workerData * 1e6) return;
    writeSync(2, `it took more than ${workerData} seconds of the processor's time`);
    process.kill(process.pid, "SIGKILL");
  }, 100);
} else if (process.argv[1] === OWN) {
  new Worker(new URL(import.meta.url), { workerData: Number(process.argv[3]) }).unref();
  // What the heap may be beyond its old space is the young one's.
  const given = getHeapStatistics().heap_size_limit / 2 ** 20;
  const own = Number(process.argv[2]);
  if (given > own + 64) throw new Error(`a heap of ${given} MB, not ${own}`);
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  const asked = deserialize(Buffer.concat(chunks)) as Asked | AskedOf;
  chunks.length = 0;
  process.stdout.write(
    serialize(await ("format" in asked ? (asked.many === true ? readMany(asked) : read(asked)) : analysed(asked))),
  );
}
