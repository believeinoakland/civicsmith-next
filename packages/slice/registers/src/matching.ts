// How the rows of a file are told from those held: each by its key where it has one of its own, else by its cells as
// written. The rows that came and the rows held are both put in the order of what they are known by, so that a register
// of any size is worked through a part at a time. Pure.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { recordWritten } from "./delimited.ts";
import { asServed } from "./keeping.ts";
import { compareBytes, DIGEST_BYTES, KNOWN_BYTES } from "./segment.ts";

/** The first sixteen bytes of a text's digest. */
export function digestOf(text: string): Uint8Array {
  const hex: Sha256Hex = sha256(text);
  const bytes = new Uint8Array(DIGEST_BYTES);
  for (let at = 0; at < DIGEST_BYTES; at++) bytes[at] = Number.parseInt(hex.slice(at * 2, at * 2 + 2), 16);
  return bytes;
}

/** What a row is known by: its key, `null` where its register has none; and its cells as they are kept. */
export type Digests = { readonly key: Uint8Array | null; readonly cells: Uint8Array };

/** The digests of a row, given its kept cells and which of them are its key. What was worked out here of where an address
 *  stands is no part of them: it follows from the profiles, and the source wrote none of it. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export function digestsOf(kept: readonly string[], key: readonly number[]): Digests {
  const cells = kept.map(asServed);
  return {
    key: key.length === 0 ? null : digestOf(`key ${recordWritten(key.map((n) => cells[n] ?? ""))}`),
    cells: digestOf(`cells ${recordWritten(cells)}`),
  };
}

/** What a row is known by where its key does not tell it: its cells, and its turn among rows alike in all of them. It
 *  begins as its key's digest does, so that both are found in one place. */
export function looseOf({ key, cells }: Digests, turn: number): Uint8Array {
  const hex = [...cells].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  const digest = digestOf(`row ${turn} ${hex}`);
  digest.set((key ?? cells).subarray(0, 2));
  return digest;
}

/** What a kept row's index holds of it: what it is known by, then the first bytes of its cells' digest. */
export function knownWritten(known: Uint8Array, cells: Uint8Array): Uint8Array {
  const both = new Uint8Array(DIGEST_BYTES + 8);
  both.set(known);
  both.set(cells.subarray(0, 8), DIGEST_BYTES);
  return both;
}

// ---- rows as they come ----

/** One row as it came: its digests; where its record stands in the piece it was set aside in; the line it stood on in
 *  its file; and whether the filter wants it, where it does not the row being set aside since one held has its key. */
export type Came = Digests & {
  readonly offset: number;
  readonly length: number;
  readonly line: number;
  readonly wanted: boolean;
};
export const CAME_BYTES = 48;

const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const orderOf = ({ key, cells }: Digests): Uint8Array => key ?? cells;

/** Where records of a size begin with each first byte, given how many begin so. */
function fenceOf(bytes: Uint8Array, size: number): readonly number[] {
  const count = bytes.length / size;
  const fence: number[] = [];
  for (let i = 0; i < count; i++) while (fence.length <= (bytes[i * size] ?? 0)) fence.push(i);
  while (fence.length <= 256) fence.push(count);
  return fence;
}

export function cameWritten(rows: readonly Came[]): { readonly bytes: Uint8Array; readonly fence: readonly number[] } {
  const bytes = new Uint8Array(rows.length * CAME_BYTES);
  const of = viewOf(bytes);
  const order = [...rows].sort((a, b) => compareBytes(orderOf(a), orderOf(b)) || a.offset - b.offset);
  for (const [i, row] of order.entries()) {
    const at = i * CAME_BYTES;
    bytes.set(orderOf(row), at);
    bytes.set(row.cells, at + 16);
    of.setUint32(at + 32, row.offset);
    of.setUint32(at + 36, row.length);
    of.setUint32(at + 40, row.line);
    of.setUint32(at + 44, row.wanted ? 1 : 0);
  }
  return { bytes, fence: fenceOf(bytes, CAME_BYTES) };
}

export function cameRead(bytes: Uint8Array, hasKey: boolean): readonly Came[] {
  const of = viewOf(bytes);
  return Array.from({ length: bytes.length / CAME_BYTES }, (_, i) => {
    const at = i * CAME_BYTES;
    return {
      key: hasKey ? bytes.subarray(at, at + 16) : null,
      cells: bytes.subarray(at + 16, at + 32),
      offset: of.getUint32(at + 32),
      length: of.getUint32(at + 36),
      line: of.getUint32(at + 40),
      wanted: of.getUint32(at + 44) === 1,
    };
  });
}

// ---- rows held ----

/** The latest version of a row held: what it is known by, the first bytes of its cells' digest, and its place. */
export type Held = {
  readonly known: Uint8Array;
  readonly cells: Uint8Array;
  readonly seg: number;
  readonly n: number;
};

/** The rows of a stretch of an index's list of what rows are known by. */
export function* heldRead(bytes: Uint8Array, seg: number): Generator<Held> {
  const of = viewOf(bytes);
  for (let at = 0; at < bytes.length; at += KNOWN_BYTES)
    yield {
      known: bytes.subarray(at, at + DIGEST_BYTES),
      cells: bytes.subarray(at + DIGEST_BYTES, at + DIGEST_BYTES + 8),
      seg,
      n: of.getUint32(at + 24),
    };
}

/** Into how many parts what rows are known by can be divided, by its first two bytes: they are all that `looseOf` keeps
 *  of a key, so none smaller holds together every row that one key tells of. */
export const PARTS = 65_536;

/** Of a list in the order of its digests, the stretch that falls within some of those parts. */
export function partOf(bytes: Uint8Array, size: number, from: number, to: number): Uint8Array {
  const before = (part: number): number => {
    let low = 0;
    let high = bytes.length / size;
    while (low < high) {
      const middle = (low + high) >> 1;
      const at = middle * size;
      if ((bytes[at] ?? 0) * 256 + (bytes[at + 1] ?? 0) < part) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  return bytes.subarray(before(from) * size, before(to + 1) * size);
}

/** A digest as a key of a map. */
export const keyOf = (digest: Uint8Array): string => String.fromCharCode(...digest);
export const keyOfHeld = ({ seg, n }: Pick<Held, "seg" | "n">): string => `${seg}:${n}`;

function groupedBy<T>(rows: readonly T[], by: (row: T) => string): ReadonlyMap<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = by(row);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [row]);
    else group.push(row);
  }
  return groups;
}

const isAlike = (held: Held, cells: Uint8Array): boolean => compareBytes(held.cells, cells, 8) === 0;

// ---- setting one against the other ----

/** A row to be kept: where it was set aside, and on which line of its file it stood; what it is known by, `turn` where
 *  that is its cells; and the row held whose later version it is, `null` for one not held. */
export type Kept = {
  readonly piece: number;
  readonly offset: number;
  readonly length: number;
  readonly line: number;
  readonly turn: number | null;
  readonly was: { readonly seg: number; readonly n: number } | null;
};

export type Matched = {
  readonly kept: readonly Kept[];
  /** Rows held that the file has as they stand, or, in `changed`, otherwise. */
  readonly stand: readonly Held[];
  readonly changed: readonly Held[];
  readonly added: number;
  readonly passedOver: number;
  /** Rows looked for and not found: `gone` those whose key no row of the file has, and `lost` the others. */
  readonly gone: readonly Held[];
  readonly lost: readonly Held[];
};

export type Matching = {
  /** Every row that came whose digest begins in this part, with the piece it was set aside in. */
  readonly came: readonly (Came & { readonly piece: number })[];
  /** The latest version of every row held whose digest does. */
  readonly held: readonly Held[];
  /** Whether a row held is one the import covers, and is looked for. */
  readonly covers: (row: Held) => boolean;
  /** Whether a row held is known by its cells, though its register may have a key. */
  readonly isLoose: (row: Held) => boolean;
  readonly hasKey: boolean;
  /** What rows that were removed were known by. */
  readonly barred: ReadonlySet<string>;
  /** Whether the file was read whole, and every line of it, so that a key it lacks is gone from the register. */
  readonly isWhole: boolean;
};

/** Sets the rows that came against those held. A row is known by its key where no other row, of the file or held, has that
 *  key; each of several that share one, by its cells. No row is dropped, or taken for another's change. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:nnapet — The store is accretive
export function match({ came, held, covers, isLoose, hasKey, barred, isWhole }: Matching): Matched {
  // Rows held that came to share a key as their register was given it are all known by it.
  const byKnown = groupedBy(held, (row) => keyOf(row.known));
  const byKey = groupedBy(came, (row) => keyOf(orderOf(row)));
  const kept: Kept[] = [];
  const stand: Held[] = [];
  const changed: Held[] = [];
  const met = new Set<string>();
  let added = 0;
  let passedOver = 0;
  const keep = (
    { piece, offset, length, line }: Came & { readonly piece: number },
    turn: number | null,
    was: Held | null,
  ) => void kept.push({ piece, offset, length, line, turn, was: was === null ? null : { seg: was.seg, n: was.n } });
  /** Whether one of these rows is held as this one reads, and was met by none before it. */
  const meets = (rows: readonly Held[], cells: Uint8Array | null): boolean => {
    const row = rows.find((one) => !met.has(keyOfHeld(one)) && (cells === null || isAlike(one, cells)));
    if (row === undefined) return false;
    met.add(keyOfHeld(row));
    stand.push(row);
    return true;
  };

  for (const [key, rows] of byKey) {
    rows.sort((a, b) => a.line - b.line || a.piece - b.piece);
    const isKeyed = rows[0]?.key !== null;
    // A row that was removed, or stood in a file expunged, is known by what is barred, and is looked for no longer.
    const isBarred = isKeyed && barred.has(key);
    const known = isKeyed && !isBarred ? (byKnown.get(key) ?? []) : [];
    const turns = new Map<string, number>();
    for (const row of rows) {
      if (meets(known, row.cells)) continue;
      const cells = keyOf(row.cells);
      const turn = turns.get(cells) ?? 0;
      turns.set(cells, turn + 1);
      const loose = keyOf(looseOf(row, turn));
      if (!barred.has(loose) && meets(byKnown.get(loose) ?? [], null)) continue;
      if (barred.has(loose) || isBarred) {
        if (row.wanted) passedOver += 1;
        continue;
      }
      const [was] = known;
      if (rows.length === 1 && known.length === 1 && was !== undefined) {
        met.add(keyOfHeld(was));
        changed.push(was);
        keep(row, null, was);
      } else if (row.wanted) {
        added += 1;
        keep(row, isKeyed && rows.length === 1 && known.length === 0 ? null : turn, null);
      }
    }
  }

  const gone: Held[] = [];
  const lost: Held[] = [];
  for (const row of held) {
    if (met.has(keyOfHeld(row)) || barred.has(keyOf(row.known)) || !covers(row)) continue;
    // One known by its cells may read otherwise now, and a source asked by a filter tells only of what meets it.
    (isWhole && hasKey && !isLoose(row) && !byKey.has(keyOf(row.known)) ? gone : lost).push(row);
  }
  return { kept, stand, changed, added, passedOver, gone, lost };
}
