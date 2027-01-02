# A duty may cover only the acts whose amount lies within limits

Unit 2 of "like cases" (item 1213): "every contract over $50,000" can be said of a duty, and an award below it sets nothing running.

## What changed

- `substrate/obligation-forms`: a trigger by an event may hold a condition: a lower limit, an upper one or both, each a money fact, and which amount counts by kind, phase and stage. `conditionStands` alone judges how an event lies to it. The forms of a list of occurrences moved here from `substrate/obligations`, which passes them on.
- `substrate/obligations`: an event outside the limits is no occurrence and is listed apart with its amount and its match (`Occurrences.outside`); `occurrenceAt` refuses it and says why, and nobody can match to it. One whose amount can't be told is `undetermined`, with one of four new reasons, whatever a member matched to it.
- What is recorded: one that comes to lie outside is recorded once as `discharged`, told once, and is no live deadline; it is recorded anew once it is within again. Each reader is told this by the amounts that they see.
- `heldUses` can be asked by power. `slice/plans`: a phase that waits for a duty's first occurrence isn't started by one whose amount isn't known.

It is in two steps to be read apart: the forms, the derivation and the reads; then the recording (`recordPart`, `src/whom.ts`, `src/rests.ts`).

## Decided (technical, by the session; none of it Bob's words)

1. **The order of judging:** outside; the source not in force on the day; the event canceled; the source ended before the due date; the amount can't be told; the rest. An occurrence undetermined by its amount so reads `discharged` once its source ended, since nothing is owed either way, but not where what met it was in time.
2. **Who is told is kept beside what a change rests on (`Rests.told`), for every kind of source.** Before, it stood with the word on a law or an order, so a duty of a clause, a practice, a recommendation or a dependency had nowhere to keep it. Changes recorded before are read as they were.
3. **The documents of the amounts and the limits join the readings for each event apart, after those of the source,** since only four projects are told apart. *Tradeoff:* past four projects somebody may be told otherwise than they read now, never by a document they can't see.
4. **A recorded change says how its event lay (`derivation.heldAgainst`: the facts and `within`, `outside` or `undetermined`).** Whoever doesn't see every fact behind it is told how the event lies by those they see.
5. **A state that turns on an amount alone rests on no match.** Else a match to a hidden event would hide the change from a member, whose deadline would stand. Where the source ended and what met it in time alone keeps it open, the change does rest on that match, and goes to whoever sees it: else "undetermined" would hint at a hidden match. *Tradeoff:* the change doesn't name the match; the occurrence does.
6. **A limit whose figure has several states is passed only where each state says so;** else `amount_unsettled`. `substrate/money` says of itself that it never tells which state counts, so there is no current one to take. *Tradeoff:* a limit that was corrected leaves the amounts between the two figures open until a member withdraws the wrong fact or states the limit again.
7. **`heldAgainst` names the amounts and what adjusts them, not the limits,** which the trigger names.
8. **A kind, phase or stage that is none is `arguments_malformed`,** not a word of its own; a stage that no amount of the kind or phase has is `condition_refused`.
9. **What went for one ground stays where another takes its place** (out of force, then in force but outside): `discharged` stands once, with the first why.
10. **An amount whose event is no occurrence for two different reasons to two readers is recorded an hour apart,** as a source's two grounds are already: a change's key has one row for each state and instant.

11. **`standsOn` answers at once all that must be seen to be told the source's answer for some days, an occurrence's state, or that an event lies outside:** norms, documents, events and the calculation that counted. A money fact of a table and an item of a trigger source stand by their own ids, since their documents aren't told here. For unit 3's tables, which are shown to others later.

## Tradeoffs to know

- A duty with a limit warns of nothing until the amount is recorded; the page has to show those apart.
- Withdrawing the fact of a limit makes every occurrence of its duty undetermined; its words say that the limit has to be stated again.
- An amount from a table whose document is limited reads as not held in everybody's recorded changes, while the duty's page is right: a flaw notice on `factOf` of `substrate/money` asks for that document.

## Contract changes and who must act

`docs/engineering/slices/port/owed/b13-condition.md`: `ui/subjects` (the page and the form; until then a condition is reached by the op alone) `substrate/datasets` (unit 3), `slice/question-reading` and `slice/case-evidence` (a leg on such an occurrence takes the amount in) and `slice/filings` (nothing is said to be withheld from whoever is told why an event lies outside). Nobody else. The refusal `condition_refused`, the reasons and the words are in `edge/words`.

## Canon

Nothing is asked: `gswtca`, `2pb6vf` and the rest stand as folded (item 1057).

## Checks

`pnpm check` of `substrate/obligation-forms`, `substrate/obligations`, `slice/plans` and `edge/words`; the packages that read occurrences type-check. A second reader's mends ran `substrate/obligations` and `edge/words` once more. No case walks more than four projects, a limit's fact that is itself limited, a purge of an amount's document, or an adjustment through the store (its line of the table is tested): these were read in the code.

**Notices closed:** `nqabaj7kx` (`gswtca`: `conditionStands`, `condition.cases.ts`), `nh6zfbtq2` (`2pb6vf`, for this package: `heldUses` by power, `powers.cases.ts`). `n9s40my49` stays for unit 8.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
