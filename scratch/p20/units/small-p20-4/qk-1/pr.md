Mends the flaw `nhz76abt1`, and closes that notice and no other. When a member acted on evidence limited to a project, everything that rests on the question was flagged, and members who may not see that evidence were told that the question had moved, and when.

## What it does

- `slice/question-keeping` keeps the legs or subject documents each act was on (the table `act_on`), with the instant the record gave its cascade. Two new items answer by sight, at each reading: `movesSeen` for a cascade over a question, `linesSeen` for the lines of its history. An act is told to whoever sees one of the things it was on; an act on the question itself, to whoever sees the question. What is released later is told then.
- An instant at which no act on the question set a cascade off, such as that of a replay in another scope, is `withheld` from everybody.
- The like, in the same package: lines of a grouping and of a subject tied or untied named nothing to be judged by, and the stamp `Seen` moved with a withheld leg or subject.
- `slice/question-reading` acts on both at once, so that the leak closes with this merge: `flagOf` answers such an event as not `seen`, with no leg; the history, the live account's author and instant, and the reader of marks leave such acts out; and the page tells who last grouped the legs only from acts the member may see. It passes `movesSeen` on for the packages above.

## How it was checked

- `pnpm check packages/slice/question-keeping` and `pnpm check packages/slice/question-reading` passed. The last commit after them lays out three comments again.
- New cases: two in the keeper (the flag, lines and stamp of acts on withheld things, a replay's instant among them; one visible thing among several, and a later release), and one in the reader (flag, history, page, account and marks, for a member who sees the document and one who doesn't).
- The keeper's change had a blind check. Its findings on a replay's instant, `HeldQuestion.structure` and `Seen` are mended; the fourth, that an expunging is told to all who see the question, is what `d5kpaf` asks, and `linesSeen` now says so.

## Contract changes, and who must act

- `slice/question-keeping`: new `linesSeen` and `movesSeen`; comments of `Seen`, `HeldQuestion`, `QuestionChanged`, `ActSaid`, `actsHeld` and `heldFlag`. `slice/question-reading` acts here; `slice/citing` and `slice/inquiry` have nothing to do.
- `slice/question-reading`: new `movesSeen`; comments of `FlagEvent`, `questionHistory` and `QuestionShown`. Nobody on `main` has to act.
- No existing type or signature changed. `canon merged --dry-run`: the merge raises no contract notice.
- On branches that no notice reaches, `slice/project-stances` and `slice/reevaluation` have work, in `docs/engineering/slices/port/owed/qk-1.md`.

## Technical decisions (text for a harvest map §6 item)

**An act on evidence that only some members may see is told to them alone** (26 December 2026; the session's, under item 533; the flaw `nhz76abt1`). By `m3nb22` and `aqdamk` nobody learns that something they may not see moved. The notice recommended that such an act set off no cascade. That isn't built: the causes `slice/reevaluation` works out don't cover every such act, so those who may see it would lose the event. The cascade stays, and who is told is worked out at each reading. (1) What is kept is the things an act was on, not their limits, since a limit kept wouldn't follow a release; the cost is some rows for each act and sight worked out at each reading. (2) An act on several things is told to whoever sees one; one that says only how the legs belong together is on every live leg (a reading). (3) Several acts on one question at one instant are one event, told to whoever sees one of them. (4) A flag that a replay sets in another scope has the replay's instant. Whoever replays keeps the cascade's own beside it, rather than have `kernel/record` carry it, which would change a kernel contract for one user. (5) Who last grouped the legs is told by the newest such act the member may see. Whether they are grouped at all stays part of the strength, which is one answer for everybody (a reading of the contract of `slice/question-reading`).

## Left open

Nothing on `main`. The work of the two unmerged branches above is on the unit's page. No question was raised for Bob: `m3nb22`, `s801ga`, `aqdamk` and `d5kpaf` settle it. No fault is known.

## Open notices it lands past

Each was read. None is on a package this branch changes, and none can be met here:

- `nv96jkexf` (`slice/case-document`): in which words a case states a side of a contradiction.
- `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` (`slice/case-facts`): the changed requirements on home addresses and phone numbers in what is published.
- `n344h1a9j` (`slice/content`): an item for the file of an observation.
- `n6pntc9rk`, `nn4vka7ja` (`substrate/analysis`): a calculation's readings of identifiers, and why its documents aren't whole.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
