// What a run sets aside until a file of its is compared: rows as they came, what told a line that was dropped, the rows
// held that it is to look for, and rows to be kept. Each piece is a derived file of this package's, in the order rows are
// compared in and parted into blocks, so that however big a file is, its rows are gone through in order by reading one
// block of each piece at a time.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { deleteFile, putFile, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import type { RowArrived, RowCovered, RowKnown } from "@civicsmith/slice-registers";
import { runIn, type State } from "./state.ts";
import { PIECE } from "./tables.ts";
import { must, parsed, textIn, utf8 } from "./values.ts";

export type PieceOf = "came" | "covered" | "keep";
/** One line of a piece: what tells the row, and the row that came, the row held, or neither of a line that was
 *  dropped. */
export type AsideEntry = {
  readonly known: RowKnown;
  readonly came?: RowArrived;
  readonly covered?: RowCovered["row"];
};
export type Block = {
  readonly first: RowKnown;
  readonly last: RowKnown;
  readonly offset: number;
  readonly length: number;
};
export type Piece = { readonly digest: Sha256Hex; readonly blocks: readonly Block[] };

/** About how many bytes a block holds; one ends only where the next row is told otherwise, so rows of one `RowKnown` in
 *  a piece are never parted. */
const BLOCK_BYTES = 64 * 1024;
export const inOrder = (a: { readonly known: string }, b: { readonly known: string }): number =>
  a.known < b.known ? -1 : a.known > b.known ? 1 : 0;

/** A piece whose file is held and which no row names yet: `note` writes the row in the caller's transaction. */
export type PieceMade = { readonly digest: Sha256Hex; readonly blocks: readonly Block[]; readonly n: number };

/** Files entries given in order as one piece, `null` for none. A piece that is filed and never noted is found by the
 *  same bytes when the step is done again, since its name tells its run and its place. */
export async function setAside(
  state: State,
  run: string,
  what: PieceOf,
  n: number,
  entries: readonly AsideEntry[],
): Promise<PieceMade | null> {
  if (entries.length === 0) return null;
  const parts: Uint8Array[] = [utf8(`${JSON.stringify({ run, what, n })}\n`)];
  let offset = (parts[0] as Uint8Array).length;
  const blocks: Block[] = [];
  let open: Omit<Block, "length"> | null = null;
  for (const entry of entries) {
    if (open !== null && offset - open.offset >= BLOCK_BYTES && entry.known !== open.last) {
      blocks.push({ ...open, length: offset - open.offset });
      open = null;
    }
    const begun: Omit<Block, "length"> = open ?? { first: entry.known, last: entry.known, offset };
    open = { ...begun, last: entry.known };
    const line = utf8(`${JSON.stringify(entry)}\n`);
    parts.push(line);
    offset += line.length;
  }
  if (open !== null) blocks.push({ ...open, length: offset - open.offset });
  const bytes = new Uint8Array(offset);
  let at = 0;
  for (const part of parts) {
    bytes.set(part, at);
    at += part.length;
  }
  const digest = sha256(bytes) as Sha256Hex;
  const put = await putFile(state.given.derived, digest, bytes);
  if (!put.ok) throw new FilesAway(put.code);
  return { digest, blocks, n };
}
/** The team's files couldn't be reached: the step is made again later, and nothing is lost by it. */
export class FilesAway extends Error {}

export const notePiece = (tx: Transaction, run: string, what: PieceOf, made: PieceMade | null): void => {
  if (made === null) return;
  runIn(
    tx,
    sql`INSERT INTO ${PIECE} (digest, run, what, n, blocks, gone) VALUES (${made.digest}, ${run}, ${what}, ${made.n}, ${JSON.stringify(made.blocks)}, 0) ON CONFLICT (digest) DO UPDATE SET gone = 0, blocks = excluded.blocks`,
  );
};
/** Lets go of what a run set aside, of one kind or of all, in the commit in which it is done with: its rows are read by
 *  nobody from then on, and the files go as the upkeep comes by. */
export const letGo = (tx: Transaction, run: string, what: PieceOf | null = null): void =>
  void runIn(tx, sql`UPDATE ${PIECE} SET gone = 1 WHERE run = ${run} AND (${what} IS NULL OR what = ${what})`);

export const isPieceOwed = (state: State): boolean =>
  state.rows(sql`SELECT 1 FROM ${PIECE} WHERE gone = 1 LIMIT 1`).length > 0;
/** Deletes the files of pieces that were let go. */
export async function clearPieces(state: State, most: number): Promise<number> {
  const rows = state.rows(sql`SELECT digest FROM ${PIECE} WHERE gone = 1 LIMIT ${most}`);
  let cleared = 0;
  for (const { digest } of rows) {
    if (!(await deleteFile(state.given.derived, String(digest) as Sha256Hex)).ok) break;
    state.transact(null, (tx) => {
      runIn(tx, sql`DELETE FROM ${PIECE} WHERE digest = ${String(digest)} AND gone = 1`);
      return { ok: true, value: true } as const;
    });
    cleared += 1;
  }
  return cleared;
}

/** The entries of one block of a piece. */
export async function blockOf(state: State, piece: Piece, block: Block): Promise<readonly AsideEntry[]> {
  const got = await readFile(state.given.derived, piece.digest, block);
  if (!got.ok) {
    if (got.code === "files_unavailable") throw new FilesAway(got.code);
    must(got, "a piece set aside");
    return [];
  }
  return textIn(got.value.bytes)
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as AsideEntry);
}
/** The pieces of a run, read block by block. It keeps in memory the last block read of each, and nothing longer. */
export class Aside {
  private readonly read = new Map<string, readonly AsideEntry[]>();
  private readonly pieces: readonly Piece[];
  private readonly state: State;
  constructor(state: State, run: string, kinds: readonly PieceOf[]) {
    this.state = state;
    this.pieces = kinds.flatMap((what) =>
      state
        .rows(sql`SELECT digest, blocks FROM ${PIECE} WHERE run = ${run} AND what = ${what} AND gone = 0 ORDER BY n`)
        .map((row) => ({ digest: String(row.digest) as Sha256Hex, blocks: parsed<readonly Block[]>(row.blocks) })),
    );
  }
  private async block(piece: Piece, block: Block): Promise<readonly AsideEntry[]> {
    const name = `${piece.digest}:${block.offset}`;
    const held = this.read.get(name);
    if (held !== undefined) return held;
    for (const other of this.read.keys()) if (other.startsWith(piece.digest)) this.read.delete(other);
    const entries = await blockOf(this.state, piece, block);
    this.read.set(name, entries);
    return entries;
  }
  /** The entries that follow `after`, in order, at most `most` but that those of one `RowKnown` are never parted; and up to
   *  which they are all there are, `null` where nothing follows. */
  async following(
    after: RowKnown | null,
    most: number,
  ): Promise<{ readonly entries: readonly AsideEntry[]; readonly upTo: RowKnown | null }> {
    const isAfter = (known: RowKnown): boolean => after === null || known > after;
    const found: AsideEntry[] = [];
    let upTo: RowKnown | null = null;
    for (const piece of this.pieces) {
      const n = piece.blocks.findIndex(({ last }) => isAfter(last));
      const block = piece.blocks[n];
      if (block === undefined) continue;
      if (n < piece.blocks.length - 1 && (upTo === null || block.last < upTo)) upTo = block.last;
      for (const entry of await this.block(piece, block)) if (isAfter(entry.known)) found.push(entry);
    }
    const bound = upTo;
    const entries = found.filter(({ known }) => bound === null || known <= bound).sort(inOrder);
    if (entries.length <= most) return { entries, upTo };
    const last = (entries[most] as AsideEntry).known;
    // The first beyond the limit is told as the one before it: the page ends before both, or takes them whole.
    let end = most;
    while (end > 0 && (entries[end - 1] as AsideEntry).known === last) end -= 1;
    if (end === 0) while (entries[end]?.known === last) end += 1;
    return end >= entries.length
      ? { entries, upTo }
      : { entries: entries.slice(0, end), upTo: (entries[end - 1] as AsideEntry).known };
  }
  /** Which of these, given in order, stand in it. */
  async among(asked: readonly RowKnown[]): Promise<ReadonlySet<RowKnown>> {
    const found = new Set<RowKnown>();
    for (const piece of this.pieces) {
      let next = 0;
      for (const block of piece.blocks) {
        while (next < asked.length && (asked[next] as RowKnown) < block.first) next += 1;
        if (next >= asked.length) break;
        if ((asked[next] as RowKnown) > block.last) continue;
        const held = new Set((await this.block(piece, block)).map(({ known }) => known));
        while (next < asked.length && (asked[next] as RowKnown) <= block.last) {
          const known = asked[next] as RowKnown;
          if (held.has(known)) found.add(known);
          next += 1;
        }
      }
    }
    return found;
  }
}
