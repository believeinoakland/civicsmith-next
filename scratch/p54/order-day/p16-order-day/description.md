## What it does

A day that a law or an order states itself can now be asked, answered and held as one that law sets. Until now it could only be held as "the body's own commitment", and was told so (`n5jmgdzwd`, `n1f8brdc2`; harvest map §6 item 533).

- **Whose a stated day is.** `found/civil-time` answers a stated date with `statedBy`: `law`, `report`, `contract`, `body` or `team`. A law's or an order's day is of the kind `rule` with `lawSet` true, and carries its citation; nothing is counted for it, and no calendar is read. A day that a report recommends or a contract states is a `commitment` with `lawSet` false, told as the report's or the contract's. The four kinds of `f1g411` stay four.
- **`lawSet` is worked out in one place**, `setBy` of `found/civil-time`. `substrate/calendar`, `substrate/obligations` and `Derivation` take it from there.
- **What must state it.** `substrate/obligations` takes a day as law's only where a held law or order states it: the duty's source, or one named beside it (`norm`), as where a law makes a contract's deadline a legal one (`008vds`). It takes one as a report's only of a duty whose source is a recommendation, and as a contract's only of one whose source is a clause. Anything else is refused `stated_day_refused`.
- **On screen**, "How this date was worked out" tells whose a stated day is by `edge/words`' words for `StatedBy`. No new choice or act is offered yet.
- **Mended on the way:** a dependency's lead given as `{ amount, count }` was refused `amount_held`; a test holds it.

## How it was checked

- A blind check found six things, all mended before landing.
- `pnpm check` of the five changed packages passed. After main was merged in, without a conflict, it passed again for the three that both sides changed (`edge/words`, `substrate/obligations`, `ui/subjects`). `ci` runs the rest.
- The five key lists are current. No screen was walked on a deployment.

## Contract changes, and who must act

- `found/civil-time`: `StatedBy`, `DueSetBy` and `setBy` are new; `DueQuery`, `StatedTrace` and `DueAnswer` changed; the comment of `due`.
- `substrate/calendar`: `DueAsk`, `NothingOwed`; the comments of `dueDate`, `proposeDeadline`, `factsDue`.
- `substrate/obligations`: `DueBasis`, `Derivation` (`statedBy`), and `StatedDayRefused` on declare, revise, accept and propose.

Must act, each said in full in `docs/engineering/slices/port/owed/p16-order-day.md`:

- `ui/subjects`: bring back "Hold an order as an obligation", now that such a day can be held truly; offer the three new choices on How this date was worked out; leave out the old words that guessed whose a day is.
- `slice/action`: mend the comments of `ClockBasis` and `ClockAsked`, which are untrue of a day that a law or an order states, and say what `stateClock` asks before it takes a day as law's.
- Nobody else: what is counted is answered as before. `canon merged --dry-run` raises exactly these four notices.

## For harvest map §6

**A day that a law or an order states is held as law's, and every stated day is told as whose it is** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) *Reading* of `f1g411`: `law` means a law or an order, so a statute's own stated day is held so too. (2) Under law's, a held statute, regulation, ordinance, or court's or agency's norm must state the day: the source, or one that is named. *Tradeoff:* that the cited passage states the day is the member's word, as of every citation; and a norm still proposed can't be named, only be the source. (3) The calendar holds no source of a duty, so it takes the asker's word, and says so. *Tradeoff:* each package that holds a duty or a clock must judge it. (4) A proposal resting on a proposed norm is judged by the kind proposed, and again by the norm when it is taken up. (5) In `DueAsk` law's day is given as `anchor`, as every rule's is. *Tradeoff:* one name for two things, for no change in `slice/following`. (6) `statedBy` is absent from what is counted, so those answers are as they were. (7) A stated date of `null` is the trigger's own: put off, it is undetermined, where a date stated beside it stands. (8) A law no longer in force changes neither the day nor `lawSet`; whether it is in force is told beside it.

## Left open

- **For Bob, in the viewer:** `qf4q7t6zg`, on `f1g411`. Decided meanwhile under item 494 as recommended there; if he agrees, the wording to fold is in the page of what is owed.
- "Hold an order as an obligation" isn't offered yet, nor are the three new choices: `ui/subjects`, above.

## Known faults

None in what this pull request changes.

## Notices

**Met by this pull request:** `n5jmgdzwd` (`found/civil-time`) and `n1f8brdc2` (`substrate/obligations`).

**Landed past, under item 533:**

@@PAST@@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
