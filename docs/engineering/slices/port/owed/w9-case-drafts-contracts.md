# `w9-case-drafts-contracts`: the contracts of `slice/case-drafts` and `slice/review-copies`, on paper

The papers are [`slice-case-drafts.ts`](../../../../../packages/slice/case-drafts/contract.ts) and [`slice-review-copies.ts`](../../../../../packages/slice/review-copies/contract.ts), made from the contract of `slice/case-drafts` as `main` had it at `b3c9136ff`. They are the packages' contracts now: see [`w9-case-drafts.md`](w9-case-drafts.md). Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-case-drafts.ts` | 72,779 | 74,810 |
| `slice-review-copies.ts` | 72,341 | 74,015 |

One checker each. The first is 190 bytes under the line for two: if its binding comes out longer, it has two, parted at "the versions kept under a litigation hold". No further cut is needed.

`main` has the 165 items of the drawing's list, none more and none fewer. Each stands in exactly one paper, 93 in the first and 72 in the second: `NothingThere` and `ChangedFirst` go to `slice/case-drafts`, against the drawing, since what stands at a part, a proposal or a kept version is its own to say, and it refuses by them. So the two names leave the contract of `slice/review-copies`, which passes them on today; no package takes either from there. `draftsResting` is divided: the evidence's half is `copiesResting`. 117 items read as they did but for how a constant is declared; 48 are changed as said under "Met", most by a handle's name, a package named beside an item, or what a refusal tells. Neither passes an item of the other on. `EditRefused`, private until now, is exported, since both refuse by it. The papers were type-checked together with those of waves 4 to 8, and with the contracts of `slice/case-preparation`, `case-signing`, `action`, `projects` and `filings` and the source of `ui/published`. What stands under "Met" holds on `main` once the code has landed.

## Met

On paper, for the unit that writes the code to make true. The notices are closed by that pull request, not by this one.

- `slice/case-drafts`, the slot of a draft's copy: `CopyKeeper`, filled by `startReviewCopies`. The drawing's five questions are its members: `takeAway`; `evidence`, which draws again or only says whether it stands, as `setDraftCase` to the same case must; `links` and `endLinks`; `comments`; `sees`. `links` also answers the name on the link by which the last change came: a draft's list says who changed it last, and the name has one holder, where it can be expunged. Its comment says what a throw does, and that before the slot is filled whatever would ask it throws, so that no evidence is left beside other words and no link stays live unseen.
- What `slice/case-drafts` offers down: `draftReached` (for a member) and `draftHeld` (for a link, and within a transaction); `draftNaming` and `draftsStating`, which the drawing didn't name and the reader's door and `statementFacts` need; `copyJoined`; `takeOutWords`; `textKept`.
- The two tables: "the states of a draft" in the head of the first paper, "the states of a link" in that of the second. "What a reader outside is shown" is one rule in the head of the second, for the door and for the file.
- `np65r1p8t` (`t5w5rx`): `DraftComposer.compose` and `stands` name court orders, and everything that may have moved since the drawing. The draft's own words are judged too, at each opening: a text an order withholds is covered (`barsOver` of `slice/public-docket`), and so is a sentence that cites what may not be shown now, a finding that rests on it included, or of which that can't be told, as while there is no composer (`DraftComposer.mayShow`, new). Members are told which text of an entry it is. `WordsCovered` tells them, and nobody can acknowledge from outside a statement they weren't shown whole (`StatementCovered`). *Tradeoff:* one document that may be shown no longer hides all of the evidence until an editor draws it again, as on `main`; who shared the copy has a To-do for it.
- `ny036h6wr` (`vkn739`, item 596): what changed in the entry is of lists that no draft holds. But its rule that none is published wasn't kept by a copy that leaves the team: a sentence may hold a number or an address. It is covered there by its form, and in what the evidence quotes as in a case's copies. The entry doesn't reach an office's, which a case may state, and a copy is as complete as a case can be (`872ndz`): a member writes those down in a new part of the draft, `offices`, and they are shown. *Tradeoff:* writing it dates the copy and draws the evidence again, as any part does.
- `n85qy7cwj` (`7jqj2r`): asks nothing of an expunging from a draft. That a document alone may go from an edition is met in `stands` and in `readDraft`.
- `nhaf189te` (`zvg7vw`): asks nothing. A draft is held by a hold on its project or its case; what prompted a hold, and notices, are no drafts. `DraftHolds` is said to come from `slice/litigation-holds`.
- `ndgrh5hw6` (`j69h1r`, item 556): each piece says by its own readings which tables travel; none is a source's, and none is sorted into the class of a complete copy alone. What a reader sent leaves the inbox's tables only locked, and `comment`, `reading` and `said` open: an owner named that reader, and by `tdqc2j` a member's act made it the project's, which all who joined it read.
- `slice/publication`, one document deleted from an edition that stays (item 606): `readDraft` answers `before`, what was taken since from the edition a draft would follow (`RemovedFrom`).
- Case-preparation's C2: `MissingCheck` has `not_publishable`, with its reason. C3 and C12 ask nothing here: a copy is judged for the member who draws it, and `draftsResting` is only their pattern. The composer's slot goes to `slice/review-copies`.
- Every refusal that names something tells it as a fact (rule: what a refusal tells, in both heads).
- `expungeFromDraft` asks for the password; `draftsExpungedUnderHold` says what the hold was asked of (`over`), which is the project: `kernel/store` asks of one bundle, and a hold on any case of the project answers for it.
- `intake/inbox`: who sees a reader's item is answered for a member who is away as in a session of theirs (`w5-sources-contracts.md`).
- Two flaws of this family on `main`, seen in the code and not run, raised as notices with this page and mended in the words; the code's pull request closes them:
  - `n4wt9zenx`: in a team's copy put back, `grants` showed each link as live though its secret can't be known there, and `setDraftCase` then wanted an owner. `reviewCopiesRebuild` ends them (`copy_put_back`).
  - `nk27zmq85`: a member who records an acknowledgment of an earlier statement works on the draft, as `draftsWorkedAfter` says, and the code didn't note it: `copyJoined` with `nothing`.

## Owed by others

- **Handles.** `CaseDrafts` keeps its name in `slice/case-drafts`; `ReviewCopies`, `slice/review-copies`' name for it today, becomes that piece's own. By package, source and tests apart:

| Package | Uses today | What changes |
|---|---|---|
| `app/plane`, source | starts the old package; eight items of it, and `CASE_DRAFTS_ITEMS` of `slice/review-copies` | with the landing: below |
| `edge/words`, source and tests | the codes, the refusals inside and outside | with the landing: below |
| `ui/published`, source; its test takes the ops' names | `openReviewCopy`, `sendReading`, `CopyForReader` from `slice/review-copies` | with the landing: `review.ts` says what is `covered`, and that a statement covered `by_order` or `not_shown` can't be acknowledged |
| `slice/case-preparation`, contract and its test of types | 7 types, `CaseDrafts` among them; 5 types of `slice/review-copies` | nothing at the landing. Its pieces, in wave 13: `case-checks` takes `copies: ReviewCopies`, for `registerDraftComposer`, `draftFor`, `statementFacts`; `case-evidence` takes it for `draftFor`; `case-preparation` keeps `caseDrafts`, for `nameDraft` and `draftWasPublished` |
| `slice/filings`, contract | `Leaves`, `CreditNotYours` from `slice/review-copies` | nothing |
| `slice/action`, contract | `CaseDrafts`, `CaseDraftId` | nothing at the landing. In wave 14 `slice/litigation-holds` takes `CaseDrafts`, for `registerDraftHolds` and `draftHoldReleased` |
| `slice/case-signing`, `slice/projects`, contracts | `CaseDrafts` and types | nothing |

  No import names the wrong package: wave 1 moved them. No world of another package's tests starts either piece.
- `app/plane`, with the landing: `startCaseDrafts` without `items`, `withholding`, `inbox`, `sources`, `publicRead`, `counselMatter`, `cover` and `demandKinds`; after it `startReviewCopies`, with those, `drafts`, `docket` (the handle of `slice/public-docket`), `inquiries`, `publication`, `CASE_DRAFTS_ITEMS` bound for `REVIEW_COPIES_PACKAGE`, and the readers both take. In `src/own.ts` the package and its readings, `reviewCopiesRebuild` among the rebuilds, and both packages in `RESTING`; `copiesResting` beside `draftsResting`. To packages beneath it gives what it gave: `draftsWorkedAfter`, with the same handle. Its tests' rule that `slice/review-copies` has nothing to start goes.
- `edge/words`, with the landing: the ops and codes of each piece under its own package; new: `statement_covered`, `copy_put_back`, `contact`, `by_order`, `not_shown`, `not_publishable` with the reasons of `EditionRefusal`, what `readDraft` says in `before`, the file's format `civicsmith-review-copy/2`, the part `offices`, and the facts `part`, `place`, `cite`, `links`, `why` and `undrawn`.
- `kernel/members`, `coverReader`; `ui/shell`, `ReviewLink`: their comments name `slice/case-drafts` for what is `slice/review-copies`'. When next opened.
- `slice/case-preparation` (then `slice/case-checks`): `mayShow` in the composer; `stands` and `compose` as they now read; in the head and at the start, that `slice/review-copies` has the slot.
- `slice/publication` and `slice/public-docket`: `removedFrom` and `barsOver` as their papers have them, on `main` before this family's code.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 9: this family has no job for users, before or after. "How a split goes", point 4: "The family of `case-drafts` lands as one pull request, though its code is moved: what goes up to `review-copies` can't be passed on from beneath."
  - `splits/README.md`, the row of case-drafts: `case-drafts` 73 (75 bound), `review-copies` 72 (74 bound), measured on the contracts.
  - `splits/case-drafts.md`, at its head: "The contracts are in `contracts/`. `NothingThere` and `ChangedFirst` are `slice/case-drafts`'; `case-drafts` and `review-copies` land together: see [`w9-case-drafts-contracts.md`](../port/owed/w9-case-drafts-contracts.md)."

## Owes

For whoever writes the code, by piece. It is moved as it is, but for what stands here.

- `slice/case-drafts`:
  - The part `offices` is written, kept, expunged and exported as every other; no machine drafts it, `startDraft` doesn't begin it, and the composer passes it over.
  - Keeps `drafts` without its grants, `parts`, `judge`, `sight`, `keeping`, `carrying`, `flags`, `proposals`, `held-proposals`, `model-uses`; of `drafting` all but `drawCopy`; of `reads` the list and the draft; of `facts` the naming, the closing and `draftsSaying`; of `expunge` the arms for a proposal, a part and a kept version with the flags (`takeOutWords`); of `resting` the words' half. Tables: `draft` without `epoch`, `part`, `part_words`, `kept_version`, `kept_words`, `worked`, `naming`, and the four of proposals.
  - `endLinks`, `links` and `takeAway` are given `DraftAt` as the act found the draft, before its row changes: a link's end is judged by that. `evidence` is given it as the act left it, so that what `setDraftCase` draws is of the edition the draft is now for.
  - `judge.commentsOf` asks `comments`, `Eyes` asks `sees`, `setCaseRun` to the same case asks `evidence` with `ask`. A throw from `evidence` is caught, for the words are kept by then.
  - A new consumer, `kept-versions`, takes `hasFree` and `freeKept` out of `review-copies`.
  - `DraftHeld.change` is the row's `changed`; `copyJoined` compares it as `noteDrawn` does today.
- `slice/review-copies`:
  - Takes `drawing`, `copy`, `grants`, `door`, `about`, `saying`, `items`, the consumer, `StatementReadings`' half of `reads`, `statementFacts` and `draftFor`, the rest of `expunge`, and `copiesResting`. Tables: `said`, `review_grant`, `secret`, `comment`, `reading`, `expunging`, `drawn`, `drawn_words`, `drawn_finding`; and the count of what was taken away (`epoch`), which stands in `drawn`, whose row is made with the first `takeAway`, at `startDraft`: a drawing is kept if the count is still the one it began at.
  - The reader's door reads three things in turn, whatever is wrong with the link: the grant with its digest, `draftNaming` (`null` where no grant was found), `isPublished`. On `main` the first two are one statement; the case that compares the statements of dead links holds it.
  - `barsOver` tells an order's words by the first field alone: ask of all texts at once, and only where that refuses of each by itself. `contactFinder` gives the stretches to cover. Both once an opening.
  - `expungeFromDraft` sorts its places, asks the hold once, and in one transaction clears its own, calls `takeOutWords` once with the rest, takes the evidence away, writes its feed, and calls `copyJoined` where no part went. A place that `takeOutWords` refuses is told by its number among those the member gave.
  - The kinds and targets of its ops keep their names (`case_draft`, `review_grant`, `inbox_item`).
- *Tests:* `writing`, `proposals`, `keeping` and the drafts' half of `moving` and `removing` stay, with a small keeper of copies beside them in place of the composer; `copies`, `readers` and the rest go to `slice/review-copies`, whose world starts `slice/case-drafts` for real and keeps the composer. That evidence is gone in the commit that changes the words is held by both: in the first, that `takeAway` is asked in the act's transaction and a throw undoes it; in the second, what readers see between two commits.
- *A starter for the tests' worlds isn't worth it now:* only the two packages' own worlds start these, and a starter rests on both, so neither could use it. The pieces of `slice/case-preparation` will start both, in wave 13: then one is, as a package beside `tools/world-published`, since `tools/world` rests on `slice/inquiry`, on which these rest.
- Rows aren't handed over between the packages: free while nothing is installed (`splits/case-drafts.md`).

**In what order, and in how many pull requests:** one, `main` whole after it: `slice/case-drafts`, `slice/review-copies`, `app/plane`, `edge/words`, `ui/published`, five. It can't be parted: the 72 items go up, so the old package can't pass them on, and a draft whose copy is not there yet would take acts away from members. No job for users comes before it or after it. Beneath it first: the publication family of wave 5, `intake/inbox`, `intake/withholding`, and the worlds' jobs of waves 5 to 8, which open the same `test/workers/world.ts`.

- **Answered by Bob:**
  - `qemvg2wn7`, on `vkn739`: what a reader outside sees of a telephone number or a street address in a draft's sentence. Written so: covered, unless a member wrote it down among the draft's `offices`. His words of 25 December support it (item 756).
  - `q8x8b8y9a`, on `fef1ad`: what a reader sees of the sentences that rest on what may be shown no more. Written so: they are covered whole, and members are told which. "As recommended." (item 761 (b)).

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `tcxw1w`, title: "`slice/case-drafts`: a case as its project writes it". Why: "A draft is a project's own, and drafts and preparation together pass the size a package is held to. The copy that readers are given is `slice/review-copies`', since the two together pass it too." Body: "The draft of a case: its words, part by part, with who wrote each; its findings, which edition it would be, and which draft an owner named for one; the versions kept while a litigation hold covers it; and what the assistant proposes for it. It alone writes a draft's words, and knows no reader, link, comment or evidence of the copy."
- `4pg0fn`, body: "The copy of a draft that its readers are given: the evidence drawn into it and what is missing, who outside the team may read it, what such a reader is shown, their comments and acknowledgments, and removing what a draft may not hold. The draft and its words are `slice/case-drafts`', and this package writes none of them." Its last sentence, on passing items on and implementing the same entries, goes.
- The keys that the two implement alike today, divided by script, by which paper cites them or an entry under each:
  - `slice/case-drafts`: `d9hd76`, `j08amc`, `5mwm51`, `6am29r`, `pkszen`, `smf146`, `7zn1nq`, `m115rj`.
  - `slice/review-copies`: `d9hd76`, `j08amc`, `5mwm51`, `smf146`, `7zn1nq`. `6am29r`, `pkszen` and `m115rj` go from it: it cites no entry of theirs.
- `t5w5rx`, `vkn739`, `zvg7vw`, `6v3f9w`, `7jqj2r`, `2tmbhk`, `5qbxm3`, `k69p2v` and `j69h1r` hold as they are.

## Must act

- `slice/case-drafts` * -> none: no contract on `main` changes; the papers are documents.
- `slice/review-copies` * -> none: the same.
