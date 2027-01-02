// What a member says, as they approve a text, of each sentence of fact, or that only asks for something, with a figure, a day, a name or a quotation that is
// in nothing it cites: why it stays as it is. It stops nothing but an approval that says nothing of it, and the same member
// isn't asked again of a sentence that nothing changed in. Nobody is asked of what Civicsmith itself put there from the
// record, nor of the name that a letter closes with; but of what a member typed into the action, whoever set it there.

import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { StatedAs } from "@civicsmith/slice-filing-facts";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { type FillHeld, fillsHeld, said, type VersionHeld, wordsWritten, writtenBy } from "./held.ts";
import type { SentenceRead } from "./sentences.ts";
import { sentencesAt, sentencesOf } from "./splitting.ts";
import type { State } from "./state.ts";
import { ACT, STAY } from "./tables.ts";
import { asJson, filledAt, STATEMENT, sentenceKey, spelled } from "./values.ts";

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

/** What of a blank's value the record, the profile or the team gave, where no member changed it since: all of it, where it
 *  holds no words that a member wrote in the action (`acts`). Of those that do, the days that Civicsmith set behind the
 *  words of each date; and the citation of each rule that one of the laws is held as, by the rule's own words, so that
 *  another number beside it is asked about. By the call's sight, or it would tell of a rule that the call may not see. */
function ofRecord({ state, ctx, action }: Eyes, { blank, from, acts, value }: FillHeld): readonly string[] {
  if (value === null || from === "member" || (typeof from === "object" && "changed" in from)) return [];
  if (acts.length === 0) return [value];
  if (blank === "dates") {
    const days = [...value.matchAll(/: (\d{4}(?:-\d\d){0,2})(?=; |$)/g)].map(([, day = ""]) => day);
    // More than there are dates: a member wrote one so too, and nothing tells which.
    return days.length > acts.length ? [] : days;
  }
  if (blank !== "laws") return [];
  return (action?.laws ?? []).flatMap(({ citation, norm }) => {
    const held = norm === null || !acts.includes(citation.act) ? null : normOf(state.given.norms, ctx, norm);
    return held?.ok ? [held.value.citation] : [];
  });
}
/** A line that is nothing but a name: words that begin with a capital, with the small words that stand in names. */
const NAME_ALONE =
  /^[–—-]?[ \t]*\p{Lu}[\p{L}\p{M}'’.-]*(?:[ \t]+(?:\p{Lu}[\p{L}\p{M}'’.-]*|(?:d[aeiou]s?|del|della|de[nr]|v[ao]n|la|le|el|al|bin|ibn|y|e)(?=[ \t]))){0,5}$/u;
/** By the key of each sentence of a version, the words in it of which its approver isn't asked why they stay: what the record
 *  gave of a blank that stands in it (`ofRecord`); and the name that the text closes with, where its last line is nothing
 *  else. Whether that is the writer's own can't be told, since a team knows its members by their handles. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
export function notAsked(eyes: Eyes, of: VersionHeld): ReadonlyMap<string, readonly string[]> {
  const { state } = eyes;
  const spared = new Map<string, readonly string[]>();
  const open = said(state, of.act, "words")?.words ?? null;
  if (open === null) return spared;
  const fills = fillsHeld(state, of);
  const given = new Map<string, readonly string[]>(fills.map((one) => [one.blank, ofRecord(eyes, one)]));
  const { words, spans } = filledAt(open, writtenBy(fills));
  const sentences = sentencesAt(state, words, of.language);
  const spare = (sentence: string, one: string) =>
    spared.set(sentenceKey(sentence), [...(spared.get(sentenceKey(sentence)) ?? []), one]);
  // Where composing changed letters at the edge of a blank, no place is told, and all is asked about.
  for (const { blank, from, to } of spelled(words) === words ? spans : [])
    for (const one of blank === STATEMENT ? [] : sentences)
      if (one.from < to && from < one.to) for (const its of given.get(blank) ?? []) spare(one.words, its);
  const [name = ""] = /[^\n]*$/.exec(words.trimEnd()) ?? [];
  const last = sentences.at(-1);
  const isLast = !open.trimEnd().endsWith(`{{${STATEMENT}}}`) && last?.words.endsWith(name.trim()) === true;
  if (last !== undefined && isLast && NAME_ALONE.test(name.trim())) spare(last.words, name.trim());
  return spared;
}

/** What is asked of each of these sentences, by its words and what is missing of it. At once. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
export function staysAsked(
  { state, ctx }: Eyes,
  text: C.TextId,
  read: readonly SentenceRead[],
  lacking: ReadonlyMap<string, string>,
): readonly StayAsked[] {
  return read.flatMap(({ words, mark, as }): readonly StayAsked[] => {
    const missing = lacking.get(words);
    if (missing === undefined) return [];
    const of = {
      ...{ words, sentence: sentenceKey(words), missing, as },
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
