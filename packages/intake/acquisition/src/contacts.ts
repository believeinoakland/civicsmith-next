// Telephone numbers and streets, which no name, fact or statement kept here holds: one judge for what is read and for what
// is proposed or stated.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { State } from "./state.ts";

/** Whether a telephone number or a street address is in a text; and the text without them. */
export type Contacts = { readonly phone: boolean; readonly street: boolean; readonly without: string };
/** Makes the judge of texts by the view as it is now, for one act or one run of a reader. Of what a reader finds both are
 *  left out of every thing, whoever's they are, since nothing tells: a key that holds one is `null`, never cut, and
 *  `leftOut` says which. Of what is proposed or stated only a thing of the kind `person` is judged, by its key, label and
 *  facts and never by its quote, and is refused, never cut. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function contactsIn(state: State): (text: string) => Contacts {
  const finder = contactFinder(state.given.view());
  return (text) => {
    const found = finder.in(text);
    if (found.length === 0) return { phone: false, street: false, without: text };
    const kept: string[] = [];
    let from = 0;
    for (const one of found) {
      kept.push(text.slice(from, one.from).trim());
      from = one.to;
    }
    kept.push(text.slice(from).trim());
    return {
      phone: found.some(({ is }) => is === "phone"),
      street: found.some(({ is }) => is === "street_address"),
      without: kept.filter((part) => part !== "").join(" "),
    };
  };
}

/** The most characters looked through for what was left out of one label. */
const LEFT_OUT_MOST = 400;
/** Whether words that a number or a street was left out of were read in a text: whether some stretch of it, judged as the
 *  words were, comes to them letter for letter. The words themselves stand nowhere in it. */
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export function isLeftOf(words: string, text: string, judge: (text: string) => Contacts): boolean {
  const begins = /^\S+/.exec(words)?.[0];
  if (begins === undefined) return false;
  for (let at = text.indexOf(begins); at >= 0; at = text.indexOf(begins, at + 1)) {
    let same = begins.length;
    while (same < words.length && text[at + same] === words[same]) same += 1;
    // Where nothing is left out at the character they part at, it is another text.
    const most = Math.min(text.length, at + words.length + LEFT_OUT_MOST);
    if (judge(text.slice(at, most)).without.startsWith(text.slice(at, at + same + 3))) continue;
    // Its reader may have ended the label anywhere, within a street's last words too.
    for (let end = at + words.length + 1; end <= most; end += 1)
      if (judge(text.slice(at, end)).without === words) return true;
  }
  return false;
}
