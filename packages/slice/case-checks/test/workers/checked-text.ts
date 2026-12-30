// A member's word that the text of a place of a document matches its page. No reading of a text has a measured grade, so
// a passage counts for a finding, as every finding of a case needs one that does, only once a member has checked it.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { attestText, markCitable, readContent } from "@civicsmith/slice-content";
import type { Who, World } from "@civicsmith/world";

// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
export async function checkedText(
  w: World,
  document: string,
  place: JsonValue | null,
  who: Who = "ann",
): Promise<void> {
  const { address, standing } = await w.done(who, markCitable, { document, place, quote: null });
  if (standing.attested) return;
  const { text } = await w.done(who, readContent, { document, address });
  if (!("digest" in text)) throw new Error("the place has no text to check");
  await w.done(who, attestText, { document, address, shown: text.digest, compared: "I read it beside the page." });
}
