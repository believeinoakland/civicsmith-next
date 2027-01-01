The contracts of the two pieces that `slice/contradiction` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 9; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Two papers**, made from the contract of `slice/contradiction` as `main` had it at `e0ffd3c28`, unchanged since:
  - `slice/contradiction`: a candidate, its two sides, what was done on it and how it stands; the marks beside a side; conflicts with a record some may not see; removing what may not be held; and what a case must disclose.
  - `slice/contradiction-acts`: which pairs are formed, how one is judged, the measured test of that judgment, and every act by which a member decides a candidate, takes it up as a question and concludes it. It alone is given the hold (`CandidatesHold`) that raises a candidate and keeps an act on one.
- **What is owed**, by whom, the order of the work, and the words for the canon: `docs/engineering/slices/port/owed/w9-contradiction-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code (worked out, not measured on code):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-contradiction.ts` | 87,258 | 89,790 | two |
| `slice-contradiction-acts.ts` | 55,585 | 58,179 | one |

The lower paper has 210 bytes left under the 90,000 past which a contract is cut again.

## How it was checked

- By script, each of the 155 items of the source stands in one paper (`ActRefused` and `RegistrationRefused` in both). 122 are unchanged but for how a constant is declared; 33 are changed, as the page says.
- A blind check read the papers. All seven of its findings were real and were mended. Nobody has read those mends blind.
- The papers were type-checked after those mends, with the other papers and `main`'s contracts: no error in the two. The two errors it finds are in `main`'s own source (`found/calc`, `intake/file-safety`) and were not looked into. After that only two comment lines changed and `main` was merged in, without a conflict; it wasn't run again.
- Not type-checked against the papers: the source of `slice/docket` and `app/plane`; and `ui/document` only before the mends.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. The code will land as three pull requests: the users first (`slice/contradiction-acts`' start, a starter `tools/world-contradiction`, `tools/world`, `slice/docket`'s world, `app/plane`); then both pieces together with `app/plane` and `edge/words`; then `ui/document`. The page has each under "Owed by others" and "Owes".

## Technical decisions, as the text of a harvest map §6 item

> **`slice/contradiction` is divided into `slice/contradiction` and `slice/contradiction-acts`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) Two pieces, not three. *Tradeoff:* the lower has 210 bytes left, so whoever adds a promise cuts first; the reserve is the conflicts with an unseen record. (2) The upper judges whether an act may be made, and keeps it by one hold that no other package has; which act gives way, the run and the recommendations open are read by the lower, never given. *Tradeoff:* a mistake above shows as a defect, not a refusal. (3) When a side is expunged, the question its candidate was taken up as is handed back by the upper, from the lower's list, at once and whatever litigation hold stands. *Tradeoff:* nobody can conclude it until the next turns of two consumers, and after a purge, of which nobody tells, for about a day. (4) Who holds a side is asked of the record each time, not kept in a table. *Tradeoff:* more reading. (5) A side with no words that can be given is judged by nobody. *Tradeoff:* the pair stays `not_judged` until it is read. (6) The hold on removing one project's own words is asked over that project, all else over the team. *Reading* of `5qbxm3`. *Tradeoff:* an unrelated hold can delay a confidential removal.

Smaller ones: the kind of item for a conflict with an unseen record is the lower's, the four others the upper's; `useChangesAfter` of `intake/file-safety` is read too, so that only what a purge cleared is looked at daily; a recommendation says whether taking it opens it to all (`takingOpens`), as a candidate does (`firstActOpens`); C3 of `case-preparation-build.md` isn't written, since signing refuses no case for what the feed leaves out, and telling of it would go against `3b8zze`.

## Questions for Bob

None.

## Left open

- Before the family's code: what waves 4 to 8 bring (the feed of norms, `text` and `interpreting`, `observationsChangedAfter`, `reading`, `citing` and `handBack`).
- `ORDER.md`, `splits/README.md` and `splits/contradiction.md` don't have the new figures yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role.
- `slice/citing`, at its next job: the words of `handBack`, since a litigation hold may keep the rows.

## Known faults

None known in the papers. Two flaws on `main`, in code this pull request doesn't change, were raised as notices on `slice/contradiction`, each seen in the code and not run. The papers promise the mend of each:

- `nvjy63jwf` (`pairsToJudge`): a side whose words can't be given goes to the judge as an empty text.
- `n8r6sp0a0` (`RecommendationShown`): taking a respect from a recommendation made in a run over a hidden project opens it to everybody who sees both sides, and the member isn't told before.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull request that brings the code closes them: the two above, `np4yqcjs2`, `n0febwv3y` (whose warning comes with `ui/document`, after the code) and `nftb6qz2c`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
