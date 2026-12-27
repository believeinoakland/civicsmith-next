// The editions of a dataset that a call is told went, read in a letter whose file gave way since or in a document that is
// gone. A declaration loses its
// vintage with what else was read there, and with it the key by which its edition was found, so a mark of the key is left
// (`EDITION_MARK`): a digest under a secret that goes with the team's own copy, by which whoever asks by the same key
// finds it again. What days the edition was of is gone with it, so it is told on whatever day is asked of.
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ReadThen, RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { toldOf } from "./notes.ts";
import { text } from "./shapes.ts";
import { type DatasetsState, runIn } from "./state.ts";
import { DATA_TABLE, EDITION_MARK, MARK_KEY } from "./tables.ts";

const secretHeld = (state: DatasetsState): string | null => {
  const [row] = state.rows(sql`SELECT secret FROM ${MARK_KEY}`);
  return row === undefined ? null : text(row.secret);
};

/** The secret, drawn where none is held yet. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function secretIn(state: DatasetsState, tx: Transaction): string {
  const held = secretHeld(state);
  if (held !== null) return held;
  const bytes = new Uint8Array(32);
  state.randomness.fill(bytes);
  const secret = sha256(bytes);
  runIn(tx, sql`INSERT INTO ${MARK_KEY} (one, secret) VALUES (1, ${secret})`);
  return secret;
}

// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const markOf = (secret: string, vintage: string): string => sha256(canonicalJson([secret, "vintage", vintage]));

/** Leaves the mark of each declaration named, whose vintage is about to be taken, with a file of its letter
 *  or with the document itself. One left before stays, though the letter goes later. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function keepEditionMarks(
  state: DatasetsState,
  tx: Transaction,
  declarations: readonly number[],
): void {
  const named = canonicalJson(declarations as JsonValue);
  const keyed = runIn(
    tx,
    sql`SELECT seq, vintage_key FROM ${DATA_TABLE} WHERE vintage_key IS NOT NULL AND seq IN (SELECT value FROM json_each(${named}))`,
  );
  if (keyed.length === 0) return;
  const secret = secretIn(state, tx);
  for (const { seq, vintage_key } of keyed)
    runIn(
      tx,
      sql`INSERT INTO ${EDITION_MARK} (declaration, mark) VALUES (${Number(seq)}, ${markOf(secret, text(vintage_key))}) ON CONFLICT DO NOTHING`,
    );
}

/** What the call is told went of the editions of these vintage keys, whichever days they were of: each declaration that it
 *  would see but for its letter's file, or but for its document's going, found by its key or by its mark, so that it is told alike before what was read
 *  there is taken and after. Only those of a document of which something went are read, since the others tell nothing. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function editionsRemoved(
  state: DatasetsState,
  ctx: CallContext,
  vintages: readonly string[],
): readonly RemovedNote[] {
  if (vintages.length === 0) return [];
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const secret = secretHeld(state);
  const keys = canonicalJson(vintages);
  const marks = canonicalJson(secret === null ? [] : vintages.map((vintage) => markOf(secret, vintage)));
  const rests = state
    .rows(
      sql`SELECT document, focus, made_at FROM ${DATA_TABLE} WHERE document IN (SELECT value FROM json_each(${canonicalJson([...gaveWay])})) AND (vintage_key IN (SELECT value FROM json_each(${keys})) OR seq IN (SELECT declaration FROM ${EDITION_MARK} WHERE mark IN (SELECT value FROM json_each(${marks})))) ORDER BY seq`,
    )
    .filter(({ focus = null }) => state.open(ctx, focus))
    .map(
      ({ document, made_at }): ReadThen => ({
        ...{ readIn: [text(document) as Id<string>], seenBy: [] },
        at: text(made_at) as Instant,
      }),
    );
  return toldOf(state, ctx, "editions", "editions", { holds: "several", rests, about: "other" });
}
