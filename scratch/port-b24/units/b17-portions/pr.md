# What was done to one portion of a rule is asked of those around it, and an override drops a duty only for whom it binds (1266 step 2, 1272)

Mends the flaw notices `nh6e832yy` (`substrate/norms`) and `n6hv17szk` (`substrate/obligations`). It stands on claude/sm-b17-obligations, claude/sm-b17-binding and claude/sm-b17-why-rest.

**Not to be merged before claude/br-every-day (1268).** Until then `slice/success-records` doesn't name the paper that repealed "5" among what an answer on "5(a)" rests on, though it may be one that mustn't go outside, and `slice/determinations` doesn't pin it. And not before `displacing` of `slice/norm-answers` on that branch goes by `own` of `overridesAt`: it works that out from the overriding norm alone, so an override of "5(a)" would read as a sure displacement of "5".

## Rulings (a session's, under Bob's delegation; none of it Bob's words)

1. **A repeal of "5" ends "5(a)", and a renumbering moves it along.** "5.1" in a law is another section and stays. `inForceTurns` gives the day of that end too: it reads the same ends as the answer, and a case holds it. A part that had been moved elsewhere before the repeal isn't ended by it: it had left, and stays undetermined, naming the move.
2. **An amendment of "5" leaves "5(a)" undetermined.** So does anything done to a part of what is asked, and anything where the numbering doesn't settle it. The answer names the relation (`partChanged`). Such a doubt never makes the days before it firm.
3. **An end that may come with the move of a part isn't firm,** as `pegwa2` has it of the whole. *Tradeoff:* a section repealed on the very day that a part of it is recorded as moved reads undetermined.
4. **A whole rule with a part repealed, amended or overridden:** whoever judges an act or a duty by the whole asks `asRule`, and it is undetermined. Whether the law is in force is unsettled by none of this. *Tradeoff:* a duty recorded under a whole law shows a doubt after any change of one part of it.
5. **An override of a portion displaces what lies within it, and leaves what lies around it undetermined.** `overridesAt` says so by `own`, and takes `null` for the overrides of every portion.
6. **For a duty or a power, an override counts only by a norm that is shown to bind whoever owes.** Recorded as outside it: it counts as none. A member's declared benchmark, nothing recorded, or a doubt: the duty stands, with the doubt beside it. Every override is asked, not the first alone. *Tradeoff:* a duty dropped today by a state law that nobody recorded as imposed on the office comes back, with the doubt.
7. **Who sees a paper that tells whom the override binds is told by it, and nobody else learns of it.** Over several days, those on which the binding may turn are asked too.
8. **A duty whose section was amended after it was repealed hasn't ended,** as was so of the whole.
9. **The pages say why:** a part was changed, with which part; or another rule may have taken its place. No page can yet move a duty to a part that wasn't changed, and the words say so. The pages of a duty, of a power and of an office name the other rule and link to it. Only an answer to somebody who may see that rule names it at all; where its name can't be read, the page says no more than before.
10. **What a duty in force rests on includes what ended an override of its rule** (the event, the later version, or what repealed the overriding section): whoever may not see that still reads the rule as displaced, so a frozen table mustn't show them the row.

The contract of `substrate/norms` has 99670 bytes. Its first commit shortens comments that repeat a name, a signature or a canon line. **The package has to be split before its next item.**

## For the canon

To `pegwa2` and `q8750j`: the texts are in `docs/engineering/slices/port/owed/b17-portions.md`.

## Who must act

The same page. For `slice/norm-answers`, before or with this: its `turnsOf` compares paths letter by letter, so it must take a repeal of "5" for "5(a)"; its `displacing` on claude/br-every-day passes over `own`, and would take an override in doubt by its numbering for a sure one; and it asks a whole rule without `asRule`, as today.

## Tests

New: `portions` (norms), `displaced` (obligations), two cases in `moved` (ui/subjects), one assertion in `force` (obligations). Three old cases of overrides now state whom their order binds.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
