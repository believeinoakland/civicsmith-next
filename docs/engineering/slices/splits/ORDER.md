# The order of the splits, and the held pull requests

Written on paper, 24 December 2026, after reading the 25 drawings together (rulings 525, 528 and 529); the 26th, `norms`, was put in afterward. Nothing was built or run. The second part is a proposal: it is Bob's or the session's to decide.

**In short: 68 pieces, 14 waves, 127 jobs:** 26 for contracts, 68 for pieces, 33 for users and landings. 21 pieces are written, 47 moved.

## How a split goes

A job changes at most five packages and ends in one pull request (489). Some packages have up to 30 users, and an item that moves *above* the old package can't be passed on by it. So the names go first:

1. **Names (wave 1).** Each new piece of a package with code is made as a package that only passes its items on from the old one, handles by a second name. Nothing else changes, and the program is whole at every merge. `names.test.ts` of `app/plane` must first learn that an op passed on is one op and not two.
2. **Users (wave 1).** Each user takes its items from the new names, once for all families. Without step 1 this would be 53 jobs, family by family, and some landings of 20 packages and more.
3. **Contracts, one job a family.** All its pieces' contracts together, new promises included, read against the whole of today's by somebody else, before any code. What the `*-build.md` designs ask of a package goes in here. The size is measured then: **over 100 KB no code is written; over 90 it is cut again.**
4. **Pieces, one job each,** from the lowest up, each checked blind and whole; two checkers from 75 KB. Where the code is moved, each lands by itself. Where it is written or comes from a held branch, the family lands as one pull request, for the old package goes whole: its pieces and `app/plane`, five at most.
5. Then the old name stops passing on. `kernel/record` and `kernel/authority` go on passing on what went beneath them, for good: 48 and 44 packages use them.

`record-declared` and `members` need no step 1, `docket-signing` and `interest-checks` have no users to move, and the four slices without code get their new contracts at once in step 3.

## The waves

**M** moved: code by uncompacted builders, on `main` or on the branch named, cut and moved as it is. **W** written: never built, thrown out (481), or a compacted builder's (482, 495). Within a family the order is as listed. "Contract first" names what must be exact before the rest of the family starts.

| Wave | Families side by side | Contract first | Jobs: contracts + pieces + others |
|---|---|---|---|
| 1 | 29 new names; 55 users; the readers of files (398, 404, 411, then what 405 changed under `found/`) | none | 0 + 0 + 19 (6, 11, 2) |
| 2 | **M** `record-declared`, `record`, `passages`; **M** `members`, `authority`; **M** `case-facts`, `case-document`, `case-judging` | what is declared, as the record asks it; where a member stands | 3 + 8 + 0 |
| 3 | **M** `time`, `calendar`; **M** (400) `fetch`, `member-sign-ins`, `attestations`; **M** `ai-catalog`, `ai-accounts`, `ai-use` | an event as the whole team sees it; `registerMemberPlaces`; what was used of an account | 3 + 8 + 0 |
| 4 | **M** (400) `capture`, `gathering`, `review`, `withholding`; **M** `organisations`, `interest-checks`; **M** (396, its part of norms) `norms`, `norm-binding`; 403 lands | filing a document in an open transaction, and the slot after it; `takeUpInNorms`, and the slot beside norms | 3 + 8 + 5 (users of capture 2, of norms 2, 403) |
| 5 | **M** (406) `inbox`, `sources`; **M** (396) `datasets`, `analysis`; **M** (401) `public-docket`, `publication` | the kind `answer`; a table's rows whole; the slot by which an order's reach is asked, written out in full | 3 + 6 + 2 (publication 2) |
| 6 | **M** (405) `text`, `interpretation`, `acquisition` | the landing | 1 + 3 + 1 |
| 7 | **M** `standing-acts`, `operations`, `sweeps`; **M** `content`, `renditions` | `registerActKind` | 2 + 5 + 0 |
| 8 | **W** `inquiry`, `question-reading`, `citing`; **W** `follow-readings`, `following`, `watches` | `HeldQuestion`, `writeHeld`; `registerFollowed`, and who gives the order of what is due | 2 + 6 + 0 |
| 9 | **W** `found/register-files`, `registers`, `register-imports`; **M** `import`, then `import-arrivals` and `import-lens`; **M** `contradiction`, `contradiction-acts`; **M** `case-drafts`, `review-copies` | the five promises of comparing and filing rows; `keepEdition`; `raiseCandidate`, `keepAct`; the slot of a draft's copy | 4 + 10 + 0 |
| 10 | **M** (407, 410) `docket`, `docket-signing` | none: both contracts stand, and take the new names | 1 + 2 + 1 |
| 11 | **W** `understanding`, then `reevaluation` and `aspirations` | `decisionsBy` | 1 + 3 + 1 |
| 12 | **W** `project-stances`, `project-journal`, `projects` | `gate`, `registerLife` | 1 + 3 + 2 |
| 13 | **W** `case-evidence`, `case-checks`, `case-preparation` | `reachOf`, `materialOf`, `composeCase` | 1 + 3 + 1 |
| 14 | **W** `action`, `litigation-holds`, `action-dates` | `ActionHeld`, `entryIn`, `registerLawCites`; cut again if `action` passes 90 KB | 1 + 3 + 1 |

- **Side by side:** the families of a wave, except that they land one after another, since each touches `app/plane`. In wave 2 the record lands first. Contracts may be written a wave ahead. A family need not wait for the whole wave before it, only for the packages it uses: `ai-accounts` can go at any time after wave 1, `case-document` too; `publication` waits for `capture` only by the fault of 401.
- **What each wave makes stale.** After wave 1 the items keep their text and their names, so users run their tests once and have nothing to change. Users that must change are counted above as "others": after `capture` those that #400 names (`file-safety`, `sources`, `operations`, `following`, `restore`; tests of others), after `norms` the tests of `obligations`, `standards`, `analysis`, `judgments`, `law` and `policies` (eight more slices may drop two lines of their test worlds later, each at its own next job), after `publication` those of #401 (`docket`, `public-read`, `import`, `inquiry`, `case-drafts`, `network`), after `acquisition` `content` and `edge/words`, after the docket the root and the words, and after waves 11 to 14 the packages that have a contract alone, `filings` and `ui/settings`.
- **Not counted:** what a blind check sends back; a piece split again (3 jobs or so); the canon's entries for 42 new packages and their keys, which the architecture role folds before a family lands; what the designs ask of `money`, `obligations`, `steps` and `guides`; and the six slices never built that stand under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`.
- **The likeliest to be compacted,** in this order: `registers` (even after `register-files` is out: 230 KB of source to write), `action` (225 KB, contract about 94), `follow-readings` (275), `understanding` (195), `case-checks` (190). Then the moved ones that must be read and divided: `gathering` (345), `interpretation` (304), `capture` (300). The largest built singly without compaction had 350 KB, with contracts of 33 and 93.

**Canon entries.** The 29 names of wave 1 have theirs since 24 December (item 529); each implements what its old package does until the keys are divided. When a family lands, its old package's own entry is reworded and the keys divided, and with them, where they name it: `ybn987`, `ywmjnp`, `py1ncz`, `xr1qja`, `xcrk91`, `kp42a9`, `prhh8k`, `djmt8c`, `q74d9r`, `rrmfw0`, `n86pp6`, `fzfabr`, and the `see` links of `s614wy` and `cn8n77`.

## The held pull requests: a proposal

None of the eleven merges as it stands. The five large ones aren't a compacted builder's, so 528 (3) doesn't throw them away. What it forbids is landing them whole; what 525 forbids is landing them with a fault.

**The rule I propose:** the branch stays, its pull request is closed unmerged once its last piece has landed. Its contract is the source of the pieces' contracts. Its code is moved, not written again. Each piece is checked blind, whole, as if new, with the branch's "Left open" list given to the builder: each line is mended, or shown to be no fault (526). **If a piece's first check finds more than three serious faults, its code is left and the piece is written from its contract.**

*For it:* the serious faults kept coming in packages nobody could read whole, and each piece can be. Writing them anew would have as many jobs, some 2 MB of source to write once more, and would lose the tables of states and the tests that the mended faults left behind. *Against it:* no reading of the five was ever clean, dividing a file by hand makes faults of its own, and the builder reads the code it moves.

| Pull request | Proposal | Cost |
|---|---|---|
| 398, 404, 411 | **Landed first, together, as one,** with today's `intake/acquisition` and `found/reading` mended in the same job: `styles-untold` counts as no loss of text, the two new codes are told to members, web links are kept out of `besideText`, `textLost` is read. That ends the faults they name | 1 job, on code that is replaced in wave 6. Waiting for wave 6 instead costs no job, but holds 396 and lets `found/formats` drift |
| 405 | What it changed under `found/` lands next, by itself. **Contract kept, code moved** into `text`, `interpretation`, `acquisition` | 1 job, and wave 6. Its "possibly serious" open point needs an act of `intake/file-safety` first |
| 396 | **Contract kept, code moved** into `datasets` and `analysis`; its one fault (numbers kept as text) is mended there, once 398 has landed. Its change to `substrate/norms` (100,586 bytes) lands a wave earlier, in the two pieces of `norms` | waves 4 and 5 |
| 400 | **Contract kept, code moved:** its `fetch` and `kernel/provenance` in wave 3, its `capture` in four pieces in wave 4 | the pieces' jobs, and 2 for users |
| 403 | **Landed as it is after wave 4,** its imports mended. No known fault; it waited for a fault of `main` in capture. Its lines in `slice/registers` go when that is written; the promise stays | 1 job |
| 401 | **Contract kept, code moved** into `public-docket` and `publication`. Its fault (what was deleted as unlawful can come back by another document of the same bytes) is mended with what the new capture tells | wave 5, 2 jobs for users |
| 406 | **Contract kept, code moved** into `inbox` and `sources` | wave 5 |
| 407, 410 | **Both kept whole,** since the line between them stands, and landed together, never 407 alone: 410 takes in b7a0c4d6 first, both take the new names, and each is read whole. The canon change `ck2gak7bn` is folded again | wave 10 |

If Bob would rather have the five written anew: the same waves and 11 pieces **W** in place of **M**, no job more, but the jobs are the largest there are, and `gathering`, `capture`, `interpretation` and `acquisition` would each write about 300 KB.
