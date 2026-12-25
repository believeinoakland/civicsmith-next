The contracts of the pieces that `slice/inquiry` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 8; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Four papers**, made from the contract of `slice/inquiry` on `main` (be1e053c3; it hasn't changed since):
  - `slice/question-keeping`: the question as it is held, the one way to write it, and what a change sets off. **It is not in the plan of the splits:** as drawn, `slice/inquiry` came to 99,591 bytes before its code was bound;
  - `slice/inquiry`: asking, taking up, opening to the team, setting aside and reopening, waits, and which projects draw on a question;
  - `slice/question-reading`: what each leg earns and what became of it, strength, chains, reads and searches;
  - `slice/citing`: legs, sets of reasons, hunches, accounts and suggestions, concluding, dividing, expunging, and questions that other packages open.
- **What is owed**, by whom, the order of the four pull requests that move the code, and the words for the canon: `docs/engineering/slices/port/owed/w8-inquiry-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code (all under 90,000):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-question-keeping.ts` | 67,897 | 69,467 | one |
| `slice-inquiry.ts` | 43,194 | 45,176 | one |
| `slice-question-reading.ts` | 73,036 | 74,994 | one (two if it binds over 75,000) |
| `slice-citing.ts` | 74,904 | 77,562 | two |

## How it was checked

- By script, each of the 247 items of the source stands in one paper, but for `RegistrationRefused`, which each start has, and the private `ActRefused`, in two: 166 read as on `main`, 19 differ only by a handle, a package name or an entry's title, 62 are changed as the page says.
- A blind check read the papers. Its 21 findings were all mended. Nobody has read those mends blind.
- The papers were type-checked after the mends with those of waves 4 to 7: no error in these four (one in the paper set outside them: `intake/file-safety`'s source takes `registerFileUse`, which capture's paper doesn't have). Against the 14 users on `main`: no new error site; `concludeCandidate` of `slice/contradiction` has two more codes to answer. That was before `main` was last merged in, which conflicted with nothing here, and was not repeated.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes with the code is in the page, "Owed by others": the starts and test worlds, then `slice/contradiction` and `slice/import`, before the landing; `app/plane` and `edge/words` with it; `slice/projects` and the other packages that are contracts alone at their own jobs.

## Technical decisions, as the text of a harvest map §6 item

> **`slice/inquiry` is divided into `slice/question-keeping`, `slice/inquiry`, `slice/question-reading` and `slice/citing`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). Two points wait for Bob, and his answers govern: `q0pxqcr2b` on `gse9ge` (point 2) and `qx8tc345z` on `m9mq7p` (point 3). (1) The question as it is held, with the one way to write it, is a package beneath the other three. *Tradeoff:* one package, canon entry and pull request more, against a contract too large to build. (2) A question that another rests on may be deferred, not dismissed: a *reading* of `gse9ge`, since deferred isn't retired. *Tradeoff:* an answer may rest on what the team put off, and says so. (3) A rejected account doesn't keep a private question shut. *Tradeoff:* the team learns that something is withheld. (4) A thing is a hunch in both roles or in neither, and a version older than the hunch can't be accepted or concluded on. *Tradeoff:* the member writes another version first. (5) Taking up for the team an account suggested over a hidden project is an act of its own, for good and with a reason: a *reading* of `3b8zze`. *Tradeoff:* one act more. (6) In a copy put back no question is set aside until the projects have told again what they draw on. *Tradeoff:* a wait after each restore. (7) Expunging only a suggestion held to a hidden project leaves the rest of the question's past. *Tradeoff:* the rest takes an act of its own.

Smaller ones: what became of a leg on a thing removed is told as it stood when it went, and a daily look marks what was purged; the new arguments `limited` and `acknowledged` may be left out, so a caller that forgets is refused, not stopped by the compiler; to make a hunch of a thing cited in both roles, a member withdraws one leg, changes the other and puts the first back; `question_over` stands in the shared refusals, so a few acts that can't meet it list it; citing several things in one act isn't written, since each leg states its own role; how many questions name somebody is (`questionsNaming`).

## Questions for Bob

- `q0pxqcr2b` on `gse9ge`: may a question that another rests on be set aside for now? Decided on paper while he is away: deferred yes, dismissed no.
- `qx8tc345z` on `m9mq7p`: may a private question be opened to the team while an account its member rejected rests on a question the team can't see? Decided on paper while he is away: yes.

## Left open

- `slice/question-keeping` needs a canon entry; the words for it and the other three are in the page, for the architecture role.
- `ORDER.md`, `splits/README.md` and `splits/inquiry.md` don't have the fourth package and the new figures yet. What changes in each is in the page, for the coordinator.
- Before the family's code: the landings of waves 5 to 7 that it needs, `slice/content` last. `handBack` is called by `slice/contradiction` in wave 9.
- Not proven: that `bundleHistory` tells a deleted bundle from a purged one in a copy put back is read from the record's contract, and the page has the code's job try it first; and that the last landing is five packages rests on the inside of the tests' starter not being counted.

## Known faults

None known in the papers. On `main`, in code this pull request doesn't change, eleven flaws of `slice/inquiry` stand as notices, and the papers promise the mend of each:

- `nwzbapbnm` (`concludeQuestion`): a question whose conflict was expunged can never be concluded.
- `nwn652cc4` (`makeTeamQuestion`): one concluded or divided before anybody asked it can't be opened to the team.
- `nmrthqe10` (`writeVersion`): a hunch passes for evidence by an older version.
- `n0x4kyta4` (`QuestionAct`): a reason that was expunged reads as if none was given.
- `nsebscrpg` (`QuestionOrigin`): a question the machine raised through another package doesn't say so.
- `nh6bnf90p` (`LegUncitable`): a version whose document was limited meanwhile is written without a word.
- `nc31fb0qs` (`RequirementHeld`): a requirement whose question was divided can't be asked about again.
- `nb2csc3hn` (`drawingsMovedAfter`): in a copy put back the feed starts below what its readers have read.
- `nv84d3xgn` (`acceptSuggestedVersion`): taking up an account suggested over a hidden project makes it the team's for good, and nothing says so.
- `nhcsqv9qm` (`LegMoved`): of two changes within one millisecond the second is written over.
- `n67v3w6ae` (`BasisShown`): in a copy put back, a leg on a purged document is shown with its id.

## Notices

None is closed by this pull request. The pull requests that bring the code close those eleven, and the requirement notices `ne3wdazfm`, `ne355a6s9`, `n967ph92p` and `nnc7r9c5w`, which the papers take in.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
