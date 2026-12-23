# `slice/case-drafts`: report on the code

23 December 2026, branch `claude/s-case-drafts`. Written to the contract as merged, over the real packages below it; a composer stands in for `slice/case-preparation`, which has no code. How it is built is in the package's `CLAUDE.md`; why the contract is as it is, in `contracts/case-drafts.md`.

**Done.** Every item of the contract is bound: 25 ops, the kind of work, the kind of inbox item, both kinds of To-do, the consumer `review-copies`, the slot, and what preparation and signing take. Until the composer exists, a copy holds words alone. No table is made from others, so there is no `OwnerRebuild`.

## Contract changes

`slice/case-preparation`, `slice/case-signing` and `slice/projects` import this contract, for `CaseDrafts`, the slot's types and a draft's id and refusals. None names an item changed here but `MissingCheck`, by its comment; all three type-check.

| Item | Change | Why |
|---|---|---|
| `CaseDraftsStart`, `CoverReader` | `cover` new | a file's author may be credited by cover, and nothing gave it: a member's own facts leave it out |
| `exportReviewCopy`, `CoverAbsent` | refuses `cover_absent` | the roster may hold none |
| `startCaseDrafts` | the detail is `packageCode`, not `code` | one named `code` overwrites the refusal's own |
| `draftsResting` | new | `72kdx3`: a document can't be limited until each package says what rests on it |
| `READING_BOUNDS`, `ReadingsFull` | comments: 20 through one link, 100 on one draft | `intake/sources` counts by what an owner names now (V20) |
| `TextMalformed` | comment: a person's name, a reader's too, with a telephone number or street address is refused | items 399, 400; `contactFinder`, so `found/jurisdictions` is a dependency |
| `CopyNotDrawn`, `MissingCheck`, `Drafting`, `takeUpDrafting`, `LinkUnknown`, `StatementFacts` | comments | as built: undrawn stakes; framing judged here; flags follow the account; edited words; a counsel matter's links; a named draft with other words |

## Tests

**61 here:** 58 cases in workerd, 2 on what is declared, 1 on the shapes a model is told. *Old tests:* the 243 of `review`, `case-inputs` and `case-account`, triaged by title; I read part of `review`'s code and no test whole, and copied none, since they call the old wire. *Dropped:* approvals (item 36), declared-op fields, fixtures, words, batches, whole-second stamps, tables' text, splices into an unsigned document. *Proved anew here:* what `contracts/case-drafts-port.md` lists to carry over, and the tests it says the build owes, but for profiles that differ on a kind of demand, which the root's reader tells.

*Not tested:* `not_a_session`, which no op can meet since the door refuses first; a copy put back; a feed of more than 20,000 changes; the real composer.

## Notices taken (to close with the pull request)

`n1y52a9k3` `n3fqbtdsg` `n7zr8asth` `nbs78x0y6` `nf0fvv0cj` `nts2b2g6p` `nyjmsrjh0` (`slice/case-document`: the types here are taken from its own, and determinations and outcomes were in the contract already; the cover needed a reader, above), `n8ev9qc7d` (`72p2gr`) and `nfnwcybfc` (`n8zqgv`): nothing more to change.

## Decided here, each with its tradeoff

1. **The last instant of a link's last day is fixed as it is made,** so no later change of the team's zone revives one. *Against:* the day shown could then differ by hours.
2. **The digest of a secret goes as its link ends,** so a dead one is one that never was. *Against:* no act can bring one back.
3. **A link to a project that has become a counsel matter opens nothing** (`k8qf1p`). *Against:* its roster still shows it as live.
4. **A draft an owner named for an edition stands as published once that edition is,** though `draftWasPublished` never ran. *Against:* where the owner prepared the case again from no draft, the named one is closed all the same.
5. **The three feeds are read to their ends as each drawing begins,** and each copy keeps its own positions, so a change is told by its place and never by its time. *Against:* the first drawing in an old copy reads up to 20,000 changes of each; one with more could name a finding changed before the drawing.
6. **When a question's version is expunged, `stands` is asked too,** since the evidence may quote it.
7. **A composer that throws while saying whether evidence stands hides it, and the consumer keeps it;** only `false` clears.
8. **A composition that throws leaves the act done and answers `drawn: false`,** since the words are kept by then. *Against:* the defect is seen only as a copy not drawn.
9. **Framing is listed as missing by this package too,** under the checks' own code, once.
10. **A flag follows its sentence** where the account moves around it, so a flag read is of the account as it stands. *Against:* `openDraftings` gives a flag's places otherwise than as sent.
11. **A proposal taken up edited is stated as a proposal may be;** only the member's own words may be commentary or a reason. *Read:* the contract has both `stated_as_refused` and `framing_undeclared` for this act.
12. **A second acknowledgment by one reader of one statement is recorded and listed once.**
13. **A stake that a case dates by the day is stamped from the first moment of that day,** since a stamp takes an instant.
14. **Every statement names its project, and a litigation hold is asked of the project's id as a bundle** (`slice/action` answers for it, `OWED.md`).

**For the coordinator to tell Bob as done** (K1881, and refusals the canon does not state): the bounds on readers, now for each link and each draft; and that a person's name with a telephone number or a street address in it is refused.

## Questions

None is Bob's and none was raised. None on the canon.

## Left for others

- **`slice/case-preparation`, in its code:** `rests` holds what `stands` needs to judge without a call, the text of expunged questions included; `sees` answers `false` for what names nothing; cites are given for every sentence in order; `facts.chain` gives each finding's question, by which a change is told; `bar` and `stakes` are drawn or no file can be saved.
- **The composition root:** `cover` from the roster; `draftsResting` to `registerRestingReader`, with this package in `CaptureStart.resting`; `CASE_DRAFTS_ITEMS`, `DRAFTING_WORK`, `CASE_DRAFTS_READINGS`; the secret of a link in the address's fragment.
- **Screens:** the full dialog before a file is saved, then `told`; a hidden cite's `CiteKept` carried with its sentence.
- **`slice/network`:** a way to count weeks in which a project only drafted (`mdtadz`).
- `OWED.md` is brought up to date.

## Fixes

From the blind verification (`s-case-drafts-verify.md`), each checked against the code, the contract and the canon. Ten fixed, none rejected. Where this differs from what stands above (decisions 2 and 7), this holds.

| Finding | | Why, and what was done |
|---|---|---|
| V1 | fixed | The same thing twice is judged of what the caller sent, and sight before it for disclosures, so a guess beside a hidden thing is `cite_unknown`, right or wrong. Two cites kept from two places are both held, since refusing them would say that they name the same. |
| V2 | fixed | Words sent as `own_words` keep the machine's mark where any sentence is one it proposed, word for word. A proposal of the words the part already has takes no mark from it either. |
| V3 | fixed | What an act needs is named once and asked by the act and by its standing check both: that a draft is set aside, that an owner ends live links, that there is a statement and another wrote it, and room for one more link. `setDraftCase` now asks for the owner before anything of its arguments. |
| V4 | fixed | A copy whose evidence could not be judged keeps when to ask again (`drawn.again`), an hour later and until it is told. Its positions still move, so nothing runs at every firing meanwhile. |
| V5 | fixed | The draft an edition came from is found by its naming, which no act changes once the edition is published. |
| V6 | fixed | Whom a case is addressed to is held to the check of a person's name. |
| V7 | fixed | Expunging the account expunges the flags on it, open and decided, with their reasons. A proposal the part was taken up from stays a place of its own, and the contract says so. |
| V8 | fixed | A dead link runs the same statements as one that never was, by a test that compares them: a lapsed grant is not found, and one edition is asked of for every link, by one statement. |
| V9 | fixed | The member who takes a proposal up is the part's writer, though it held the same words; the contract says so. The draft's author still moves with words alone. |
| V10 | fixed | Eight cases added and one extended, which between them show V1 to V9; the one on needs holds all ten acts on a draft to what they answer. |

**Contract changes.** `slice/action`, `case-preparation`, `case-signing`, `filings` and `projects` import this contract, and none imports an item changed here by name.

| Item | Change | Why |
|---|---|---|
| `slice/publication`: `isPublished` | new: whether an edition is published, in one statement whatever the answer | V8: every other read does more for a case that has editions. Nothing else uses it yet. |
| `TextMalformed` | comment: an addressee too | V6 |
| `TooMany` | comment: a hidden thing given twice is not told | V1 |
| `PartShown`, `PartStamp`, `takeUpDrafting` | comments: whose a part taken up is; when words are a member's own | V2, V9 |
| `expungeFromDraft` | comment: the flags go with the account | V7 |
| `startCaseDrafts` | comment: when the consumer asks again | V4 |

**Tests.** All pass: `slice/publication`'s 89, and `slice/case-drafts`'. In the whole run of the latter one new case failed by a fault in the case itself, which made an act before the others were asked; `moving.cases.ts` alone was run again. The new cases were not run against the code as it was before. Every package that depends on either type-checks.

**Possible questions for Bob:** none that must wait. For the coordinator to tell him as done: an addressee written with a telephone number or a street address is refused, an office's too, since words don't show whether an addressee is a person. `vkn739` does not reach an office's address, so this is stricter than the canon; the member leaves the address out.

## What others can now rely on

- **`slice/case-preparation`.** One slot, `registerDraftComposer`. `compose` is given a draft whole (`DraftWhole`), after the member's words are kept: one that refuses or throws leaves the act done, with the copy not drawn. What it gives is kept only if nothing wrote, moved or drew the draft meanwhile. `stands` is asked at every read of a copy and `false` hides all its evidence; one that throws hides it too, and is asked again an hour later. `draftFor` gives a member who has joined the project the draft with how it stood (`DraftSeen`), and `nameDraft`, an owner's act, refuses it if it has moved since, inside the transaction that prepares the case. `statementFacts` says who wrote the statement of what was left out and who read it, and never lists a reading of an earlier statement or of another case. `framing_carried` and `not_factual` are listed as missing here: the composer need not list the first, and does no harm if it does.
- **`slice/case-signing`.** `draftWasPublished` may be called again after a stop. Grants end with the commit of the edition even if it never runs.
- **`slice/projects`.** `drafts` lists a project's drafts for whoever has joined, the last changed first, with what each stands for (a new case, the next edition of one, or a published one); that is all `Readiness` needs to tell `absent` from `draft`. Anyone else is answered `project_unknown`, by which `draftsUnread` is told. A draft is no bundle and moves no edge.
- **`slice/docket`.** It imports nothing from here and needs nothing. What a reader of a review copy sends is an inbox item of the kind `review_reading`, which belongs to this package and never reaches the docket; once an edition is published every link to its draft is dead, so whatever an outsider then sends comes to the docket's own door.

## Landing

Merged with `main` at pull requests 300 and 299, 23 December 2026. The conflicts were in `OWED.md` alone. Both sides changed only the contract of `slice/filings`, here by one word of a type, so no test was run again for it. The whole tree type-checks. No op name here is another package's.

Two small changes were made besides:

- **The detail of a refused start is `packageCode`** in fourteen contracts that had `code`: every slice contract whose start has no code yet, but `slice/steps`, whose own branch has made the same change.
- **The cases' clock counts the reading of a stored file's bytes,** as in `slice/following` and `slice/operations`, whose cases failed on a slow machine without it. No assertion changed.

This package's tests were run once after that: 75 pass, 66 of them cases in workerd. `ci` runs the rest.

The other changes listed under "Left for others" need code that doesn't exist yet, or a new promise by `slice/network`.

**Questions for Bob:** none was raised. The bounds on readers were given to him to be told of, not to be asked. That an addressee's text with a telephone number or a street address is refused, an office's too, follows item 407 (a) and (b), which settle the same case for what a source tells: it is told by shape, and a text a member types is refused, not cut.

## Text for harvest map §6

Recorded as item 412.

> **Drafts of a case and their readers, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-case-drafts-port.md`, which holds every other point with its tradeoff). (a) *A reader's link ends at the last instant of its last day, fixed when it is made,* and its secret's digest is deleted once an act ends it, so that a dead link is one that never was (`9p0qcr`). *Tradeoff:* no act brings a link back. (b) *A link to a project that became a counsel matter opens nothing* (`k8qf1p`). *Tradeoff:* the roster still shows it as live. (c) *If it can't be told whether evidence in a copy may still be shown, it is hidden, and asked again an hour later;* only a plain no clears it. (d) *If the evidence can't be composed, the member's words are kept and the copy says it is not drawn.* *Tradeoff:* a defect shows only as that. (e) *A draft named for an edition is closed once that edition is published, even if the call that closes it was stopped.* *Tradeoff:* so is one whose case was then prepared again from no draft. (f) *A name or an addressee with a telephone number or a street address in it is refused, an office's too,* since words don't show whose it is. `vkn739` doesn't reach an office's, so this is stricter than the canon, as item 407 (a) and (b) are. *Tradeoff:* the member leaves the address out. (g) *Read by the session, from `5sn82d` and `j08amc`:* a proposal states only facts, opinions and questions, edited or not; reasons, commentary and narrative are a member's own words. (h) *Readers may send 20 things in any hour through one link, and 100 on one draft.* *Tradeoff:* a busy reader waits.
