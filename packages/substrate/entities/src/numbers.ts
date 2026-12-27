// What a call that asks who holds a number is told went of what said so, read in a letter whose file gave way since. An
// identifier goes with that file, its number too, so a mark of the number is left (`NUMBER_MARK`): a digest under a
// secret that goes with the team's own copy, by which whoever asks by the same number finds it again. Whom it named and
// what days it held are gone with it, so it is told whoever holds the number now, and on whatever day is asked of.
import type { Recognized } from "@civicsmith/found-id-spaces";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { gaveWayIn, gone, toldOf } from "./removed.ts";
import { type EntitiesState, runIn, text } from "./state.ts";
import { IDENTIFIER, NUMBER_KEY, NUMBER_MARK } from "./tables.ts";

/** A number as it is held: its space, its form and its normal form. */
type Numbered = Pick<Recognized, "space" | "form" | "normal">;

const secretHeld = (state: EntitiesState): string | null => {
  const [row] = state.rows(sql`SELECT secret FROM ${NUMBER_KEY}`);
  return row === undefined ? null : text(row.secret);
};

/** The secret, drawn where none is held yet. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function secretIn(state: EntitiesState, tx: Transaction): string {
  const held = secretHeld(state);
  if (held !== null) return held;
  if (state.randomness === null)
    throw new TypeError("entities: nothing gives the randomness that a secret is drawn from");
  const bytes = new Uint8Array(32);
  state.randomness.fill(bytes);
  const secret = sha256(bytes);
  runIn(tx, sql`INSERT INTO ${NUMBER_KEY} (one, secret) VALUES (1, ${secret})`);
  return secret;
}

// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const markOf = (secret: string, { space, form, normal }: Numbered): string =>
  sha256(canonicalJson([secret, "number", space, form, normal]));

/** Leaves the mark of a number, given the row of the identifier that goes, whose letter stays. */
// canon:tnxf4b — The removal of cited material is never silent
export function keepNumberMark(state: EntitiesState, tx: Transaction, row: Row): void {
  const mark = markOf(secretIn(state, tx), {
    space: text(row.space),
    form: text(row.form),
    normal: text(row.normal),
  } as Numbered);
  runIn(
    tx,
    sql`INSERT INTO ${NUMBER_MARK} (mark, document, read_at) VALUES (${mark}, ${text(row.document)}, ${text(row.made_at)}) ON CONFLICT DO NOTHING`,
  );
}

/** Takes the marks that a letter left, which nobody is told of once it is expunged itself. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const takeNumberMarks = (tx: Transaction, document: string): void =>
  void runIn(tx, sql`DELETE FROM ${NUMBER_MARK} WHERE document = ${document}`);

/** What the call is told went of what said who holds a number: each identifier that stood until its letter's file gave
 *  way, found by itself or by its mark, so that it is told alike before what was read there is taken and after. */
// canon:tnxf4b — The removal of cited material is never silent
export function numberRemoved(state: EntitiesState, ctx: CallContext, asked: Numbered): readonly RemovedNote[] {
  if (gaveWayIn(state, ctx) === null) return [];
  const { space, form, normal } = asked;
  const held = state.rows(
    sql`SELECT document, made_at AS at FROM ${IDENTIFIER} WHERE space = ${space} AND normal = ${normal} AND form = ${form} AND withdrawn_at IS NULL AND document IS NOT NULL`,
  );
  const secret = secretHeld(state);
  const marked =
    secret === null
      ? []
      : state.rows(sql`SELECT document, read_at AS at FROM ${NUMBER_MARK} WHERE mark = ${markOf(secret, asked)}`);
  return toldOf(state, ctx, "numbers", "numbers", [...gone(state.standing(), held), ...marked]);
}
