# Whether a rule bound an office is judged over all the days of an act, by each law that imposes it

The last part of the flaw notice `n98e54kzd` that lies in `substrate/norm-binding`. Stands on `claude/sm-b17-why-rest` (item 1261), which merges first.

Of an act known only to several days, as to a year, whether a rule bound the office was asked on the first day, the last, and those between on which what the office is part of, or is recorded as outside, may turn. That the rule, or a law that imposes it, went out of force in between was missed. Of two laws that impose it, one through March and the next from July, the rule read as binding all year, so an act in May could be told as "not followed". The other way, a law that imposed it from April to June alone could be missed, and the rule read as firmly asking nothing.

Now `BindingTurnsOn.days` holds the days on which the force of the rule may turn, of each norm that takes it in, and of each law that imposes one, each law by itself. Where two days differ, the answer is undetermined. The form of the contract is unchanged, and so are `slice/norm-answers` and `slice/case-checks`, which ask on these days already.

## Rulings (a session's, none of it Bob's words)

1. **A rule that laws alone impose is asked of the force of each of them.** A gap between two reads undetermined over the act; where the next begins the day after the last one ends, it reads as binding.
   *Tradeoff:* of an act known only to a year, more is undetermined until its day is found.
2. **Every such day is asked with the day before it, by one rule for all of them,** the lines by which an office is part of another included. *Reason:* an adoption gives no day; it only ever begins to hold, and shows at the end of the stretch in which it begins. One made on the last day that a rule stood is found so. *Tradeoff:* a few more days are asked; it changes no answer.
3. **These days are never kept or shown, nor how many there are.** One may tell of what a member may not see. The contract says so now; `slice/determinations` leaves them out of what it pins already.
4. **Answers only become less firm by this, never firmer.**

*Found with it, older than this and raised:* `ntzp06hcb`, that where the section of a law that imposes a rule, or takes it in, was repealed alone, the rule still reads as binding; and, on `Adoption`, that an adoption never ends, though the ordinance that made it was repealed.

`n7jzz2hrq` closes with this. `n98e54kzd` closes once `slice/norm-answers` has its half on main too (`claude/br-every-day`).

## For the canon

Nothing to fold. `ajxk3v`, `m1nrdd` and `m2h4y2` say it already; this makes the code hold to them.

## Tests

New, `packages/substrate/norm-binding/test/force-days.test.ts`: five rules that turn in the year 2024 and one that doesn't, each asked on every day of the year; no answer is given on any day that the days asked don't bring out. Three old expectations of exact days were brought up to date.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
