flaw, on `slice/norm-answers` (rule: for whom an answer counts). Not raised: for the coordinator, with Port.

**A repeal that only a paper limited to another project shows turns the project's own outcome to undetermined, for everybody.**

The contract says that what doesn't count in a project counts for nothing there, and that nothing says so. But where a norm that is limited to another project repeals the rule, the outcome in the first project goes from "followed" to "undetermined" at once: whether the rule was in force, bound the office or was overridden all read `rule_untold`. Civicsmith's statement in a letter then reads otherwise ("Whether the rule was in force on the day of the act isn't known"), the letter can't be approved (`statement_not_current`), and a packet about that determination reads as moved. All of that is told to members who may not see the paper, who learn that something was brought in elsewhere that ends the rule.

Why: `aloneOn` (src/list.ts) asks `versionInForce` of `substrate/norms`, which leaves out of what doesn't count only what took a vote back. A repeal that doesn't count here still ends the version there. `endHere`, which does leave it out, is asked next, finds no end, and the answer is `null`, not known.

To mend: let `versionInForce` leave out the relations that `uncounted` names, as `endOn` does (`isLeftOut`, src/inforce.ts), and give it those of `endHere`. The rule would then read in force here, as it does to `isRuleToldOtherwise`.

Found by a run (`look-hidden-repeal.txt` beside this has the outcome before and after) and by reading.
