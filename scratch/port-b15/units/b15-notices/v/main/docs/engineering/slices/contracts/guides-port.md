# Report: the contract of `slice/guides`

22 December 2026, branch `claude/contract-guides`. The choices, limits and questions are in `guides.md`.

## What was done

- `packages/slice/guides` scaffolded as the merged packages are: `contract.ts`, `CLAUDE.md` (keys written by `canon package-keys`), `package.json`, two `tsconfig.json`. The root `tsconfig.json` and `pnpm-lock.yaml` name it.
- **Contract only.** Items are `declare`d, with no `src/` and nothing bound, as in the contract drafts of `slice/basis` and `slice/case-document`. Steps 3 and 4 of the task (implementation and tests) are left to the build.
- 17 ops, one slot (`registerRulesCheck`), two kinds of work, Civicsmith's library as data (empty).

## Checks

- The package's type check and `biome check` on its folder pass. No test was run, here or in the old repository: a contract round runs none, and there is none to run.
- All 29 citations' titles were compared with the canon and match. `canon stale --local` could not run (it needs `npm ci` in `tools/canon`).

## Old tests, triaged by title for the build (61; the test bodies were not all read)

| File | Tests | Verdict |
|---|---:|---|
| `acts` | 10 | reshape: write, retire, propose and their refusals; drop the approving review |
| `across` | 6 | reshape: share, take in, refusals; drop the channel and the missing slug |
| `check` | 8 | keep the shape and purity cases; drop the word lists and openers |
| `conduct` | 5 | reshape to the slot; "a check that throws" is now a defect |
| `library` | 6 | keep: an entry without approver or measured use, and read-only to teams |
| `procedure` | 12 | keep most: unsourced route, kind, order, label; drop the approver and the old table's migration |
| `reads` | 7 | reshape: the order in force, listing; drop table and row-number internals |
| `t46-words`, `declared-ops` | 7 | drop: words and declarations by the old process |

New cases the build owes: a review that changes nothing; author-only adoption; a withdrawal that restores the earlier guide; profiles that disagree; a run's member and no other; a proposal from a hidden project's run neither listed nor counted; a withheld guide with no substitute; every refusal code. The verifier's findings add those listed under Fixes.

## Contract changes and notices

- No merged contract was changed. `slice/guides` is new, so no package uses it.
- Open notices taken: none (`canon notices w68ndd`: no open notices).

## Decisions

Listed with tradeoffs in `guides.md`. The main ones: immutable guides; one in force per kind, the last adopted; the assistant given nothing rather than another guide; the old word lists replaced by the assistant's own check; kinds of document a member may name; the run's member read from `kernel/credentials`.

## Questions

- **For Bob (4):** whether teammates read a guide before adoption (`t27grc`); whether a teammate may take one out of the team's (`t27grc`, `kd939c`); which of two adopted guides is in force (`gaj5pq`); whether a shared guide carries a signature (`bdshj6`).
- **Technical (4):** own words for a procedure guide (`eg4sh8`); setting a proposal aside (`kernel/work`); who receives and measures library proposals (`gaj5pq`); citations as text.
- **Canon links owed:** `w68ndd` implements `0g18m6` and `vh1bas`, now reached only by `slice/filings`.

From stored memory, not the canon: Bob decides build order, and the later entry governs a contradiction. Both agree with `RULES.md` and §6.

## Fixes

From the blind check (`guides-verify.md`, 20 findings). All 20 are fixed; one part of V8 is rejected. No test was added or run: this is a contract round with no code to test. Each finding that code could break names the test the build owes. After the fixes the type check and `biome check` pass.

| Id | Verdict | Why, and the test owed |
|---|---|---|
| V1 | fixed | A take-up is judged as a procedure guide when the proposal or the result is one. *Test:* a reading draft edited into a procedure guide is `own_words_required`, and the reverse. |
| V2 | fixed | `basedOn` is `null` to the assistant's class where it is not told of that guide; the id kind's comment now says what the numbers do show. *Test:* a team's guide written from another member's own. |
| V3 | fixed | For the assistant's class the member's own guides always count, whatever `own` says, in both reads. *Test:* `own: false` from a run gives the member's own. |
| V4 | fixed | At most 20 outcomes a route, 40 characters each, none repeated; no control character or lone surrogate. The largest guide allowed measures 165,694 characters with every text all quotes, under the file's 200,000. *Test:* that guide is shared and taken in. |
| V5 | fixed | `shareGuide` takes a reason (`bw2r6f`). `reviewGuide` takes none: its ground is an observation (`fxwaxk`, `t27grc`). *Test:* a blank reason is `text_malformed`, and no file holds the reason. |
| V6 | fixed | The contract says who may adopt again and what an author's or bringer's leaving means; limit 7 tells Bob. *Test:* withdrawing the guide of an author who has left. |
| V7 | fixed | The caller's own is any guide they wrote and have not retired, the team's or not. *Test:* an adopter still gets their own after a teammate adopts another. |
| V8 | fixed in part | The act now cites `t27grc` and `kd939c`, and limit 5 is marked provisional pending question 2. Rejected: a "provisional" mark in the contract's comment, since `253mer` keeps open work out of comments. |
| V9 | fixed | A check that throws fails no read; the assistant is answered `rules_unread`. *Test:* a throwing check under each read. |
| V10 | fixed | New refusal `library_holds_reading`; limit 20. *Test:* a procedure guide shared for Civicsmith. |
| V11 | fixed | `ProfileGuideRef` (profile, kind, digest) names a profile's guide in `basedOn`, in `Given` and in a run's log. *Test:* a ref whose text has changed is `guide_unknown`, but a proposal already made from it can be taken up. |
| V12 | fixed | The member who brought a copy may review it: they did not write it. Limit 8. *Test:* before and after another adopts it. |
| V13 | fixed | Put to Bob as question 4, with its cost; the notes no longer say nothing is put off. |
| V14 | fixed | Reviews are answered in the order written. *Test:* 21 reviews, in both reads. |
| V15 | fixed | Every authored op has a dry run; five publish their needs for a guide (`GUIDE_TARGET`); `withdrawGuide` answers what it `restores`. *Test:* each dry run gives the act's own refusals in order. |
| V16 | fixed | Limits 6, 9, 21 and 22; the new rules are limits 20 and 23. |
| V17 | fixed | A blank citation is `route_unsourced` alone. *Test:* that one code. |
| V18 | fixed | `GuidePlace` is a closed union, its fields derived from the item types. |
| V19 | fixed | Citations added to `withdrawGuide`, `retireGuide` and `procedureGuides`. |
| V20 | fixed | The line is gone from the contract; `CLAUDE.md` keeps it. |

**Contract items changed**, each for the finding named:

- New: `ProfileGuideRef`, `GuideRef` (V11), `GUIDE_TARGET`, `GuideWithdrawn` (V15), `LibraryHoldsReading` (V10).
- Changed shape: `GUIDE_LIMITS` (V4); `GuidePlace` and so `GuideFault` and `RulesCheck` (V18); `Guide.basedOn`, `Given`, `ProfileGuide`, `writeGuide`, `GuideProposal` (V11); `startGuides`, which may refuse `standing_check_mismatch`, and `withdrawGuide` (V15); `shareGuide` and `GuideAct` (V5, V10).
- Changed promise only: the rest named in the table.

**Packages whose contracts use them:** none. No other package on this branch names `slice/guides`.
