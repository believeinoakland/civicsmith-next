// Telephone numbers and streets, which no name, fact or statement kept here holds: one judge for what is read and for what
// is proposed or stated.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { State } from "./state.ts";

/** What of a text is a telephone number or, where streets were asked for, a street address; and the text without those. */
export type Contacts = { readonly phone: boolean; readonly street: boolean; readonly without: string };
/** Makes the judge of texts by the view as it is now, for one act or one run of a reader. Of what a reader finds a
 *  telephone number is left out of every thing, and a street of a person or a line that may name one: a key that holds
 *  one is `null`, never cut, and `leftOut` says which. Of what is proposed or stated only a thing of the kind `person`
 *  is judged, by its key, label and facts and never by its quote, and is refused, never cut. */
export function contactsIn(state: State): (text: string, streets: boolean) => Contacts {
  const finder = contactFinder(state.given.view());
  return (text, streets) => {
    const found = finder.in(text).filter(({ is }) => streets || is === "phone");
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
