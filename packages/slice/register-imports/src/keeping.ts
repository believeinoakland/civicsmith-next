// What a reading does with its rows once a file of it was compared: they are kept, in files of at most `KEPT_FILE_MAX`;
// then file safety judges each, and `slice/registers` takes its rows in.
import type { HeldWhy } from "@civicsmith/intake-file-safety";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  KEPT_FILE_MAX,
  keepRows,
  keptOf,
  partStands,
  type ReadingId,
  type RowsKeep,
  type RowToKeep,
} from "@civicsmith/slice-registers";
import { type AsideEntry, type Block, blockOf, FilesAway, type Piece } from "./aside.ts";
import { type Turn, toPlace, type Went } from "./reading.ts";
import { type EndedWhy, fileInHand, isPartHeld, movedIn, Outdated, type Run, runOf, type Working } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { PIECE } from "./tables.ts";
import { parsed } from "./values.ts";

/** Rows set aside to be kept, as many as one file holds: the pieces they stand in, each with the blocks taken of it and
 *  how many. A row set aside takes more bytes than its cells do in the file, so none grows past its bound. */
type Batch = {
  readonly of: readonly { readonly piece: Piece; readonly take: number }[];
  readonly bytes: number;
  readonly isLast: boolean;
};
function nextBatch(state: State, run: string): Batch | null {
  const of: { piece: Piece; take: number }[] = [];
  let bytes = 0;
  const rows = state.rows(
    sql`SELECT digest, blocks FROM ${PIECE} WHERE run = ${run} AND what = 'keep' AND gone = 0 ORDER BY n`,
  );
  for (const row of rows) {
    const blocks = parsed<readonly Block[]>(row.blocks);
    const piece = { digest: String(row.digest), blocks } as Piece;
    let take = 0;
    for (const { length } of blocks) {
      if (bytes > 0 && bytes + length > KEPT_FILE_MAX) break;
      bytes += length;
      take += 1;
    }
    if (take > 0) of.push({ piece, take });
    if (take < blocks.length) return { of, bytes, isLast: false };
  }
  return of.length === 0 ? null : { of, bytes, isLast: true };
}
const rowsOf = (state: State, batch: Batch): RowsKeep["rows"] =>
  async function* () {
    for (const { piece, take } of batch.of) {
      for (const block of piece.blocks.slice(0, take)) {
        const entries = (await blockOf(state, piece, block)) as readonly (AsideEntry & { readonly keep: RowToKeep })[];
        for (const { keep } of entries) yield keep;
      }
    }
  };
/** Takes what was kept from what is set aside, in the commit in which it is. */
const taken = (tx: Transaction, batch: Batch): void => {
  for (const { piece, take } of batch.of) {
    const left = piece.blocks.slice(take);
    if (left.length === 0) runIn(tx, sql`UPDATE ${PIECE} SET gone = 1 WHERE digest = ${piece.digest}`);
    else runIn(tx, sql`UPDATE ${PIECE} SET blocks = ${JSON.stringify(left)} WHERE digest = ${piece.digest}`);
  }
};

/** Keeps one file of the rows of the file in hand, or finds that all are. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export async function keeps(turn: Turn, run: Run, work: Working): Promise<Went> {
  const { state, ctx, mark, budget } = turn;
  const { registers } = state.given;
  const file = fileInHand(run);
  const source = toPlace(file);
  if (source === null) throw new TypeError("register imports: rows are kept of a file that was never placed");
  const batch = nextBatch(state, run.run);
  if (batch === null) return turn.moves(run, "all_kept");
  const reading = run.run as ReadingId;
  // One whose keeping had begun when a turn was stopped goes on at once: while it is being kept its part stands for none.
  const isBegun = keptOf(registers, reading).files.some((kept) => kept.file === run.kept + 1);
  if (!isBegun && isPartHeld(state, run, file.part)) return turn.moves(run, "stale");
  if (!isBegun && partStands(registers, work.read, file.part, source.from) === null) return turn.waits(run);
  budget.bytes -= batch.bytes;
  let isOutdated = false;
  const kept = await keepRows(
    registers,
    ctx,
    {
      read: work.read,
      reading,
      file: run.kept + 1,
      source,
      fetch: file.served?.fetch ?? null,
      servedBy: file.served?.servedBy ?? null,
      by: run.by,
      rows: rowsOf(state, batch),
    },
    (tx, { added, changed, behind, passedOver }) => {
      try {
        movedIn(state, state.joined(tx), run, mark, batch.isLast ? "all_kept" : "kept", {
          keeps: added + changed + behind,
          file: { add: { passedOver } },
          also: (joined) => taken(joined, batch),
        });
      } catch (thrown) {
        // Stopped meanwhile: the rows being kept come in all the same, and nothing of the reading moves.
        if (!(thrown instanceof Outdated)) throw thrown;
        isOutdated = true;
      }
    },
  );
  if (kept.ok) {
    const next = isOutdated ? null : runOf(state, "reading", run.run);
    return next === null ? null : { run: next, waits: false };
  }
  switch (kept.code) {
    case "compared_stale":
      return turn.moves(run, "stale");
    case "files_unavailable":
      throw new FilesAway(kept.code);
    case "member_gone":
      return turn.waits(run, "runs");
    case "register_moved":
      return turn.moves(run, "ended_early", { cut: { why: "register_changed" } });
    default: {
      const cut: EndedWhy = { why: "source", code: kept.code as unknown as ForeignCode };
      return turn.moves(run, "ended_early", { cut });
    }
  }
}

/** Why file safety holds a file for good, as far as no member releases it; any other cause is of one it is still to judge,
 *  as while its scanner doesn't answer. */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
const HELD_FOR_GOOD: ReadonlySet<string> = new Set<HeldWhy>([
  "file_altered",
  "scan_hold",
  "encrypted",
  "unscannable",
  "too_large",
]);
/** What became of the files a reading kept, as an event of it; `null` while that is awaited. One expunged meanwhile is
 *  waited for no more. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function verdictOn(state: State, run: Pick<Run, "run" | "state">) {
  const files = keptOf(state.given.registers, run.run as ReadingId).files.filter(
    ({ stands }) => stands !== "barring" && stands !== "gone",
  );
  if (files.some(({ heldFrom }) => heldFrom !== null && HELD_FOR_GOOD.has(heldFrom))) return "held_from_use" as const;
  if (run.state === "verdict") {
    return files.every(({ stands }) => stands === "taking" || stands === "ready") ? ("released" as const) : null;
  }
  return files.every(({ stands }) => stands === "ready") ? ("all_taken" as const) : null;
}
export function judged(turn: Turn, run: Run): Went {
  const event = verdictOn(turn.state, run);
  if (event === null) return turn.waits(run, "verdict");
  return turn.moves(run, event, event === "held_from_use" ? { cut: { why: "held_from_use" } } : {});
}
