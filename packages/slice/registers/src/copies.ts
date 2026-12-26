// A kept file that gives way to a copy: made here, with the cells of a removed row empty; or a member's own, which is read
// once it is released for the rows it still has.

import { writeLine } from "@civicsmith/found-register-files";
import { heldDocuments } from "@civicsmith/intake-review";
import { type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { dropTexts, loseTexts, noteEmptied } from "./barring.ts";
import { putStream, streamOf } from "./filing.ts";
import { apart, letGoFrom, unlessNamed } from "./keeping.ts";
import { tiesTo } from "./kept.ts";
import { AT_A_TIME, type Barring } from "./moving.ts";
import { bumpAll, moveKept, noteChanged, runIn, type State } from "./state.ts";
import { KEPT_FILE, LET_GO, TEXT } from "./tables.ts";
import { cellsIn, type KeptRow, type TextRow, textsIn } from "./texts.ts";
import { accept, digestOf, jsonOf, must, textIn, utf8 } from "./values.ts";

/** Lets a derived file go, once nothing names it. */
export const letFileGo = (tx: Transaction, sha: string | null): void => {
  if (sha !== null) letGoFrom(tx, sha, "");
};

// ---- a copy made here ----

const blankOf = ({ columns }: KeptRow): Uint8Array => utf8(writeLine(columns.map(() => "")));
/** The bytes of a kept file with some of its rows' cells empty, every line keeping its place. */
async function* emptied(state: State, kept: KeptRow, texts: readonly TextRow[]): AsyncIterable<Uint8Array> {
  const lost = [...texts].sort((a, b) => a.begins - b.begins);
  let at = 0;
  for await (const piece of streamOf(state.given.derived, kept.sha256 as Sha256Hex)) {
    let from = 0;
    for (let next = lost[0]; next !== undefined && next.begins < at + piece.length; next = lost[0]) {
      if (next.begins >= at + from) {
        yield piece.subarray(from, next.begins - at);
        yield blankOf(kept);
      }
      from = Math.min(piece.length, next.begins + next.bytes - at);
      if (next.begins + next.bytes > at + piece.length) break;
      lost.shift();
    }
    yield piece.subarray(from);
    at += piece.length;
  }
}
/** Puts by a copy of a kept file without some rows, whose bytes nobody holds, and answers its digest; `null` where the
 *  team's files can't be reached. It goes by itself unless it is taken (`giveWay`). */
export async function copyWithout(state: State, kept: KeptRow, texts: readonly TextRow[]): Promise<Sha256Hex | null> {
  const hash = startSha256();
  for await (const piece of emptied(state, kept, texts)) hash.update(piece);
  const { sha256, blank } = await apart(state, hash, []);
  const whole = async function* (): AsyncIterable<Uint8Array> {
    yield* emptied(state, kept, texts);
    yield utf8("\n".repeat(blank));
  };
  state.transact(null, (tx) => accept(letGoFrom(tx, sha256, unlessNamed(state))));
  const put = await putStream(state.given.derived, sha256, whole());
  return put.ok ? sha256 : null;
}
/** From which documents the rows of a kept file came, as it is kept with the copy that takes its place. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const cameOf = (state: State, { document }: KeptRow): string | null => {
  const ties = document === null ? [] : (tiesTo(state, [document]).get(document) ?? []);
  const came = new Set(ties.flatMap(({ way, other }) => (way === "register_part" ? [other] : [])));
  return came.size === 0 ? null : jsonOf([...came]);
};
/** Has a copy made here stand in a kept file's place, with the rows left. */
export function giveWay(
  state: State,
  tx: Transaction,
  kept: KeptRow,
  texts: readonly TextRow[],
  copy: string,
  sha: string,
): void {
  const came = cameOf(state, kept);
  letFileGo(tx, kept.sha256);
  letFileGo(tx, kept.searched);
  runIn(tx, sql`DELETE FROM ${LET_GO} WHERE sha256 = ${sha}`);
  const blank = blankOf(kept).length;
  for (const { line, bytes } of texts)
    runIn(tx, sql`UPDATE ${TEXT} SET begins = begins + ${blank - bytes} WHERE kept = ${kept.n} AND line > ${line}`);
  moveKept(tx, kept.n, "given_way");
  runIn(
    tx,
    sql`UPDATE ${KEPT_FILE} SET document = ${copy}, came_of = ${came}, sha256 = ${sha}, searched = NULL WHERE n = ${kept.n}`,
  );
}

// ---- a member's own copy ----

/** Has a member's own copy stand in the place of a kept file that is expunged; its rows wait until it is read. */
export function giveWayToMembers(
  state: State,
  tx: Transaction,
  kept: KeptRow,
  copy: string,
  why: NonNullable<KeptRow["redacted"]>,
): void {
  const came = cameOf(state, kept);
  letFileGo(tx, kept.sha256);
  letFileGo(tx, kept.searched);
  moveKept(tx, kept.n, "given_way");
  runIn(
    tx,
    sql`UPDATE ${KEPT_FILE} SET document = ${copy}, came_of = ${came}, sha256 = NULL, searched = NULL, redacted = ${JSON.stringify(why)} WHERE n = ${kept.n}`,
  );
}
/** Whether a member's copy stands somewhere whose bytes aren't known here yet. */
export const isUnnamed = (state: State): boolean =>
  state.one(sql`SELECT 1 AS held FROM ${KEPT_FILE} WHERE redacted IS NOT NULL AND sha256 IS NULL LIMIT 1`) !== null;
/** Learns the bytes of members' copies, by which file safety and the derived files know them. */
export function nameCopies(state: State, ctx: CallContext): void {
  const waiting = state.rows(
    sql`SELECT n, document FROM ${KEPT_FILE} WHERE redacted IS NOT NULL AND sha256 IS NULL LIMIT 200`,
  );
  const held = heldDocuments(
    state.given.reviewing,
    ctx,
    waiting.map(({ document }) => String(document) as never),
  );
  waiting.forEach(({ n = null }, at) => {
    const sha = held[at]?.capture ?? null;
    if (sha !== null)
      state.transact(null, (tx) =>
        accept(runIn(tx, sql`UPDATE ${KEPT_FILE} SET sha256 = ${sha} WHERE n = ${n}`).length),
      );
  });
}

/** The lines of a file, blank ones too, each with where its bytes lie. A line ends where no quotation is open. */
async function* linesOf(state: State, sha: Sha256Hex): AsyncIterable<{ begins: number; bytes: Uint8Array }> {
  const [mark, end] = [0x22, 0x0a];
  let held = new Uint8Array(0);
  let [begins, isQuoted] = [0, false];
  for await (const piece of streamOf(state.given.derived, sha)) {
    let from = 0;
    for (let at = 0; at < piece.length; at += 1) {
      if (piece[at] === mark) isQuoted = !isQuoted;
      if (piece[at] !== end || isQuoted) continue;
      const bytes = joined(held, piece.subarray(from, at + 1));
      yield { begins, bytes };
      begins += bytes.length;
      held = new Uint8Array(0);
      from = at + 1;
    }
    held = joined(held, piece.subarray(from));
  }
  if (held.length > 0) yield { begins, bytes: held };
}
function joined(a: Uint8Array, b: Uint8Array): Uint8Array<ArrayBuffer> {
  const both = new Uint8Array(a.length + b.length);
  both.set(a);
  both.set(b, a.length);
  return both;
}
/** Finds each row of a kept file again in the copy that a member made of it, at its own line and with its own cells; the
 *  rows whose cells the copy no longer has go. Begun again after a stop, it comes to the same. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function readCopy(
  state: State,
  ctx: CallContext,
  kept: KeptRow,
  why: Pick<Barring, "ground" | "by" | "at">,
): Promise<void> {
  let line = 0;
  let after = 0;
  let found = new Map<number, { readonly begins: number; readonly bytes: number; readonly written: string }>();
  const settle = (isLast: boolean): void => {
    for (;;) {
      const texts = textsIn(state, kept.n, after, AT_A_TIME).filter((text) => isLast || text.line <= line);
      const last = texts.at(-1);
      if (last === undefined) break;
      state.transact(null, (tx) => {
        const going = { state, tx, ctx, register: kept.register, part: kept.part, ...why, at: state.instant() };
        const lost: TextRow[] = [];
        for (const text of texts) {
          const one = found.get(text.line);
          if (one === undefined || one.written !== text.written) lost.push(text);
          else runIn(tx, sql`UPDATE ${TEXT} SET begins = ${one.begins}, bytes = ${one.bytes} WHERE n = ${text.n}`);
        }
        loseTexts(going, lost);
        noteEmptied(going, lost);
        dropTexts(going, lost);
        if (lost.length > 0) {
          noteChanged(tx, kept.register, going.at);
          bumpAll(tx, kept.register);
        }
        return accept(true);
      });
      after = last.line;
    }
    found = new Map();
  };
  for await (const { begins, bytes } of linesOf(state, must(shaOf(kept), "the copy's digest"))) {
    line += 1;
    found.set(line, { begins, bytes: bytes.length, written: digestOf(cellsIn(textIn(bytes))) });
    if (found.size >= AT_A_TIME) settle(false);
  }
  settle(true);
  state.transact(null, (tx) =>
    accept(runIn(tx, sql`UPDATE ${KEPT_FILE} SET redacted = NULL, lines = ${line} WHERE n = ${kept.n}`).length),
  );
}
const shaOf = ({ sha256 }: KeptRow) =>
  sha256 === null ? ({ ok: false, code: "not_known" } as const) : ({ ok: true, value: sha256 as Sha256Hex } as const);
