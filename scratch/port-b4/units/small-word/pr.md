Mends the notice `n58n2vqn6` (`slice/case-checks`), all three of its cases. This pull request closes no notice by itself.

**What was wrong.** What one sender sends to a case's docket one after another is looked at together, so that a standard that is sold doesn't go in chapters. Where a file of theirs that is public there can't be opened any more, a member's word is asked for on the others. An older word was told from a new one only by the time at which that file closed. So an older word could still answer, and a last part go out with nobody asked:

1. a file that was purged gives no time;
2. nor does a page or an archive that is held for one of its parts alone;
3. a word given later on the same files for another docket, or for the bytes of one file alone, passed for one given here.

Item 937 has a word on a set of files speak for that set alone.

**What changed.** The files that nobody can open belong to what a word is given for. `slice/case-checks` makes a mark of them, the docket shows it with the look, the member gives it back with the word, and `slice/renditions` keeps it and asks for it again. No time is asked for, and `closedAt` is gone. So the same three cases are asked once, and that answer holds.

**How it was checked.** In `documents.cases.ts` of `slice/case-checks`, the row on what was expunged now goes on: a word given afterwards on the file alone doesn't answer, one given with the mark does; and after another file was purged a member is asked once more, and then answers. It fails where the mark isn't asked for. A row of `slice/docket` has the mark shown with the look. A page or archive held for one of its parts has no row of its own: whether a file can be opened is asked of `soldTextAskable` for it as for the others. `pnpm check` passes for `slice/renditions`, `slice/docket`, `slice/docket-signing`, `slice/case-checks` and `edge/words`.

**Decided.**

- The mark is a digest of the ids of the files that can't be opened. Ids are drawn at random, so it tells nothing of what a file held.
- The member's word carries the mark. Turned down: letting no word answer where no time can be told, since where every other file is closed no word ever could, and the response would wait for good.
- *Tradeoff:* a word given on one file alone, `none` too, no longer answers beside a file that is closed: a member looks once more, as they do beside one that is open.
- *Tradeoff:* the mark is taken as it is given; a wrong one makes a word that answers for nothing.

**Contract changes.** `slice/renditions`: `soldTextSaid`, `saySoldText` and `soldTextWords` take `lacking`, `null` for nothing; `SoldTextGiven` is new; the table `sold_text_word` has a column for it, in its first step, since nothing is installed. `slice/docket`: `FilingShown` has `lookLacking`, and `lacking` of `SoldTextKnown` is the mark and no longer a yes or no. Nobody else must act; no screen gives such a word yet, and one that will passes `lookLacking` on (`docs/engineering/slices/port/owed/sm-b4-word.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedpBCJyzLgpHHJ36Bo
