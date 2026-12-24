// The contract of `ui/published`: the screens read by people outside the team, with no account: the published cases,
// one of them at an edition, its docket, and a review copy opened by its reader's link. Each is given to the shell as
// it is (`InterfaceParts.screens` of `ui/shell`). The addresses of a case, its editions and its docket are those that
// `publicPath` of `slice/public-read` fixes for good; that of a review copy is `ui/shell`'s (`HANDED`), and carries the
// link's secret after its `#` alone.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { publishedCase as publishedCaseImpl, publishedEdition as publishedEditionImpl } from "./src/case.ts";
import { publishedCases as publishedCasesImpl } from "./src/cases.ts";
import { publicDocket as publicDocketImpl } from "./src/docket.ts";
import { reviewCopy as reviewCopyImpl } from "./src/review.ts";

/** Every case the team has published, at `/public/cases`, the most recently published first: where the path of each of the
 *  others begins. */
export const publishedCases: AnyScreen = defineScreen(publishedCasesImpl);

/** A published case as it stands now, at `/public/cases/<case>`: its newest edition, and that it is the newest. Its
 *  findings, each with its role, the project's bar and its grades side by side; what the case leaves out, discloses and
 *  declares; its evidence, layer by layer; its other editions, named and never followed; its docket; the check of its
 *  signature, and of a file somebody holds, in the reader's own browser; the findings that reach a strength the reader
 *  names; and the case to print, whole. What a court order withholds is said where it would have stood. */
// canon:bas156 — Published case
export const publishedCase: AnyScreen = defineScreen(publishedCaseImpl);

/** The same case at the edition its address names, `/public/cases/<case>/editions/<edition>`, whatever came after it. */
// canon:bas156 — Published case
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const publishedEdition: AnyScreen = defineScreen(publishedEditionImpl);

/** A published case's docket, at `/public/cases/<case>/docket`, or one entry of it with its number after that: what each
 *  entry says, which shelf it stands on, and what has become of it. Whoever wants to answer a case sends their
 *  response here, once they have read how a docket works. */
// canon:18e6aq — A case's docket, from outside
export const publicDocket: AnyScreen = defineScreen(publicDocketImpl);

/** A review copy, at `/review` with the reader's link's secret after the `#`: that it is a draft and not public, until
 *  when the link works, what the case leaves out, what is missing, the draft and its evidence; and the two things a
 *  reader may send, a comment and that they have read what is left out. */
// canon:krxpqp — A review copy, from outside
export const reviewCopy: AnyScreen = defineScreen(reviewCopyImpl);
