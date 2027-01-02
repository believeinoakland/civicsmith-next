# The powers of an office, and what its documents say of each act that used one (1241)

Units 5a and 5b of like cases, by the drawing in `docs/engineering/slices/port/owed/like-cases-screens.md`. It stands on claude/sm-b14-joint, which lands first. Closes `npdj8k7mc`.

**What a member gets.** An office's or a body's page lists its powers, and a member enters one there: by which rule, in the rule's words, and what it lets them decide. Each power has its own page, `/app/power/<id>`, with the acts that used it. Of each act it shows what documents say the office decided and why, in their words, and whose document that is. It keeps apart an act that nobody looked at from one whose document states no reason. A member states there what a document says, or that it says nothing; withdraws a statement; says that an act used the power, or didn't; and withdraws the power.

**Beneath.**
- `substrate/obligations`: a power never falls due. `triggersOf`, `instancesOf`, `ofEvent`, `givenNow` and `amongEvents` all give nothing for one, so none is listed or recorded as overdue. Of a duty that a revision made a power, what was recorded is no live deadline any more. Nor does it stay in the feed of what came overdue (`overdueNoticed`); and a power in a matter no longer keeps `everyDutyMet` from saying that its duties are all met.
- `substrate/like-cases`: `ToldBy.ofActs` says whether a calculation, or one it takes in, rests on a frozen table of acts; a table that can't be read counts as one. The look `what_calculation_tells` answers the same to a page. No screen asks it yet.
- `edge/words`: the vocabulary `acts-table` for the columns of a frozen table and the codes in them. "Enter", "Withdraw" and "Say whether this used a power" are worded so that they are true of a power too.

## 1241, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **A power has a page of its own; How this date was worked out only leads to it.** *Why:* nothing falls due under a power. *Cost:* one more address, whose id is an obligation's.
2. **An act that isn't there and one that isn't for this member's eyes read alike:** "This act can't be shown." The empty list says "No act that you can see is linked to this power", and the office's page the same of powers. *Why:* `8vc2p7`. *Cost:* a member isn't told which it is.
3. **Twenty acts on a page, where the drawing had 25.** *Why:* twenty events are told apart at once by what they concerned, and the rest would be named by kind and day alone (`s4een1`). *Cost:* one more page now and then.
4. **"Nobody looked" is shown by its own mark,** where the drawing had words of its own. *Why:* `cbck84` has it visibly apart from Undetermined, on every screen alike. *Cost:* none seen.
5. **A document is said to state none only where it is cited for the act;** otherwise the page says to cite it first. *Why:* `0qkhff`, and the act refuses any other. *Cost:* one step more for a member who read another document.
6. **The part of the rule is chosen among those the record holds, or left open.** *Why:* a typed one would mostly be refused. *Cost:* a part that isn't held is named only by the words copied.
7. **What a member chooses of a decision is what the office did with the case** (granted, denied, imposed), beside the document's words, and the form says that this tells nothing of whether a rule was followed. No form asks whether a rule was followed, and none words a breach.

**Not there:** no page freezes a table of acts or compares them (5c, whose gate comes first); duties (5d); the assistant (5e).

**Seen and run.** The pages were looked at in Chromium at 1280 and 390 pixels, over made-up answers and not over the running program. No page threw or was wider than the screen, and closing a form leaves the keyboard on the button that opened it. The tests of `ui/subjects`, `edge/words`, `ui/interface`, `substrate/obligation-forms`, `substrate/obligations` and `substrate/like-cases` pass. `app/plane` has one name added to a list; it was type-checked and its tests weren't run here. The first reader opened, with the keyboard alone, entering a commission's power with a rule chosen, saying that a document states none, and withdrawing, at both widths; a refused form keeps what was typed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
