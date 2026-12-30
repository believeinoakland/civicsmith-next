// The contract of `ui/case`: the screens by which a project prepares a case. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
//
// Another package leads to a screen here by its address as it stands below, or by naming a thing of a kind it opens.
// What a stranger reads of a published case is `ui/published`'s.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { theCase as theCaseImpl } from "./src/case.ts";
import { ceremony as ceremonyImpl } from "./src/ceremony.ts";
import { docket as docketImpl } from "./src/docket.ts";
import { importedCase as importedCaseImpl } from "./src/imported.ts";
import { reviewCopy as reviewCopyImpl } from "./src/review.ts";

// ---- preparing a case ----

/** A project's drafts and cases, at `/app/case/<project>`, where a draft is begun; and one draft as it is written, at
 *  `/app/case/<project>/<draft>`: what it covers, its findings and what each is to the case, the rules it sets beside an
 *  act, what it leaves out and who read that, the bias it is made under, what it cites, whom it names and why, its account, what it discloses of what is
 *  in tension, what was searched as that is computed, and what it still needs. Each finding stands with its own strength
 *  beside the project's bar, and the case has none. Of rules its owners choose which the case speaks of, or none, and no
 *  outcome; a member who is no owner is shown those chosen, with what the case says of each. What was left out, the acknowledgment of bias and the words on what
 *  is disclosed are a member's from the first word, and no draft of a machine's is offered for them. It opens the kind
 *  `case_draft`, whose id is the draft's (`readDraft` of `slice/case-drafts`): opened by that id alone, it finds the
 *  draft among the member's own projects. It opens the kind `credit_ask` too, by the id of what a member is asked
 *  (`creditAsked` of `slice/case-evidence`), who may take no part in the project: there it shows that alone, and lets
 *  them choose how the case names them. */
// canon:1xppq4 — Case
export const theCase: AnyScreen = defineScreen(theCaseImpl);

/** A draft as somebody outside the team is shown it, at `/app/review-copy/<project>/<draft>`; without a draft, the
 *  project's drafts to choose from. It says first that it is neither signed nor a publication; then what the case leaves
 *  out, and who read that; then what a publication would still refuse, and what of it a reader outside isn't shown. An
 *  owner shares it with one named person by a link shown once, and ends that; any member who takes part may save it as a
 *  stamped file, once told that this can't be called back. What came back stands here: comments, which of them the case
 *  is to carry, and what readers sent that waits for a member to take it in. */
// canon:mxpb5m — Review copy
export const reviewCopy: AnyScreen = defineScreen(reviewCopyImpl);

/** Publishing one edition, at `/app/publish/<project>/<draft>`; without a draft, the project's open drafts to choose from.
 *  It tells first what would refuse the case, writing nothing: a hunch not cleared before all else. Then an owner
 *  decides on what an AI suggested against the case's claims, as far as they may see it, by connecting it, setting it
 *  aside or saying whether another answer speaks against the claim; nobody else is told of that. Then they look
 *  over what becomes permanent, each finding beside the bar, what the case states of rules, each with what they are warned
 *  of and a way to take it out, what is left out, whom it names, each photo with what is
 *  covered in it, what is disclosed, each document with what confirms it, what is told of a source, the declared bias,
 *  and the page as a stranger will read it. They say that they have no undeclared tie, by which the case is prepared and
 *  held for as long as the project likes; and sign it with a key of their own, every text shown whole before anything is
 *  asked of them. That publishes it for good. Where the project has other owners, it is signed only once each agrees: an
 *  owner reads here the case that another prepared, as that text states it, with all that whoever signs it is shown, and
 *  then agrees, or says what they object to, and takes either back until it is public; or prepares the case themself in its
 *  place. One who may not see all that it rests on is told that alone, and can object. Every owner sees where each stands and,
 *  if they may see all of the case, what each objects to; any other member sees where each stands. Then it tells where the signing stands: under way, with going on and until
 *  when; stopped, with why as far as the reader is told; or public. A member who is no owner asks one to sign. It opens
 *  the kind `prepared_case`, by its id alone among the member's own projects. */
// canon:cg6zej — Publication ceremony
export const ceremony: AnyScreen = defineScreen(ceremonyImpl);

/** A published case's docket as the team keeps it, at `/app/docket/<case>`: its public entries, each leading to its public
 *  page; what was filed on it and how each stands; what somebody outside sent and waits to be filed; what was marked as
 *  pressure; and filing something, for which whoever files a response for somebody reads first what its sender has to
 *  know. An owner of its project is told what the docket still owes, and publishes: an entry is prepared, shown whole
 *  with what is to be looked at first, and signed with a key of their own. By such an entry they withdraw one edition or
 *  all, give or end the right to have responses listed, take an earlier entry back, and delete one document that is
 *  unlawful to hold, once told what that does and doesn't reach. A published edition never changes: the next one is begun
 *  on Case. At `/app/docket/<filing>` it shows one thing filed, with all that was done on it and what is done with it. It
 *  opens the kinds `case` and `filing`. */
// canon:bpbtr1 — Docket
export const docket: AnyScreen = defineScreen(docketImpl);

// ---- other teams' cases ----

/** The cases of other teams that this team holds, at `/app/imported-case`, where one is brought in, by its publisher's
 *  address or from files, and what is being brought in stands with how far it has come; and one of them, read-only, at
 *  `/app/imported-case/<imported>`, its newest edition, or at `/app/imported-case/<imported>/<edition>`. The band and each
 *  finding say whose it is and at which edition. Each finding says how it recreated, by a mark and a word of its own,
 *  with what differs, what is missing and what the check doesn't show; its strength as published stands beside this
 *  team's own bar, or a project's. The team accepts what recreated, by finding or all of it, once each gap is spoken to,
 *  and is told what was left out; keeps or withdraws that; and flags an issue. What the publisher did since is told as
 *  verified or as only listed, and a docket never read as that. The case is read under another lens; its work is done
 *  again in a project, which goes on there; and a question that is to rest on a finding is led to. It opens the kinds
 *  `imported_case`, `imported_edition`, by its id alone among those held, and `bringing`, lit in its list. */
// canon:czthvc — Another team's case
export const importedCase: AnyScreen = defineScreen(importedCaseImpl);
