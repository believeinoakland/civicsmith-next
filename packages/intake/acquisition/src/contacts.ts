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
