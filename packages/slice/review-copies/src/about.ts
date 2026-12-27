// What an inbox item of this package's kind is about, as it is kept with the item in this package's own terms: the
// project, the draft and the grant it came through, and whether it is a comment or an acknowledgment. The reader's own
// words are the item's, never here.
import type { InboxItem } from "@civicsmith/intake-inbox";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDraftId, DraftPart } from "@civicsmith/slice-case-drafts";
import type { GrantId } from "../contract.ts";
import { isObject, keyOf } from "./values.ts";

/** The name of the kind. */
export const READING_KIND = "review_reading";

export type About = {
  readonly project: Id<string>;
  readonly draft: CaseDraftId;
  readonly grant: GrantId;
} & (
  | { readonly is: "comment"; readonly on: DraftPart | null }
  | { readonly is: "acknowledgment"; readonly statement: string }
);

export const written = (about: About): string => keyOf(about);

/** How what is written of every item about one draft begins, and of no other: `written` puts the fields in the order of
 *  their names, and of these the draft comes first. */
export const beginningOf = (draft: CaseDraftId): string => `${keyOf({ draft }).slice(0, -1)},`;

/** Reads what this package wrote. */
export function readAbout(text: string): About {
  const about: unknown = JSON.parse(text);
  if (!isObject(about) || typeof about.project !== "string")
    throw new TypeError("review-copies: an item is about nothing");
  return about as unknown as About;
}
/** What an item is about, or `null` for one of another package's kind. */
export const aboutOf = (item: InboxItem): About | null =>
  item.kind === READING_KIND && item.about !== null ? readAbout(item.about) : null;
