// A file that its source gave again: it says of every row what the file of the same bytes said, whatever a file between
// the two says.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { takePlace } from "./comparing.ts";
import { type FileRow, fileAt, judgeLesser, noteFile, placedWith, worldOf } from "./files.ts";
import { asksNothing } from "./filter.ts";
import { standsAfter, until } from "./history.ts";
import {
  AT_A_TIME,
  alikeIn,
  covers,
  ENDED,
  endJob,
  type GivenAgain,
  isStill,
  jobOf,
  leaveMoves,
  type Pass,
  rowsKnown,
  type Standing,
  setJob,
  writeSay,
} from "./moving.ts";
import { shelfFor } from "./rows.ts";
import { bump, noteChanged, runIn, type State } from "./state.ts";
import { PASS, ROW, SAY } from "./tables.ts";
import { accept, there } from "./values.ts";
import { wordsOf } from "./words.ts";

/** Notes a file that its source said is unchanged: another file that it gave then, of the same bytes. What a member said
 *  that it covers and of its standing is said of the same bytes; what they said of its date is said of the first. Where
 *  the file just before it is of those bytes, every row stands as that one had it; else `register-rows` sets it against
 *  what stands before it. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
export function noteGiven(state: State, tx: Transaction, reading: C.ReadingId, file: FileRow, at: Instant): void {
  const { register, part, data } = file;
  const n = noteFile(state, tx, register, {
    // Only a file read at its source can be given again, and the digest of one never goes.
    from: {
      ...file.from,
      ...{ arrival: null, document: null, at },
      sha256: there(file.sha256, "the digest of a file given again"),
    },
    data: { part, covers: file.covers },
    confirmed: file.confirmed,
    dated: { dated: "served", on: at },
    standing: file.standingBy ?? file.standing,
    reason: null,
    speaks: "whole",
    listed: at,
  });
  bump(tx, register, part);
  const open = state.askedOf(reading, file.sha256)?.open === true;
  const world = worldOf(state, data);
  const would = placedWith(state, data, world, there(fileAt(state, n), "the file"));
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  judgeLesser(state, tx, n, would);
  const place = would.get(n) ?? null;
  const [before] = [...would].find(([, one]) => place !== null && one === place - 1) ?? [];
  const same = before === undefined ? null : fileAt(state, before);
  if (same !== null && same.sha256 === file.sha256 && same.from.inside === file.from.inside) {
    notePassAgain(state, tx, { file: n, as: same.n, reading, open }, at);
    if (open) displaceBy(state, tx, register, part, n, []);
    return;
  }
  const standing = jobOf(state, register, part, "given");
  const others = standing?.job.job === "given" ? standing.job.of : [];
  const of = [...others, { file: n, as: file.n, reading, open }];
  setJob(tx, register, part, { job: "given", of }, standing?.upto ?? "");
}
/** The reading of a file given again: as far as the file was read then, and by what this one asks. */
function notePassAgain(state: State, tx: Transaction, { file, as, reading, open }: GivenAgain, at: string): void {
  const filter = state.askedOf(reading, there(fileAt(state, file), "the file").sha256)?.filter;
  const every = filter !== undefined && asksNothing(filter);
  runIn(
    tx,
    sql`INSERT INTO ${PASS} (file, reading, data, open, speaks, every, keyed, listed, upto, owed) SELECT ${file}, ${reading}, data, ${open ? 1 : 0}, speaks, ${every ? 1 : 0}, keyed, ${at}, ${ENDED}, 0 FROM ${PASS} WHERE file = ${as} ORDER BY listed DESC LIMIT 1 ON CONFLICT (file, reading) DO NOTHING`,
  );
}
/** Gives the file its place, and leaves the rows to be moved where others lost or gained theirs, or `also` say so. */
function displaceBy(
  state: State,
  tx: Transaction,
  register: string,
  part: string,
  n: number,
  also: readonly number[],
): void {
  const { before, after, changed, data } = takePlace(state, tx, register, part, n);
  // By the files held now: others may have come since its source gave it.
  judgeLesser(state, tx, n, after);
  if (changed.length + also.length === 0) return;
  const job = { job: "files", stood: [[data, [...before]]], moved: null, source: true, done: [] } as const;
  leaveMoves(state, tx, register, part, { ...job, changed: [...new Set([...changed, ...also])] });
}

/** Writes what the first of some files given again says of some rows, where that isn't what stands just before it; and
 *  in the end gives it its place. One of a hidden project's reading has none unless something moves by it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export async function givenStep(
  state: State,
  ctx: CallContext,
  standing: Standing,
  [first, ...others]: readonly GivenAgain[],
): Promise<void> {
  const { register, part, upto } = standing;
  if (first === undefined) return void state.transact(null, (tx) => accept(endJob(tx, standing)));
  const [file, as] = [there(fileAt(state, first.file), "the file"), there(fileAt(state, first.as), "the file before")];
  const { n, data } = file;
  const next = state
    .rows(
      sql`SELECT DISTINCT known FROM ${ROW} WHERE data = ${data} AND known > ${upto} ORDER BY known LIMIT ${AT_A_TIME}`,
    )
    .map(({ known }) => String(known));
  const rows = rowsKnown(state, data, next).filter((row) => row.into === null && !row.frozen);
  const shelf = await shelfFor(state, ctx, rows, [], true);
  const { ready } = shelf;
  const alike = alikeIn(ready.texts);
  const wordFor = wordsOf(shelf, as, () => true);
  const filter = state.askedOf(first.reading, file.sha256)?.filter;
  const pass = {
    reading: first.reading,
    sha: file.sha256,
    every: filter !== undefined && asksNothing(filter),
  } as Pass;
  state.transact(ctx, (tx) => {
    if (!isStill(state, standing)) return accept(false);
    const at = state.instant();
    const world = placedWith(state, data, worldOf(state, data), file);
    const place = world.get(n) ?? null;
    for (const row of rows) {
      if (!covers(state, ready, row.n, pass)) continue;
      const word = wordFor(row);
      const before = until(ready.says.get(row.n) ?? [], world, place);
      if (word === null) {
        // What the bytes had can't be told any more, so the file says nothing of the row.
        if (first.open) writeSay({ tx, ready, at }, row.n, { file: n, did: "unkept", text: null });
        continue;
      }
      const { did, text } = word;
      const isSame =
        did === before.did &&
        (did !== "reads" ||
          text === before.text ||
          (text !== null && before.text !== null && alike(text, before.text)));
      const movesNothing =
        isSame ||
        (did !== "reads" && (before.standing === null || standsAfter(before.standing, did) === before.standing));
      if (first.open ? isSame && place !== null : movesNothing) continue;
      writeSay({ tx, ready, at }, row.n, { file: n, did, text });
    }
    const last = next.at(-1);
    if (last !== undefined) {
      setJob(tx, register, part, standing.job, last);
      return accept(true);
    }
    notePassAgain(state, tx, first, file.from.at);
    const isOtherwise =
      runIn(tx, sql`SELECT 1 AS held FROM ${SAY} WHERE file = ${n} AND did <> 'unkept' LIMIT 1`).length > 0;
    if (first.open || isOtherwise) displaceBy(state, tx, register, part, n, isOtherwise ? [n] : []);
    if (isOtherwise) noteChanged(tx, register, at);
    if (others.length === 0) endJob(tx, standing);
    else setJob(tx, register, part, { job: "given", of: others }, "");
    bump(tx, register, part);
    return accept(true);
  });
}
