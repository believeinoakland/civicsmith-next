// The facts a case states, as its signed text gives them.

import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CasePage } from "@civicsmith/slice-public-read";

export type Facts = CaseDocument;

/** Takes an edition's text as a page gives it, and returns the facts it states. */
// The last line of a signed text holds its facts alone (`writeCaseDocument` of `slice/case-document`). The package that
// reads a text and judges it is not brought here: the team's own program judged this one before it was published.
export function factsOf({ document }: CasePage["edition"]): Facts {
  const text = document.text.trimEnd();
  return JSON.parse(text.slice(text.lastIndexOf("\n") + 1)) as Facts;
}
