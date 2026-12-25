The contracts of the pieces that `substrate/organisations` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 4; harvest map §6 items 525, 528, 529, 530 and 532). Documents alone: nothing under `packages/` changes.

## What it does

- **Three pieces, not the two that were drawn.** What the package was asked to promise took it past 90,000 bytes again, so a second cut was needed:
  - `substrate/organisations`: the lines between organizations, offices and people, members' declared ties, sectors, where an office comes from, and what the assistant proposes;
  - `substrate/people`: what is held of a person beside their lines, which is identity claims, person facts, a person as of a date, and the link from a source to a person;
  - `substrate/interest-checks`: the checks, their versions and switches, and what they noticed.
- **New in the contracts:** confirming and correcting an office (`officesAsHeld`, `confirmOffices`, `correctOffice`); that something about a person was removed for good (`linesRemovedOf`, `removedOfPerson`); what was expunged under a litigation hold, for the package that keeps the holds; an inbox item for a member's own tie that matched (`TIE_ITEMS`); what one check found, latest first (`checkNoticedBy`); and types for what the acts take from outside.
- **What is owed**, by whom, and how each piece's code is to be moved: `docs/engineering/slices/port/owed/w4-organisations-contracts.md`.

Sizes in bytes, measured as the papers stand; bound to the code is an estimate:

| Paper | Formatted | Bound |
|---|---|---|
| `substrate-organisations.ts` | 86,482 | 89,890 |
| `substrate-people.ts` | 29,998 | 31,666 |
| `substrate-interest-checks.ts` | 16,784 | 17,528 |

## How it was checked

By script, all 179 items of today's contract stand in exactly one paper: 149 keep their words and 30 changed. A blind check found 13 things, and all are mended. After main was merged in, with no conflict, the three papers were type-checked against main's contracts, with the papers of `substrate/time` and `substrate/calendar`: no error. No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes once a piece lands is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`substrate/organisations` is divided in three, and what is held of a person beside lines is `substrate/people`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Identity claims, person facts and source links go up, since no line's act writes them; ties and proposals stay, since a tie is a line (`h7483f`) and a proposal is taken up in the line's own transaction. *Tradeoff:* organisations needs two checkers still, and whatever is added next cuts it again. (2) `substrate/people` first only passes its items on, so that its four users move before its code. (3) That an office is confirmed is held here and not in `substrate/entities`. *Reading:* to correct an office is to say which it really is (`p8gvwb`). (4) A removal is told at one end alone, and to whoever might have seen the thing. *Reading* of `d5kpaf`. *Tradeoff:* the other person's page says nothing of it. (5) A removed document is judged as it was limited when it went. (6) `linesMark` tells the checks of new lines. *Tradeoff:* any new line makes a whole pass due. (7) A search over lines and people is two looks, each with its own bound. (8) An attestation of ties is for one edition, and commits before the act that calls it. *Tradeoff:* one may stand for an edition that then isn't published.

## Questions for Bob

Both are raised in the viewer, decided as recommended while he is away: `qavfr7w14` on `d5kpaf` (who is told that something was removed for good, and on whose page) and `qkxjbs7xa` on `p8gvwb` (what it means to correct an office).

## Left open

- The size of organisations bound to its code is 110 bytes under 90,000, by estimate. The job that moves it measures.
- `ORDER.md`, `splits/README.md` and `splits/organisations.md` still say two pieces. What changes in each is in the page, for the coordinator, before the first piece is started. So are the canon entries of the two new packages.
- The export class of a table that leaves locked (item 556) isn't built in `kernel/store`. Until it is, the paper of people says what the code does, that a source link never leaves. That is one part of a change across many packages, held by `nrh79ka8y`, and `substrate/people` takes the class once it is there.

## Known faults

None in the papers. Four of `main`, met here, are mended in the papers' words, and each stays until the job that moves its code:

- `n210vpge2`: an expunging under a litigation hold is told to nobody.
- `nb4vpjd8x`: the position of `checkResults` tells what the call may not see.
- `n6tqctckp`: expunging a line opens the identity claim that it hid.
- `n3vszsy56`: `EXPORT_CLASSES` leaves out four kinds of record.

## Notices

None is closed by this pull request. The five open on `substrate/organisations` are those named above.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
