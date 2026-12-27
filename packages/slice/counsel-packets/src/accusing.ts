// Whether words that a member wrote say that somebody followed a rule, or didn't: by the one list, that of
// `found/rule-questions`, and nowhere else.
import { accusingUnlessGiven } from "@civicsmith/found-rule-questions";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import type { ActionHeld } from "@civicsmith/slice-action";
import type { DeterminationId } from "@civicsmith/slice-determinations";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type Eyes, piecesRead } from "./eyes.ts";
import { type Field, type Refusal, refuse } from "./values.ts";

/** What a member wrote, by the field it stands in. */
export type Said = readonly [field: Field, words: string | null | undefined];

/** The words of norms that a member may be quoting: each passage of a norm's own text that one of these determinations
 *  relies on and the call may read. Where a norm is held without its text, what it requires was cited from any
 *  document, so nothing is given. */
function normsQuoted(eyes: Eyes, determinations: readonly DeterminationId[]): readonly string[] {
  const { state, ctx } = eyes;
  const pieces = determinations.flatMap((id) =>
    (eyes.determination(id)?.norms ?? []).flatMap(({ norm, rows }) => {
      const read = normOf(state.given.norms, ctx, norm);
      return read.ok && read.value.held.state === "text" ? rows.map(({ requires }) => requires) : [];
    }),
  );
  return piecesRead(state, ctx, pieces).flatMap(({ content }) => {
    const text = content?.text;
    if (text === undefined || text.words === null) return [];
    // A reviewer's comment or a header isn't the norm's own words.
    return text.stretches.filter(({ says }) => says === "document").map(({ from, to }) => text.words.slice(from, to));
  });
}

/** The refusal of the first text that says whether somebody followed a rule, naming its field and each such words of it;
 *  or `null`. Where no list is held for the language of the team's place, nothing is found. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function accusing(
  eyes: Eyes,
  determinations: readonly DeterminationId[],
  texts: readonly Said[],
): Refusal<C.WordsAccuse> | null {
  const place = eyes.state.given.jurisdiction();
  let given: readonly string[] | null = null;
  for (const [field, text] of texts) {
    if (text == null) continue;
    const found = accusingUnlessGiven(text, place, () => {
      given ??= normsQuoted(eyes, determinations);
      return given;
    });
    if (found === null || found.length === 0) continue;
    const facts: RefusalFact[] = found.map(({ words }) => ({ name: "forbidden_word", value: words }));
    return refuse("words_accuse", { facts: [{ name: "field", code: field }, ...facts] });
  }
  return null;
}
/** What a packet prints of its action in a member's words: the stake it declares, and why it claimed a breach early. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination
export const saidByAction = (action: ActionHeld | null): readonly Said[] => {
  const override = action?.override ?? null;
  const ground =
    override === null
      ? []
      : "cites" in override.ground
        ? [override.ground.cites]
        : [override.ground.what, override.ground.when];
  return [action?.stake, override?.reason, ...ground].map((written) => ["action", written?.words]);
};
