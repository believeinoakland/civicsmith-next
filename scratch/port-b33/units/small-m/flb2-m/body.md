When an act may have moved an event's date, `substrate/time` works out whether it did, and for which readers. That work doubled with every different limit (set of projects) among the event's papers, so an act on an event with some twenty of them might never end. Now it doesn't. Every answer is as it was. Closes the flaw notice `nea9st6mn`.

## What it does

- **Readers are found, not tried.** `readersToJudge` (new, `src/readers.ts`) goes through what a reader may see first in each list that a date is read from. For each it gives the reader who is let in by the limits of that alone. `movedSince` judges only these, by the same rules as before (`src/day-moves.ts`, where `givenFrom` was only taken out of `readBy`).
- **Merges, splits and put-offs.** Of the statuses before one that put an event off, each is taken once as the last one read, and no set of them is tried. A reader is gone into further only where what the event gives may have moved.
- **What is kept with a cascade** (`moved_for`) leaves out a list of documents that holds all of another. Whoever sees all of it sees all of the other, so the same people are told. Rows kept before need no change.

## How it was checked

- **Old and new code compared** by scripts on made-up events, about 125,000 over the versions of this change. Of these about 70,000 were run on the final code, 3,300 of them made only by what acts do (merges, splits, restated sources, purges). The answers were equal: for anybody, for the caller, and for whom it is told to later, once lists that hold another whole are left out.
- **Measured.** A chain of merges that took 4 s at 16, and hadn't ended after 60 s at 20, takes 48 ms at 40. Put-offs and new days in turn, 60 papers: 1.2 s, where an earlier version of this change took 39 s. The slowest shape timed, 80 papers on two documents each, takes 1.6 s.
- **A blind check** read the first version. Its two findings (merges doubled the work again; steep growth with put-offs) are mended in 217b078da, which rewrote most of `src/readers.ts`. Whoever landed it read that commit through as its second reader, found nothing wrong, and ran nothing more.
- `pnpm check packages/substrate/time` passed on that commit. `main` (to #914) was merged in without a conflict and changed nothing in this package, so nothing was run again. `ci` runs the rest.
- **One existing case is changed:** of its 24 put-offs, 20 are now limited to different projects. No new case, since no promise was broken, only the cost.

## Contract changes, and who must act

None: no item of the contract changed. Must act: none.

## Decisions, as the text of a harvest map §6 item

**Whether an event's day moved is judged for each reader there can be, not for each set of limits** (decided by the session under Bob's delegation, items 208 and 243; none of it Bob's words).

(1) A date is read from the first thing a reader sees in each of a few lists. So it is enough to judge, for each such first thing, the reader let in by its limits and no others: a fuller reader who comes to the same reads the same. (2) *Reading:* to be told of a move later, seeing all the documents of one reader it moved for is enough, so a list that holds all of another adds nobody and isn't kept. *Tradeoff:* the rows no longer show each reader apart; nothing asks for that. (3) The work grows with a power of what an event holds, and is never doubled by a limit or a merge. *Tradeoff:* the power is high in the worst case that can be written down; the shapes timed, up to 80 papers, stay under 2 s. (4) It rests on what every act keeps to today: in an event's list, after a status comes first what that status itself keeps. A list that broke this would still be answered rightly, but the work would double again. *Tradeoff:* a new act must keep to it, which the package's CLAUDE.md says.

Nothing to fold.

## Left open

- An event with far more papers than the 80 timed was not measured.

No known fault. No question for Bob.

## Notices

Met: `nea9st6mn`.

Open on packages that `substrate/time` uses, and not touched here (item 533). Each stays with its own package's work:

- `nnkv475yw` (`substrate/entities`, `SchemeIdentifier`): that package keeps what it read from an expunged document. This change is only about how a move is judged.
- `np0cg8nfd` (`substrate/entities`, `vkn739`): a telephone number written just as a figure stays readable until a member covers it. No such words are read here.
- `n81025sf8` (`found/jurisdictions`, `Profile`): facts of the profiles don't say whose body they are for. No such fact is read here.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
