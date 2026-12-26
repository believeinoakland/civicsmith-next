// What is kept of an expunged document's line, sealed by a secret of the package's own. Rows and secret travel together,
// in the part of a team's copy that is for administrators alone: whoever can open that part can read, by their ids, which
// removed documents were copies of which, or came out of which, those removed as confidential among them. Whoever can't
// open it learns nothing. The program alone uses it: no read, search, refusal or log hands out any of it.
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { Tie } from "./line.ts";
import type { State, Writing } from "./state.ts";
import { GONE_LINE, LINE_KEY } from "./tables.ts";

/** Each way, written as the figure of its place here, or of that and as many more where the other came out of the one that
 *  goes. */
const WAYS: readonly Tie["way"][] = ["same_bytes", "redacted", "register_part", "with_page", "unpacked", "part"];
/** What is sealed is filled up to a multiple of this, so that its length tells nothing. */
const FILLED_TO = 64;
const [BYTES, HEX] = [32, 16];

/** What stands in a row of `GONE_LINE`. */
export type Sealed = { readonly gone: string; readonly other: string; readonly said: string };
export type Seal = {
  /** What tells rows sealed by this secret from any others. */
  readonly name: string;
  /** The mark of a document, by which its rows are found. */
  readonly markOf: (document: string) => string;
  /** The ties between one that goes and another, as one row. */
  readonly close: (gone: string, other: string, ties: readonly Tie[]) => Sealed;
  readonly open: (row: Sealed) => readonly Tie[];
};
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function sealOf(secret: string): Seal {
  const markOf = (document: string): string => sha256(`${secret}\ndocument\n${document}`);
  /** The stream that a row's words are sealed with, which is of no other row: a document goes once. */
  const streamOf = ({ gone, other }: Pick<Sealed, "gone" | "other">, length: number): string =>
    Array.from({ length: Math.ceil(length / BYTES) }, (_, n) =>
      sha256(`${secret}\nsaid\n${gone}\n${other}\n${n}`),
    ).join("");
  const byteAt = (hex: string, at: number): number => Number.parseInt(hex.slice(2 * at, 2 * at + 2), HEX);
  return {
    name: sha256(`${secret}\nname`),
    markOf,
    close: (gone, other, ties) => {
      const ways = ties.map(({ document, way }) => WAYS.indexOf(way) + (document === gone ? 0 : WAYS.length));
      const words = [gone, other, [...new Set(ways)].map((one) => one.toString(HEX)).join("")].join(" ");
      const filled = words.padEnd(Math.ceil(words.length / FILLED_TO) * FILLED_TO);
      const marks = { gone: markOf(gone), other: markOf(other) };
      const stream = streamOf(marks, filled.length);
      const said = Array.from(filled, (one, at) =>
        (one.charCodeAt(0) ^ byteAt(stream, at)).toString(HEX).padStart(2, "0"),
      );
      return { ...marks, said: said.join("") };
    },
    open: (row) => {
      const stream = streamOf(row, row.said.length / 2);
      const words = Array.from({ length: row.said.length / 2 }, (_, at) =>
        String.fromCharCode(byteAt(row.said, at) ^ byteAt(stream, at)),
      );
      const [gone = "", other = "", ways = ""] = words.join("").trimEnd().split(" ");
      return Array.from(ways, (figure) => {
        const at = Number.parseInt(figure, HEX);
        const way = WAYS[at % WAYS.length] as Tie["way"];
        return at < WAYS.length ? { document: gone, source: other, way } : { document: other, source: gone, way };
      });
    },
  };
}

/** The seal, `null` where nothing was ever sealed. */
export function sealHeld(state: State): Seal | null {
  const [row] = state.rows(sql`SELECT secret FROM ${LINE_KEY}`);
  return row === undefined ? null : sealOf(String(row.secret));
}
/** Whether a row is held that the seal at hand, or none, can't open: its secret was left behind. */
export const isAnyLost = (state: State, seal: Seal | null): boolean =>
  state.rows(sql`SELECT 1 FROM ${GONE_LINE} WHERE under <> ${seal?.name ?? ""} LIMIT 1`).length > 0;
/** The seal, its secret drawn where there is none yet: at the first removal and never before, since a team's copy is put
 *  back only where nothing is written. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function sealDrawn(w: Writing): Seal {
  const held = w.run(sql`SELECT secret FROM ${LINE_KEY}`)[0];
  if (held !== undefined) return sealOf(String(held.secret));
  const bytes = new Uint8Array(BYTES);
  w.state.given.randomness.fill(bytes);
  const secret = sha256(bytes);
  w.run(sql`INSERT INTO ${LINE_KEY} (one, secret) VALUES (1, ${secret})`);
  return sealOf(secret);
}
