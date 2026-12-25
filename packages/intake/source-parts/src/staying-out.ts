// What a row says, piece by piece, and by it whether something a member may see is in nobody's part of a copy.
import type { LockedRow } from "@civicsmith/kernel-store";
import { rowOf } from "./form.ts";
import { isObject } from "./values.ts";

/** One thing a row says: where in it, and what. */
type Piece = { readonly at: string; readonly said: unknown };

/** What a text holds where it is a list or an object written as JSON, or the value as it is. */
function heldBy(value: unknown): unknown {
  if (typeof value !== "string" || !/^[[{]/.test(value)) return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/** A list says what each of its members does, wherever in it one stands; what is `null`, or empty, says nothing. */
function* piecesIn(at: string, value: unknown): Generator<Piece> {
  if (value === null) return;
  if (Array.isArray(value)) for (const one of value) yield* piecesIn(`${at}[]`, one);
  else if (isObject(value) && !(value instanceof Uint8Array))
    for (const [name, one] of Object.entries(value)) yield* piecesIn(`${at}.${name}`, one);
  else yield { at, said: value };
}

/** What a row says beside its own key. A mark that something was expunged says nothing. */
function* saidBy({ key, row }: LockedRow): Generator<Piece> {
  for (const [name, value] of Object.entries(row))
    for (const piece of piecesIn(name, heldBy(value))) if (String(piece.said) !== key) yield piece;
}
export const saysSomething = (row: LockedRow): boolean => saidBy(row).next().done !== true;

const nameOf = ({ at, said }: Piece): string => `${at} ${String(said)}`;
const INSTANT = /^\d{4}-\d\d-\d\dT/;
/** What a piece says for whoever is told less of the same: of an instant its day; of a mark that is set, that it isn't,
 *  since a row says to nobody that something is left out of it. */
const lessOf = ({ at, said }: Piece): readonly Piece[] => [
  { at, said: 0 },
  { at, said: false },
  ...(typeof said === "string" && INSTANT.test(said) ? [{ at, said: said.slice(0, "YYYY-MM-DD".length) }] : []),
];

const saidIn = (line: string): readonly Piece[] => {
  const read = rowOf(line);
  return read === null ? [] : [...saidBy(read[1])];
};

/** Whether a row as one member sees it says something that no part does, by the lines in which the parts hold that row.
 *  It goes by what is said, not by where: a member who is told an instant isn't served by a part that says its day. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function staysOut(line: string, locked: ReadonlySet<string>): boolean {
  if (locked.has(line)) return false;
  const held = new Set([...locked].flatMap(saidIn).flatMap((piece) => [piece, ...lessOf(piece)].map(nameOf)));
  return saidIn(line).some((piece) => !held.has(nameOf(piece)));
}
