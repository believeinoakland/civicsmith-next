**A letter can say that a rule was not followed once a case of the team states the same** (unit 9b, part 3 of 3; Bob's item 1107, with 1114; canon `jehzrp`, `7tkt9r`, `1vvs96`, `d738cc`). Until now nothing told which rules the cases state, so no letter said it at all.

**What changes for a member**
- An action can carry Civicsmith's statement that a rule was not followed, and its letter can give it whole, once a case states that of the same act, the same rule and the same part of it. Until then the letter gives the facts, the rule's own words and what is asked for, as before.
- Two kinds of case serve: one that the team has published, whichever project's, by its newest edition, unless that is withdrawn; and one of the same project that is checked and held.
- A case held in another project doesn't serve, and nobody is told of it.
- Where a held case's check falls, an edition is withdrawn, or a new edition leaves the rule out, an approved letter not sent yet is no longer given out. A letter already sent stays.
- Who sees a project without taking part in it (an administrator who hasn't joined, or whom a published case let in) isn't told by a letter that a case is held, nor that none is: of a statement that no published case states, and of its approved file not sent yet, the letter's page says that it is withheld.

**How.** `slice/case-preparation` has `rulesInCases`: every outcome of a rule that those cases state, each with its part and the case it stands in. `app/plane` gives it to `slice/action-keeping` as `cases`. The rest was built in part 2.

**Decided here** (technical, under Bob's delegation; his to overturn)
1. *Asking writes nothing.* A held case of which this very look finds that its check fell states nothing, though the fall is written down only at the next look at the case. *Tradeoff:* where what changed is put back before anybody looks, the letter is given out again, as a determination on that case would read again.
2. *Where the newest edition is withdrawn, an earlier one doesn't take its place.* *Tradeoff:* the owners publish again, or hold a case, before the letter goes.
3. *A rule that a case names as left out, or states without an outcome, doesn't count.*
4. *Each held case that names the rule is looked at anew* as a letter is read. *Tradeoff:* some time at each reading, only for cases with that rule in their text. A page asks it once for each statement, not at each part of the page.
5. *A letter tells of a held case only to who takes part in the project*, as the list of prepared cases does (`b3sx20`). *Tradeoff:* an administrator who hasn't joined reads an approved letter that rests on a held case only once it is sent, or its case is published.

**Not in it: another team's accepted case.** It serves no letter yet. Item 1157 has a case say exactly which act it speaks of, and its unit, [`act-named`](https://github.com/believeinoakland/civicsmith-next/blob/main/docs/engineering/slices/port/owed/act-named.md), builds by which details such a case serves. This unit doesn't wait for it.

**For the canon:** nothing to fold. `jehzrp` says already which cases serve. In the entry of `slice/case-preparation` (`4jh774`), if it lists what the package gives: "which outcomes of a rule the team's published and held cases state".

**Tests.** One, on a real case: held, published, a next edition without the rule, one with it, withdrawn. Its rule reads "undetermined"; that only "not followed" lets a letter say so, and that the letter then does, is shown by the tests of `slice/action` and `slice/filings`. One of the latter now shows what a member outside the project is told. No test walks a whole letter through the program.

## Must act

- `slice/case-preparation` `rulesInCases`, `RuleInCase` -> none: new; `app/plane` gives it to `slice/action-keeping` as `cases` in the same pull request.
- `slice/case-preparation` * -> none: a comment alone.
- `slice/filings` `StatementPlaced` -> none: its form is as it was; to a call that takes no part in the project a held case is as none, and `withheld` says so.
- `slice/filings` * -> none: a comment alone.

Closes at its merge: `n4zkw1tmp` (`slice/filings`, what becomes of a letter already sent) and, as already built, `nzmv3xt6x`, `ng1kxg91w`, `nfkypr97z`, `ngp7hsxsf` (words that say a rule was broken are refused in a letter), `nr1973jt3`, `ntzfg23r8` (a part is told by its key), `nfqjcyehn` (a rule left out).

Stay open, for unit `act-named`: the flaws `ndmzyet1e` (`slice/filings`) and `nzxf2swfj` (`slice/action-keeping`), which this doesn't touch; and `n0fpcbh05`, `nsjr4jfvt`, `n52ed6agt`, `nend0qhcz` on `jehzrp`, whose newest text says when another team's case serves.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
