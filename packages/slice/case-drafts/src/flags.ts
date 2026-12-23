// The sentences of an account that a proposal flags as unsupported. One is closed as its words or cites change; those
// left are held to the account as it now stands, wherever their sentences stand in it.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Drafting, DraftSentence, PartShown } from "../contract.ts";
import { moveDecided } from "./held-proposals.ts";
import { getText, putText, runIn, type Shelf } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { json, keyOf } from "./values.ts";

type Flags = Extract<Drafting, { readonly is: "flags" }>;

export function closeFlags(
  tx: Transaction,
  shelf: Shelf,
  draft: string,
  was: PartShown<"account">,
  now: PartShown<"account">,
): void {
  const open = runIn(
    tx,
    sql`SELECT proposal FROM ${PROPOSAL} WHERE project = ${shelf.project} AND draft = ${draft} AND proposes = 'flags' ORDER BY n`,
  );
  if (open.length === 0) return;
  const placed = placesOf(was.words ?? [], now.words ?? []);
  for (const { proposal } of open) {
    const id = String(proposal);
    const flags = json<Flags>(getText(shelf, PROPOSAL_WORDS, id));
    const kept = flags.flags.flatMap(({ sentence, why }) => {
      const at = placed.get(sentence);
      return at === undefined ? [] : [{ sentence: at, why }];
    });
    if (kept.length === 0) moveDecided(tx, shelf, id, null, "closed", null);
    else putText(tx, shelf, PROPOSAL_WORDS, id, keyOf({ ...flags, over: now.stamp, flags: kept }));
  }
}

/** Where each sentence that kept its words and its cites now stands, by where it stood. A sentence said twice is taken
 *  in its order. */
function placesOf(was: readonly DraftSentence[], now: readonly DraftSentence[]): ReadonlyMap<number, number> {
  const said = ({ text, cites }: DraftSentence) => keyOf([text, cites]);
  const free = new Map<string, number[]>();
  for (const [at, one] of now.entries()) free.set(said(one), [...(free.get(said(one)) ?? []), at]);
  const placed = new Map<number, number>();
  for (const [at, one] of was.entries()) {
    const next = free.get(said(one))?.shift();
    if (next !== undefined) placed.set(at, next);
  }
  return placed;
}
