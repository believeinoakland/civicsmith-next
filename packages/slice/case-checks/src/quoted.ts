// The words of a passage as the case may quote them.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CitedPassage } from "@civicsmith/slice-case-facts";
import { checkPassage, writeExtractedText } from "@civicsmith/slice-case-judging";
import { coveredText } from "@civicsmith/slice-renditions";
import type { At } from "./legs.ts";
import type { Making, Stated } from "./making.ts";
import { asJson } from "./values.ts";

/** A passage in the words that travel. Of a copy in which something is covered they are the copy's: the record's own
 *  where they stand there still, else those of the part cited, with what is covered marked. Of a part that the copy's
 *  text leaves out nothing may be quoted, since what is covered may stand in it; nor of anything while there is no copy,
 *  which is then wanted whatever finding rests on it. Where a leg quotes it (`at`) it is wanted cited again. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function asCarried(
  making: Making,
  { material, travels }: Stated,
  passage: CitedPassage,
  at: At | null = null,
): CitedPassage | null {
  if ((travels.as === "waiting" || travels.as === "cannot") && travels.is === "covered") {
    if (travels.as === "waiting") making.want({ want: "copy", document: material });
    else making.want({ want: "cover", document: material, why: travels.why as never });
    return null;
  }
  if (travels.as !== "covered_copy") return passage;
  const text = coveredText(making.state.given.renditions, making.ctx, material, travels.copy.digest);
  if (!text.ok) return null;
  const { units } = text.value;
  const stands = (one: CitedPassage) => checkPassage(one, writeExtractedText(units)).ok;
  if (stands(passage)) return passage;
  const place = canonicalJson(asJson(passage.extent));
  const unit = units.find(({ extent }) => canonicalJson(asJson(extent)) === place);
  const covered = unit === undefined ? null : { ...passage, quoted: unit.text };
  if (covered !== null && stands(covered)) return covered;
  if (at !== null) making.want({ want: "cited_again", finding: at.question as never, leg: at.leg });
  return null;
}
