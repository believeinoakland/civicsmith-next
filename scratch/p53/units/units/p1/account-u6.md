# Account of U6, the case's checks (branch claude/br-p1)
**No test was run.** Typed: case-check-forms, case-checks, norm-answers, edge/words, ui/case, ui/projects, docket-signing, case-preparation. Biome and `package-keys --check --since origin/main` clean; origin/main merged in; the changed src parsed by Node.

## 1. The three commits, read fresh
| Commit | Verdict |
|---|---|
| a1a51c28e5 norm-answers | Sound. Each way of `eventPapers` traced: any one instant is enough; a paper that is gone drops out of the set; no paper left is no day. Nothing of weight 1 or 2. Weight 3, left: a norm that another project keeps to itself and that names the event gives an instant too, which can only restore what the project had. In `eventBehind` for cases such norms are left out |
| e3dc3ec0d0 filings | Sound. `unquoted` takes nested marks, a quotation that is left open at a line's end, and apostrophes within words. Weight 3, left: a position that the team itself puts in quotation marks isn't pointed out, as the contract now says |
| 1a080ed886 contradiction | One comment, clearer, nothing lost |

New cases, norm-answers `named-by-papers`: one of the vote's two papers gone, then another project's attests it; and a second adoption by another project's paper. Both read "not known" before a1a51c28e5. **No case for "no paper left, and the other gives no day":** the rule binds from the vote's day, so it isn't known there either way and the case would show nothing. Nor for the statement with P0 not to go out.

## 2. Who learns what
H: a paper of another project. P: the project's own.
| Place | Owner who sees H, before | Owner who doesn't, before | After, both |
|---|---|---|---|
| A leg: does the policy bind, H joined into or attesting its event, same day | undetermined | undetermined | binds, as without H |
| The same, H's day governs or H calls it off | undetermined | undetermined | undetermined (the tradeoff that U5's rule decided) |
| The same, P gone | undetermined | undetermined | undetermined |
| A side on an amount over a figure not found | the amount, without its mark | the same, where they see it; else nothing of that side | with the mark; who doesn't see the side reads as before |
| The same side in a review copy whose paper nobody looked through | - | - | neither amount nor mark |
| An outcome or act borne out again, a docket entry says otherwise | nothing | nothing | both are told, since `over` gives it only where the whole project sees it so; who can't be told reads "couldn't be looked for" |
| An act withdrawn again in edition 2, answered on edition 1 | nothing | nothing | owed anew |
| Another office of one name | nothing | nothing | a notice to owners. The registry is everybody's; the case and review copies say nothing |
| An event left out of the timeline, or cited, all its P gone, H joins it to event B | B left out too, or the sentence shown by B | the same, by which they could learn of H | B stays; a sentence's cite of it is none. Who sees H still sees the cite itself |

## 3. Where I left the design, and why
1. **The rule for an event is asked of `slice/norm-answers`, not written again** (`eventBehind`, new in its contract, 97,788 bytes). The design said `src` alone of case-checks. Two copies of what counts would have parted; that package was due anyway.
2. **`outcome_borne_out` is a code of its own** (read-u2), with `is`, `says`, `determination`. So `LateDisclosureCode` and the contract changed.
3. **The act's key has the edition; an outcome's hasn't:** `carried` of an outcome is a carrying that one edition states, and of a rule it names the edition already. No team has signed a case (U4's reader), so no old key is read.
4. **`office_alike` goes by the name that the case prints,** label and aliases, and not by the id. Two that a correction made one are one; only offices, bodies and institutions count. Once for each office. The design's words said "record its number"; a number whose paper can't be published would never reach the case, so the sentence says which document it takes.
5. **The like of n7pnp0178** isn't in late.ts, which asks no event, but in three other places: `seesCited`, `mayShowCited` (copied.ts), and a draft's events (`isEventLost`, making.ts), by the project's own sight, so the case stays one for all owners. An id that the project never knew goes on as before (joined-since.cases).
6. **ui/projects** has a section of its own (`entriesUntrue`), since heading and explanation of `metSince` are untrue of it. Three sentences in `words/screens.ts`, which is U7's file.
7. **No placeholder sentence** among the codes and the notice, so nothing in say.test.ts. The one with a number is a screen's, which that list doesn't hold.
8. **Comments on holds:** every place that cites `5qbxm3` in case-evidence and review-copies was held against its text of now. None is untrue: review-copies locks and destroys as the document went (src/locked.ts), case-evidence too (src/consumer.ts asks the way). Both stay closed. The comment on `said` in review-copies is right too.

## 4. Acts of the new cases against their refusals
| Case | Act | Refusals read | Why it passes |
|---|---|---|---|
| norm-answers named-by-papers | `recordAdoption` (norm-binding facts.ts:167) | form, event without a day, paper not of the event, portion | takes, norm, body, act, from, cites, detail null, reason; the cited paper attests the vote, and isn't limited yet |
| | `attest`, `askForDate`, `declareNorm` | as in joined-behind | same helpers |
| | `expungeDocument` (removing.ts:196) | unseen, ground, words | helper of misled.cases |
| joined-behind-bound | `recordAdoption` | as above | the vote's own page, open |
| | `mergeEvents` (event-acts.ts:709) | not a member, unseen, one event, blank reason | ann is in both projects; the third joins with the id that stands |
| office-alike | `createEntity` (registry.ts:185) | kind, blank, a contact | no check of an equal name. "organization" is no kind, so "movement" |
| | `correctOffice` | no administrator, no office, one already corrected | ann, as in against.cases |
| joined-gone | `holdEventFound`, `askForDate`, `attest`, `written`, `expungeDocument`, `mergeEvents` | as above | ann still sees the event by the other project's paper |
| borne-out-told | the setting is that of outcome-over, moved unchanged into outcome-published.ts | | the slot is filled by hand |
| beneath-side | `recordFact` with `source: { fact }` (money judge.ts) | unknown fact, paper out of use | as U5's case |
| ui/projects entries-untrue | no op | | |

Least sure: office-alike after `correctOffice`; joined-gone's first `told("bo")`; whether beneath-side's candidate is found by the leg's passage, as U5's case has it with a whole document cited.
**No case:** that a review copy strips `beneathNotInText` (copied.ts).

## 5. Older cases
Turned by reading: none. outcome-over.cases.ts only has its setting moved out; its expected answers are the same. Looked at: act keys (only ui/case and docket-signing, made by hand), notices held whole (none of a case), legs that bind by an event (not-told, law-not-shown, rule-not-shown, list-not-shown: another day or another rule), cites of the timeline (told, after, joined-since, event-not-shown).
