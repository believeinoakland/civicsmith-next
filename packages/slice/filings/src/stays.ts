// What a member says, as they approve a text, of each sentence of fact with a figure, a day, a name or a quotation that is
// in nothing it cites: why it stays as it is. It stops nothing but an approval that says nothing of it, and the same member
// isn't asked again of a sentence that nothing changed in.

import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { StatedAs } from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { said, type VersionHeld, wordsWritten } from "./held.ts";
import type { SentenceRead } from "./sentences.ts";
import { sentencesOf } from "./splitting.ts";
import type { State } from "./state.ts";
import { ACT, STAY } from "./tables.ts";
import { asJson, sentenceKey } from "./values.ts";

/** Where a reason was written. */
type SaidAt = { readonly act: C.FilingsActId; readonly slot: string };
/** A sentence of a version that is asked about, as it is kept, with the caller's own earlier reason where nothing of it
 *  changed since. */
export type StayAsked = {
  readonly words: string;
  readonly sentence: string;
  readonly missing: string;
  readonly as: StatedAs;
  readonly cites: string;
  readonly said: SaidAt | null;
};
const saidAt = (row: Row): SaidAt => ({ act: row.said_act as unknown as C.FilingsActId, slot: String(row.said_slot) });
const isHeld = (state: State, { act, slot }: SaidAt): boolean => (said(state, act, slot)?.words ?? null) !== null;

/** What is asked of each of these sentences, by its words and what is missing of it. At once. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
export function staysAsked(
  { state, ctx }: Eyes,
  text: C.TextId,
  read: readonly SentenceRead[],
  lacking: ReadonlyMap<string, string>,
): readonly StayAsked[] {
  return read.flatMap(({ words, mark }): readonly StayAsked[] => {
    const missing = lacking.get(words);
    if (missing === undefined) return [];
    const of = {
      ...{ words, sentence: sentenceKey(words), missing, as: mark?.as ?? ("fact" as const) },
      cites: canonicalJson(asJson((mark?.cites ?? []).map(({ on }) => on))),
    };
    const earlier = state
      .rows(
        sql`SELECT s.* FROM ${STAY} s JOIN ${ACT} a ON a.act = s.act WHERE s.outgoing = ${text} AND s.sentence = ${of.sentence} AND s.missing = ${missing} AND s.stated = ${of.as} AND s.cites = ${of.cites} AND a.by_actor = ${ctx.caller} ORDER BY s.write_order DESC`,
      )
      .map(saidAt)
      .find((one) => isHeld(state, one));
    return [{ ...of, said: earlier ?? null }];
  });
}

/** What was said so with an approval, as a call reads it: the sentence by its words while they stand. */
export function staysShown(eyes: Eyes, version: VersionHeld, approval: C.FilingsActId): C.Approval["stays"] {
  const { state } = eyes;
  const rows = state.rows(sql`SELECT * FROM ${STAY} WHERE act = ${approval} ORDER BY place`);
  if (rows.length === 0) return [];
  const words = eyes.writtenIn(version).words === null ? null : wordsWritten(state, version);
  const sentences = new Map(
    (words === null ? [] : sentencesOf(state, words, version.language)).map((one) => [sentenceKey(one), one] as const),
  );
  return rows.flatMap((row) => {
    const at = saidAt(row);
    const why = eyes.written(at.act, at.slot);
    const sentence = sentences.get(String(row.sentence)) ?? null;
    const [act] = state.rows(sql`SELECT at FROM ${ACT} WHERE act = ${at.act}`);
    if (why === null || act === undefined) return [];
    const missing = sentence === null ? null : String(row.missing);
    return [{ sentence, missing, why, at: act.at as unknown as C.Approval["at"] }];
  });
}
