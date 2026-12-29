// The contract of `ui/document`: the screens of one document, and of two that contradict each other. Each is given to the
// shell as it is (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member
// has left it.
//
// Another package leads to a screen here by `thing` of `ui/shell`, with a kind the screen says it opens, or by its
// address as it stands below; an id in one stands as it is.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { contradiction as contradictionImpl } from "./src/contradiction.ts";
import { document as documentImpl } from "./src/document.ts";

/** One document as the record holds it, at `/app/document/<document>`, or `/app/document/<document>/<project or question>`
 *  for one opened from there: its copy, how it stands and why it has its grade; its words, page by page or beside another
 *  copy of its address; what of it was not read; what rests on it and what conflicts with it; the links it carries, none
 *  of them live until the member has read what leaving the record means; and what a member may do with it. To whoever holds
 *  a limited one, and to nobody else, it shows what an AI's own look through it came to, and lets them keep AI from
 *  looking. Opens the kind `document`. */
// canon:a91wgz — Document
export const document: AnyScreen = defineScreen(documentImpl);

/** Two things the record holds that contradict each other, or may, at `/app/contradiction/<contradiction>`: both sides in
 *  their own words, why they were set beside each other, and what a member may do about it, which is never to be told which
 *  is wrong, nor asked whether an office broke a rule. Of one concluded as an obligation against an act it leads to Matter
 *  (`ui/matter`), where the act is set beside the rule. Opened from a project (`/app/contradiction/<contradiction>/<project>`),
 *  it shows that project's part in one whose other side the member may not see, and nothing of that side. Opens the kind `contradiction`, whose id is the
 *  candidate's (`readCandidate` of `slice/contradiction`). */
// canon:8x26f7 — Two documents in tension
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export const contradiction: AnyScreen = defineScreen(contradictionImpl);
