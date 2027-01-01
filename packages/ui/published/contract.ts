// The contract of `ui/published`: the screens read by people outside the team, with no account: the published cases,
// one of them at an edition, its docket, and a review copy opened by its reader's link. Each is given to the shell as
// it is (`InterfaceParts.screens` of `ui/shell`). The addresses of a case, its editions and its docket are those that
// `publicPath` of `slice/public-read` fixes for good; that of a review copy is `ui/shell`'s (`HANDED`), and carries the
// link's secret after its `#` alone.

import type { Material } from "@civicsmith/slice-case-facts";
import type { DocketEntry, EditionRef, EntryRef } from "@civicsmith/slice-public-docket";
import type { AnyScreen, Phrase, View } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import {
  caseAddress as caseAddressImpl,
  docketAddress as docketAddressImpl,
  editionAddress as editionAddressImpl,
  entryAddress as entryAddressImpl,
} from "./src/addresses.ts";
import { publishedCase as publishedCaseImpl, publishedEdition as publishedEditionImpl } from "./src/case.ts";
import { materialTitle as materialTitleImpl } from "./src/cites.ts";
import { entryToCome as entryToComeImpl, publicDocket as publicDocketImpl } from "./src/docket.ts";
import { dayWithin as dayWithinImpl } from "./src/parts.ts";
import { reviewCopy as reviewCopyImpl } from "./src/review.ts";

/** A published case as it stands now, at `/public/cases/<case>`: its newest edition, and that it is the newest. Its
 *  findings, each with its role, the project's bar and its grades side by side; the acts set beside rules, and of each
 *  rule what Civicsmith states, its questions and what answers each, or that it states nothing; whether a list of
 *  questions was corrected since, which the page tells and the case doesn't; what the case leaves out, discloses and
 *  declares; its evidence, layer by layer; its other editions, named and never followed; its docket; the check of its
 *  signature, and of a file somebody holds, in the reader's own browser; the findings that reach a strength the reader
 *  names; and the case to print, whole. Where a document was destroyed for cause, that and why stand in its place. With
 *  no case named, at `/public/cases`, it is the list of every published case, the most recently published first. */
// canon:bas156 — Published case
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:5c6yd3 — Published cases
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

// ---- what a member's screens take from here ----

/** Take a published case by its id, or one of its editions or of its docket's entries, and return the address of its
 *  public page, of its docket's for the third. They are made of the very parts at which the screens above stand, so a
 *  link made here leads to one of them. Whether there is such a case, edition or entry they don't say. */
// canon:bas156 — Published case
// canon:18e6aq — A case's docket, from outside
export const caseAddress: (of: string) => string = caseAddressImpl;
export const editionAddress: (at: EditionRef | { readonly case: string; readonly edition: number }) => string =
  editionAddressImpl;
export const docketAddress: (of: string) => string = docketAddressImpl;
export const entryAddress: (at: EntryRef | { readonly case: string; readonly entry: number }) => string =
  entryAddressImpl;

/** Takes an entry that an owner is asked to sign, and shows it in the words in which the docket's page will show it once
 *  it is public, but for a way to the file it carries, which isn't public yet. */
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
// canon:18e6aq — A case's docket, from outside
export const entryToCome: (entry: DocketEntry) => View = entryToComeImpl;

/** Takes a day or a month as a case holds it ("2026-10-04", "2026-10"), and returns it written out as it stands within a
 *  sentence of these screens; what is neither comes back as it is. */
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
export const dayWithin: (value: string) => string | Exclude<Phrase, string> = dayWithinImpl;

/** Takes a document as a case states it, and returns what these screens call it: its title; where it has none, the
 *  address the case gives of it, with the day the team took it in where the case tells that; else that it has no title.
 *  Nothing in it is more than the case's own text states. */
// canon:bas156 — Published case
export const materialTitle: (held: Pick<Material, "title" | "origin" | "custody">) => string | Exclude<Phrase, string> =
  materialTitleImpl;
