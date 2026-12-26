// A kept file's index for searches: made once file safety has released the file, by reading it once. It has the bounds of
// each block of its rows, so that a search by an amount or a day reads the blocks that can hold one and no other.
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { hasFile, putFile, readFile, sql } from "@civicsmith/kernel-store";
import { readCell } from "./cells.ts";
import { readCopy } from "./copies.ts";
import { putStream } from "./filing.ts";
import { byAmount } from "./filter.ts";
import { moveKept, runIn, type State } from "./state.ts";
import { KEPT_FILE, TEXT } from "./tables.ts";
import { cellsIn, type KeptRow } from "./texts.ts";
import { accept, byText, jsonOf, textIn, utf8, wholeDigest } from "./values.ts";

/** The least and the most of what one kind of column reads as in a block, `null` where none reads; and whether a cell of
 *  one can't be read. */
export type Bounds = { readonly within: readonly [string, string] | null; readonly unread: boolean };
/** A block of a kept file: its first and last line, where its bytes lie, and its bounds. */
export type Block = {
  readonly from: number;
  readonly upTo: number;
  readonly begins: number;
  readonly bytes: number;
  readonly amounts: Bounds;
  readonly days: Bounds;
};
const BLOCK_ROWS = 1000;
const RANGE = 4_194_304;

const NONE: Bounds = { within: null, unread: false };
function widened({ within, unread }: Bounds, value: string | null, order: (a: string, b: string) => number): Bounds {
  if (value === null) return { within, unread: true };
  const [least, most] = within ?? [value, value];
  return { within: [order(value, least) < 0 ? value : least, order(value, most) > 0 ? value : most], unread };
}

class NotGiven extends Error {}
/** Whether a kept file's bytes stand among the derived files; they are put there where they don't, as after a team's
 *  copy was put back, which only a file that is released can be. */
export async function isPutBy(state: State, ctx: CallContext, { document, sha256 }: KeptRow): Promise<boolean> {
  const { derived, safety } = state.given;
  if (document === null || sha256 === null) return false;
  if ((await hasFile(derived, sha256 as Sha256Hex)) === true) return true;
  const captured = async function* (): AsyncIterable<Uint8Array> {
    for (let [offset, size] = [0, 1]; offset < size; offset += RANGE) {
      const read = await readForUse(safety, ctx, document as never, null, { offset, length: RANGE });
      if (!read.ok) throw new NotGiven(read.code);
      size = read.value.size;
      yield read.value.bytes;
    }
  };
  try {
    return (await putStream(derived, sha256 as Sha256Hex, captured())).ok;
  } catch (fault) {
    if (fault instanceof NotGiven) return false;
    throw fault;
  }
}

/** Takes one released file into its index; whether that was done. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function takeIn(state: State, ctx: CallContext, kept: KeptRow): Promise<boolean> {
  const { derived } = state.given;
  const { document, columns } = kept;
  const sha = kept.sha256 as Sha256Hex;
  if (document === null) return false;
  state.transact(null, (tx) => accept(moveKept(tx, kept.n, "released")));
  if (!(await isPutBy(state, ctx, kept))) return false;
  if (kept.redacted !== null) await readCopy(state, ctx, kept, kept.redacted);
  const blocks: Block[] = [];
  for (let line = 0; ; ) {
    const lines = state.rows(
      sql`SELECT line, begins, bytes FROM ${TEXT} WHERE kept = ${kept.n} AND line > ${line} ORDER BY line LIMIT ${BLOCK_ROWS}`,
    );
    const [first, last] = [lines[0], lines.at(-1)];
    if (first === undefined || last === undefined) break;
    const begins = Number(first.begins);
    const bytes = Number(last.begins) + Number(last.bytes) - begins;
    const read = await readFile(derived, sha, { offset: begins, length: bytes });
    if (!read.ok) return false;
    let [amounts, days] = [NONE, NONE];
    for (const one of lines) {
      const at = Number(one.begins) - begins;
      const cells = cellsIn(textIn(read.value.bytes.subarray(at, at + Number(one.bytes))));
      columns.forEach((column, cell) => {
        const { holds } = column.role;
        if (holds !== "amount" && holds !== "day") return;
        const said = readCell(column, cells[cell] ?? "", () => null, null);
        if (holds === "amount")
          amounts = widened(amounts, said !== null && "amount" in said ? said.amount : null, byAmount);
        else days = widened(days, said !== null && "day" in said ? said.day : null, byText);
      });
    }
    line = Number(last.line);
    blocks.push({ from: Number(first.line), upTo: line, begins, bytes, amounts, days });
  }
  const digest = wholeDigest(blocks);
  if (!(await putFile(derived, digest, utf8(jsonOf(blocks)))).ok) return false;
  state.transact(null, (tx) => {
    // Expunged or given up meanwhile, it takes no index, and what was made of it is let go with the rest.
    if (moveKept(tx, kept.n, "taken")) runIn(tx, sql`UPDATE ${KEPT_FILE} SET searched = ${digest} WHERE n = ${kept.n}`);
    return accept(true);
  });
  return true;
}
