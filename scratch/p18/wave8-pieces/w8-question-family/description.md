Asking a question, what its evidence is worth, and what members do with it: the old `slice/inquiry` is taken apart into `slice/inquiry`, `slice/question-reading` and `slice/citing`, each written anew from its contract on paper over `slice/question-keeping`, and the old code is gone whole. Wave 8 of the splits (harvest map §6 items 525, 528, 529 and 640). The three land together, with their users in step.

## What it does

- **`slice/inquiry`** asks, surfaces, takes up, rewords, ties and opens a question to the team; sets one aside and reopens it; keeps its waits and reminders, and which projects draw on it; and defers what the machine surfaced and no member acted on in 30 days.
- **`slice/question-reading`** judges what a leg may rest on and what it earns, says what became of each thing a leg names, computes the strength of a question and what would change it, follows the chains between questions, and answers every read, list, history and search of them.
- **`slice/citing`** cites, changes, withdraws and restores a leg; clears a hunch; groups reasons; writes, compares, suggests and accepts accounts; narrows a citation or moves it to a newer copy; concludes, divides, and removes what may not be held; tells whoever cited a passage where it changed; and opens, concludes and hands back questions for the packages above.
- **`slice/question-keeping`**: `subjectsOf` is the one judge of what a question may be tied to; its writes join the caller's transaction; a line about a suggestion keeps to whom it was limited (`SuggestionActed`); each writing act arms the alarm for every reader of the feed (`registerQuestionWake`, `armQuestions`).
- **`app/plane`** and `tools/world-questions` start the four, with holds, lists, readings, rebuilds and readers. **`edge/words`** has each act, item, code and refusal under the package that has it now. `slice/contradiction`, `slice/case-drafts`, `slice/import`, `slice/review-copies` and `slice/steps` take their types from the new owners.

## How it was checked

- Each piece passed `pnpm check` of its package and blind checks that read the code against the contract first, and one more blind check read the family as a whole. Every finding was mended by its fixer, but for one shown not to be a fault: a newer copy that a source served is never limited, so whoever sees the leg sees it (`PublicNotLimited` of `intake/capture`). Nobody but the fixers has read the last mends, nor this pull request's own (`nxmts7eb0`).
- One case crosses the whole family with a copy put back (`slice/citing`, `family.cases.ts`).
- After `main` was merged in: types of every package; `pnpm check` of `slice/contradiction`, `slice/question-reading`, `edge/words` and `app/plane`. After the last merge, which brought 787, 789 and 790: types of every package again, and `pnpm check` of `slice/inquiry`, `slice/question-reading`, `slice/citing` and `edge/words`. `slice/import` and `slice/steps` passed before that; `ci` runs the rest.
- `canon package-keys --check --since origin/main` passes. `canon merged --dry-run`: "The merge would raise no contract notice."
- Shown by no case, each on the page of what is owed: in `slice/citing`, `read_again` of an item, `legs_over`, `versions_over` and `question_earlier`; in `app/plane`, `instanceNamer` with its titles, since only the assistant surfaces a question and `slice/assistant` has no code.

## Contract changes, and who must act

- `slice/question-keeping` * -> none: the three that use it are in step here (`subjectsOf`, `legsLimit`, `SuggestionActed`, `registerQuestionWake`, `armQuestions`).
- `slice/question-reading` * -> none: every package with code that uses it is in step here (`QuestionAct.target`, `QuestionReadingStart.provenance`, `FindingResolved.dividedFrom.seen`, `NobodyActed`).
- `slice/citing` * -> none: the same (`statementsBearing` may answer `bearing: null`; `armCiting`, which `slice/contradiction` calls).
- `slice/inquiry` * -> none: the same (`InquiryStart.named` and `hidden`; `no_member_acted`; `takeUpQuestion` and `takeUpForTeam` can refuse with `in_published_case`).
- `slice/contradiction` * -> none: only where a type comes from changed.

What packages without code, or at a later wave, must do stands in [`w8-question-family.md`](docs/engineering/slices/port/owed/w8-question-family.md).

## Technical decisions, for harvest map §6

**How the question family does what its contracts say** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) What the machine surfaced isn't deferred while a project draws on it that all its readers may learn of, nor for 30 days after. *Tradeoff:* one that only a hidden project uses is deferred for the team, since anything else would tell of that project. (2) The system's reason for a deferral is a code with nobody as its author. (3) A search leaves out a question whose live basis has a leg the caller may not see (`v2aghh`), though lists show it with `withheld`. (4) Who issued a document is a name, so sets of reasons that rest on documents never read `independent`. *Tradeoff:* `undetermined` where a member may know better. (5) A leg newly cited is paired with the newest copy held, and with each that comes later. *Tradeoff:* where the newest holds the passage and one between doesn't, nobody is told of the one between. (6) Whoever takes a leg out of a set of reasons asserts what is left, in the words that stood. (7) A leg's instant is in whole seconds, and a second change within one is refused (`343836`). (8) A line about a suggestion keeps to whom it was limited as it went. *Tradeoff:* somebody whose sight widens later isn't told the old line anew. (9) A question handed back keeps its conclusion; once reopened, anybody concludes it. (10) In a published case, a figure read in a member's own account is marked only where that account relays somebody unnamed.

    Nothing to fold. The rest: [`w8-question-family.md`](docs/engineering/slices/port/owed/w8-question-family.md).

## Notices closed by this pull request, each read

- Flaws mended: `nwn652cc4`, `nmrthqe10` (closed before), `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `ny0mfpkfk`, `nxmts7eb0`, and `nwzbapbnm` but for the call of `handBack` in `slice/contradiction`, which is wave 9's and on the page.
- Requirements and contracts the code meets: `nd45t672j`, `nzpg9xtr4`, `nd8ap6bdj` (item 799 (b)); `n5fmd0xah`, `nwcd1neqz`; `nafkzvvdn`; `njp3pch5p`, `npgfr9p8z`, `na4266p6x`; `naadn3r54` (asks nothing here, `693q64`); `n8s80dmv4` (words of `app/plane`).
- The fold that divided the family's entries, which changed nothing a member meets: `n1h83awd4`, `n3xmabdby`, `n56gc3ktg`, `n8k5dsb1q`, `nh3e4mg64`, `nj9nmfnrd`, `njb6thgp1`, `njnq35rhz`, `nmfjrk4g5`, `nqv2548yr`, `nvz5s3pgq`, `nxsdr69fn`, `n0z7gjtzm`, `n2eetcmv6`, `n43xsax0f`, `n4hgn9dvb`, `n5qxb447g`, `n752sbrbx`, `n9b65rsbv`, `n9qxn2dmx`, `ne0nr6ns6`, `nhn8jteb3`, `nmw1tvg87`, `npw5txmee`, `npx7wk97q`, `nrwx5yw1p`, `ntehpppm5`, `nw5e3re0g`, `nwymmdejs`.

## Open notices this lands past (item 533), each read, none on what the branch changes

- `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` (item 756, a home address never left visible): met by claude/w10-orders-beneath of wave 10, which takes `LeftVisible` out before a first case is signed. The same rule elsewhere, where the branch changes nothing of what is published: `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `tool/case-checker` `nht6agymd`; `slice/review-copies` `nzp6r9we3` (only an import moved there).
- `slice/contradiction`, all of its own job in wave 9 (only where types come from, and the alarm, changed here): `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n2atpcpzj`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`, `nwaqt42ed`, `necg8rna7`, `n5xvwpzyh`, `nrhpegsbs`.
- `slice/import` (`npf3wx2xw`, `nwyam7e8z`, `nz2svs4qt`, `nmee9kmve`, `n202ymrgg`, `n2t864z4d`, `ndy6ma76z`) and `slice/steps` (`nddaazns5`): exports, editions and dockets, for their own jobs; one line of tests or types changed here.
- Beneath the family, each a flaw of its owner with its own job, which no code here makes better or worse: `intake/acquisition` `n49q578sx`; `substrate/norms` `n9b2p9a74` (a read that `slice/follow-readings` needs); `substrate/analysis` `n2wrjj1pq` (its method for totals), `nvabg0vgc` and `substrate/time` `n4ekap81t` (where the documents behind a calculation aren't all told, the family says so and claims no letter).
- Raised since, each on code this branch neither changes nor calls anew: `intake/capture` `ndjebgje8`, `slice/operations` `nek537473` and `slice/follow-readings` `ne2em9a9w` (when a change at a source is told); `intake/review` `nqykt2xjb` (the cost of asking for later states); `kernel/record` `ng382tvjs` (a read it lacks); `substrate/money-sums` `nhxxe6ccj` (one rule worked out twice); `slice/sweeps` `nfzy8p2n2` (item 808 and 809's wording of what a sweep skips).
- Packages that only `app/plane` and `edge/words` use, and that this branch doesn't touch: `slice/public-read` `nkj0kn8ec`; `slice/following` `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `n40ecwjhq`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/export` `n7gkjtvqd`; `slice/network` `nhznt452y`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `slice/action` `nrc1mh7ag`, `nneeqyyyj`; `slice/determinations` `np71q4whx`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/projects` `njmekaycm`, `ndqwb1yt1`.

## Left open

- `slice/citing`, `armCiting` and `handBack`: `slice/projects` and `slice/contradiction` call them at their own jobs. Until wave 9, a question whose candidate was concluded elsewhere can only be set aside.
- Nobody yet registers what work serves, nor tells drawings to come: `slice/project-stances` has its own wave.
- Questions for Bob: none is open. `qp3e3yy3j` is answered as recommended (item 799) and built so.
- Known faults: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoGYMVF2A8QHhPiWjN
