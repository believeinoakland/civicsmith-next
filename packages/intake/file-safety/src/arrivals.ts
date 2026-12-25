// Taking up the files capture gives, sound or not, and withdrawing one whose bytes were found to be others, which is
// taken up first where no run has done so yet.
import { type FileArrived, filesArrived } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { foundAltered, givenAltered, givenSound, type Of } from "./altered.ts";
import { ARRIVALS, type FileRow, fileOf } from "./files.ts";
import { changing } from "./judge.ts";
import { runIn, type SafetyState, setMark } from "./state.ts";
import { FILE } from "./tables.ts";

/** How many files are taken up at once. */
const ARRIVED_MOST = 200;

type Position = Parameters<typeof filesArrived>[1];

const arrivals = (state: SafetyState, limit: number) =>
  filesArrived(state.given.capturing, state.mark(ARRIVALS) as Position, limit);

/** Whether capture gave a file that isn't taken up yet. */
export const hasArrivals = (state: SafetyState): boolean => arrivals(state, 1).files.length > 0;

/** Takes up every file capture gave since the last time, answering whether there was any. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export function takeArrived(state: SafetyState, ctx: CallContext): boolean {
  let did = false;
  for (;;) {
    const { files, next } = arrivals(state, ARRIVED_MOST);
    if (files.length === 0 || next === null) return did;
    did = true;
    state.write(null, (tx) => {
      for (const one of files) takeOne(state, tx, ctx, one);
      setMark(tx, ARRIVALS, next);
    });
  }
}

function takeOne(state: SafetyState, tx: Transaction, ctx: CallContext, one: FileArrived): void {
  const { document, capture: file, bytes, name, mediaType, at, is, sound } = one;
  const [held] = runIn(tx, sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  const row: FileRow =
    held === undefined
      ? {
          no: null,
          document,
          file,
          own: is === "document",
          bytes,
          name,
          mediaType,
          fetched: one.fetched,
          arrived: at,
          alteredAt: null,
        }
      : fileOf(state, held);
  const now = state.now();
  changing(
    state,
    tx,
    ctx,
    row,
    () => {
      if (held === undefined)
        runIn(
          tx,
          sql`INSERT INTO ${FILE} (document, file, is_a, bytes, name, media_type, fetched, arrived, due, look_due) VALUES (${document}, ${file}, ${is}, ${bytes}, ${name}, ${mediaType}, ${one.fetched ? 1 : 0}, ${at}, ${sound ? now : null}, ${is === "document" ? now : null})`,
        );
      if (sound) givenSound(state, tx, { document, file });
      else givenAltered(tx, { document, file }, at);
    },
    held === undefined,
  );
}

/** Withdraws a file that a look begun at an instant (`lookBegun`) found to be of other bytes, in a transaction of its
 *  own, and does what follows. One forgotten is no longer held. */
export function markAltered(state: SafetyState, ctx: CallContext, { document, file }: Of, begun: number): void {
  const held = (): Row | null => state.row(sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  let one = held();
  if (one === null && takeArrived(state, ctx)) one = held();
  const row = one === null ? null : fileOf(state, one);
  if (row !== null && row.alteredAt === null)
    state.write(null, (tx) => changing(state, tx, ctx, row, () => foundAltered(state, tx, { document, file }, begun)));
}
