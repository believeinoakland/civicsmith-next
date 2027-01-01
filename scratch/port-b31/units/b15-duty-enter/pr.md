# A member enters what a rule asks of an office (1253)

Unit 5d of like cases, step 3, by `docs/engineering/slices/port/owed/like-cases-duties.md`. It stands on claude/sm-b15-joint-low (1287), which lands first. Only `ui/subjects` and `edge/words` change.

**What a member gets.** The page of an office or a body lists its obligations beside its powers: what each asks, by which rule, and whether that is in force. Each leads to the times it falls due. Under the list a member enters one: the rule and its part, the words that ask it, what has to be done, what kind of event sets it off, and by when. Its page then opens, where limits for an amount can be stated.

## 1253, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **Entering says only what a rule asks, from its words and its passage.** The form asks nothing of whether it was done, and says so. What a rule forbids can't be entered, and the form says that too; a prohibition held from elsewhere is listed and marked as one. *Why:* Bob's rule of 27 December 2026 that no member claims that anybody broke a rule. *Cost:* a rule that forbids something is held as a rule alone.
2. **Whose day it is goes by the kind of the rule, and isn't asked.** A statute, a regulation, an ordinance and an order set it as law's; a policy and a commitment as the body's own. A standard's day is neither, so under a standard the form takes only a deadline rule of the places, and says to choose the law or the policy that makes the office follow it. *Why:* `f1g411`, `fgdedr`. *Cost:* where a law sets the day for something that a policy asks, the law is chosen as the rule, or a deadline rule of the places.
3. **By when is one of four:** the same day; so many days after; so many business days after; a deadline rule of the team's places. *Cost:* months, hours and a time before the event are entered only where the places list the rule. The form says so.
4. **One kind of event, always concerning whom the page is of.** *Cost:* a rule that names two is entered twice, and one that asks it of only some events of the kind, for another reason than their amount, isn't entered: the form says so.
5. **The form says beforehand what follows:** events of the past year count too, and one whose due day has passed reads "Overdue" until a member says what met it, which is a question and no breach; and, where the office's closed days aren't known, nothing by calendar days ever reads "Overdue", and business days give no due date.
6. **The list tells no state,** and doesn't show what was withdrawn. What rests on no rule says what it rests on: a recommendation, a clause, practice or a dependency (`0r5d1h`). *Why:* each state is a read of its own. *Cost:* one more press.
7. **A power and a duty are entered by one piece of code** (`person-rule.ts`) as far as they are alike.

**Where the drawing was corrected.** The list's sentence names reports and contracts too, since it holds those. "Each reads overdue" was untrue of times not yet due, or that can't be told, so the sentence is of those whose due day has passed. What the closed days mean is said, as the page of the unit asks since step 2. No canon entry contradicts the rest.

**Not there:** a repeating date, a contract's clause, an exception; the reason, the table and the measures of a duty (step 4).

## For the canon (Arch)

- `27322k`: "Enter an obligation, of an office or a body" is built. It shows what is asked of them and by which rule, or that it rests on a recommendation, a clause, practice or a dependency, and marks a prohibition as one. It never says whether it was done. What a rule forbids isn't entered there.

**Beside claude/sm-b15-comparison.** Both change `person-powers.ts` (there `askPowers`, here the form and the imports) and add words and cases. Whichever is second merges.

**Seen and run.** `pnpm check` of `ui/subjects` and `edge/words` passes, with two new cases. The page was looked at in Chromium at 1280 and 390 pixels, over made-up answers and not over the running program: a duty entered by a law in business days, and one by a policy with a deadline rule of the places, with the keyboard for all but reaching the form. No page threw or was wider than the screen.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
