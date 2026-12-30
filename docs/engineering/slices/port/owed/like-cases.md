# Like cases: whether an office treated them alike

From which a port builds it (harvest map §6 item [954](../../../../harvest/rulings/954.md)): before the trial installation; the main chain that it waited for is in, but for what is told of each unit below. Notice `n33c4cax9` (`freezeUses`). Read in the contracts and code of `main` on 27 December 2026, and again on 29 December for units 1, 2, 7 and 9a; nothing was run. Names of new things are proposals.

**What a member gets.** They choose a policy's provision or a power, and a period. They see every act it covers: who decided, on whom, when, the reason given, the outcome. They say what makes two cases alike, and see how often like cases ended alike, out of how many. Then those that ended otherwise, beside all the others: by decider, class, relationship, reason and period. The reading is theirs to write.

**Canon:** `ka8qc0`, `9pqt3j`, `4xbafs` with its eight entries, `s45pxs`, `jxc94a`, `g666ab`, `pkf2st`, `d0epzv`, `fwyep3` (no second engine, no store of discretion), `ygwm1a` (no join on a name), `b0fwqj` ("none held"), `8ghvb1`. **Never:** a score or signal on a person or an organization (`0wghqb`, `y0yphv`); a result that says why (`y30j5f`); a machine that freezes a table (`2pb6vf`).

## What stands, and what is missing

- A use of a power is an event of kind discretion, waiver or assessment that a member linked (`linkUse`, `substrate/obligations`). Its office, day, decider and subject are held; its reason and outcome, and a waiver's terms, nowhere.
- `freezeUses` (`substrate/datasets`) leaves class, reason, outcome and relationship empty (`NOT_LOOKED_FOR`, `src/uses.ts`), and has no column for the provision.
- `substrate/analysis` has the six kinds of measure as names (`USES_KINDS`), without recipes. A grouping is answered by its number of rows alone (`valueOf`, `src/compute.ts`).
- No screen links a use, reads a power or freezes uses. The form of Calculation makes a count, a total and a share.

**Departures aren't uses.** A contract that wasn't posted, though a policy says that every one is, is no use of a power: `linkUse` refuses its event (`not_a_use`), and should. It gets in by the other side of `substrate/obligations`: the provision is held as a duty of the office, each award sets off an occurrence, and `occurrencesFor` answers `met`, `met_late`, `overdue`, `pending`, `discharged` or `undetermined`. So a second freeze takes a duty's occurrences into a table of the same columns, but with a column `state` where the first has `decision`: the two are never one column or one count. **A state never reads "followed" or "not followed".** A match, to an act or to an exception, is a member's, and an overdue occurrence only raises a question (`ssvp3f`); whether a rule was followed the evidence decides and Civicsmith states (`mc3h9x`, items [990](../../../../harvest/rulings/990.md) and [995](../../../../harvest/rulings/995.md)). The table says how many acts have a matching act held, in time or late, and how many none; the rest are counted apart. *Tradeoff:* a share *followed* can be given only over acts of which each has a determination, and so by a slice (unit 6), never by the substrate.

*Two gaps there.* (1) A trigger names a kind of event and an entity, and no condition: "over $50,000" can't be said, so every award would count. (2) A match keeps the member's reason, not the office's.

## What each package must hold, answer or show

| Package (contract, of 100,000 bytes) | What |
|---|---|
| `substrate/office-acts`, new, beneath datasets | **The one holder of what the office said and decided on one act:** of a use (power, event) or an occurrence (obligation, key), the stated reason in the source's words; of a use also what the office decided, called its *decision*, and for a waiver its scope, conditions and expiry, each with its passage. An occurrence takes a reason alone, since a member who wrote its outcome would say whether the rule was followed. A proposal of the assistant whose words the document doesn't hold is refused; a member's are marked. "No reason stated" is a member's word on a document they read, and not the same as nobody having looked. The provision is the obligation's own source, and isn't held twice. The assistant may propose, from a document; a member takes it up. Words from a text kept inside the team go to members alone (`5cajqx`), and expunging takes them |
| `substrate/obligation-forms` (35,627, then 48,369), `substrate/obligations` (96,520, then 94,994, since the forms of a list of occurrences move to the first) | A trigger's condition: an amount from or up to a figure that a money fact states. An event with no amount held gives an occurrence that is `undetermined`; one outside gives none, and is listed apart. Whether the duty's source was in force on the day that sets an occurrence off is judged there already (1089). `heldUses` can be asked by power |
| `substrate/datasets` (95,055; **with what this asks some 106,300, so it is cut first**) | The provision as a column; the four columns filled, `outcome` renamed `decision`; the second freeze. An act on whose day the duty's source is known not to have been in force gives no occurrence (1089): it is taken from the event itself, stands in the table with no state, and is counted apart, as one that the duty asked nothing of. One whose source ended before it was due is an occurrence that reads `discharged` and says so (`derivation.sourceEnded`, item [1141](../../../../harvest/rulings/1141.md)): it is counted apart too, and never with those an exception freed. Where it isn't known whether the source was in force, the occurrence says so beside its state (`derivation.sourceInForce`), and the act is counted apart as such. A table with words kept inside the team is kept so whole. *Class:* one the member picks for the table, by what is held of the subject on that day: kind, sector (`sectorsFor`), locality (`substrate/people`), or a column of a table declared from a captured document, whose rows name the subject by an identifier or a crosswalk (`Resolves`); so also race, ethnicity, sex, age or the like, with "not stated" for the rest (`1q03pn`, `7xt021`); a column that classes persons counts as one of these. *Relationship:* the kinds of line held between the subject and the decider or the office on that day (`linesConcerning`). A duty that no event sets running has no such table. Never a member's declared tie, or who a source is. All that a cell rests on joins what the table is seen by (`Stated`) |
| `substrate/like-cases`, new, above `substrate/analysis` | **Recipes and nothing else:** it makes one for each of the six kinds in the closed grammar, the member has `createCalculation` run it, and it answers a grouping's rows by evaluating it again. *Consistency:* the member names the columns that make cases alike. Of each group, the acts with its commonest outcome are counted; their sum, out of all acts in groups of two or more. A case with no like is counted apart, and how many groups have no commonest outcome stands beside. Over a duty's occurrences it is by their state, group by group, and never called "followed". *The others:* those that ended otherwise, in one group of like cases at a time, by one column, beside all acts of the group, each with its total: over all groups at once the grammar can't say it. A measure over a duty's states stays inside the team |
| `substrate/analysis` (99,097) | Unchanged: it has no room. Were it to answer a grouping's rows itself, its workbooks would go out first |
| `ui/subjects` (6,824) | *Powers and duties of an office,* from its page: what it holds, each act, linking one, stating reason and outcome from a passage. *Compare cases,* on Calculation: choose, freeze, say what makes cases alike, the result, the others. How many acts have no reason looked for stands before any result |
| `slice/case-facts` (79,592), `slice/case-document` (74,949), `ui/published`, `tool/case-checker` | The provision at its version beside the rate (`jxc94a`), "followed" only of acts that Civicsmith states it of, what made cases alike, the grouping's rows with their totals, and what was counted apart. A person in no public role is shown by a stand-in ("applicant 12") unless their act bears on the finding (`q9592d`), and so in the table the case carries, which the checker still computes over. Where the class is race, ethnicity, sex, age or the like, that table lets nobody be recognized by its other columns either: else the case gives the figures alone, and says that the checker can't compute them again (`wg6dga`, `rh116q`; a proposal). A review copy, a filing and a shared export go by the same rule |
| `slice/case-checks` (98,997) | The check of names covers the table (`0pq0q9`), by what the case-facts say. No item may be added there without a cut |

`substrate/time` (94,425), `substrate/organisations` (97,863) and `substrate/norms` (99,900) take nothing new. The two new packages need a key each in the canon.

## Which package implements which rule

For Arch; the other three of the ten rules are on [the other page](held-to.md). The contracts cite each at its items.

| Rule | Package |
|---|---|
| `0qkhff` none stated is a member's word | `substrate/office-acts` |
| `xp48ts` a decision isn't a rule followed | `substrate/office-acts`; `substrate/datasets` and `substrate/like-cases` keep the columns apart |
| `gswtca` limits for an amount | `substrate/obligation-forms`, `substrate/obligations` (unit 2) |
| `af60xm` a duty's table gives states | `substrate/datasets` (unit 3), `substrate/like-cases` |
| `5bxtm2` among acts that have a like | `substrate/like-cases` |
| `75fk2q` states stay inside the team | `substrate/like-cases` says which figures (`whatItTells`); the case's packages (unit 6, not yet drawn) leave them out |
| `xw0xb7` no order of merit | `substrate/like-cases`, `slice/use-counts` |

## Units, in order

1. **What was said and decided:** `substrate/office-acts`, `edge/words`, `app/plane`. *Built by Port B #13, 29 December 2026.* Unit 3 reads it by `saidOfActs`, with the office of each use, and counts reported statements apart from the office's own (by each statement's `said`, since `decided` doesn't tell them apart). Units 4 and 6 tell groups of reasons outside the team only as they tell a column by race or the like (`wg6dga`).
2. **Which acts a provision covers:** `substrate/obligation-forms`, `substrate/obligations`, `edge/words`, and `ui/subjects` where a duty is stated. **Built** but for the screen: [`b13-condition.md`](b13-condition.md).
3. **The tables:** `substrate/datasets`, `substrate/dataset-forms`, `substrate/people`, `edge/words`, `app/plane`. **Built,** and it closes `n33c4cax9`: [`b13-tables.md`](b13-tables.md). The recipes and the screens are units 4 and 5, with the words of the tables' columns and of the codes in them: notice `nk11dd1v5`.
4. **The measures:** `substrate/like-cases`, `edge/words`, `app/plane`. **Built:** [`b14-measures.md`](b14-measures.md). No screen shows one before unit 5, and no case before unit 6.
5. **The screens:** drawn on 29 December 2026: [`like-cases-screens.md`](like-cases-screens.md), in five parts: beneath, the powers, the comparison, then the duties (before 9b) and the assistant. Until the last is built no run proposes what an office said.
6. **The case:** `slice/case-facts`, `slice/case-document`, `slice/case-checks`, `ui/published`, `tool/case-checker`; its words with unit 5. With it, what a document tells of private persons listed by race or the like (below): `slice/renditions`, `slice/case-evidence`, `slice/case-judging`, `slice/review-copies` and `ui/case` besides.

**One order for all, here and on [the other page](held-to.md):** 9a, 7, 2, 1, 3, 4, 5, 8, 9b, 10a, 10b, 6, 11, 12, 13. Of the packages of the rebuild that 8, 9b and 12 waited for, 3b-3, 6b-2 and `slice/assistant` are on `main`. Before 3 comes a cut of `substrate/datasets`, drawn as [the other splits](../../splits/). What can run beside another: 9a and 7 beside 2 and 1; 8 beside 4 and 5, 7 and 5 never together (`ui/subjects`), nor 10a or 10b with 6. 2 goes before 1, whose code asks `heldUses` by power.

Contracts of 1 and 4 are written and read before any code. Those of 1 and 2 are: [`like-cases-units-1-2.md`](../../contracts/like-cases-units-1-2.md); of 3: [`like-cases-units-3-4.md`](../../contracts/like-cases-units-3-4.md); of 4, anew on 29 December: [`like-cases-unit-4.md`](../../contracts/like-cases-unit-4.md).

The contracts of units 1 to 4, and those of 7 to 10, are written and read, on the branch `claude/sm-b13-like`, where units 9 and 10 are cut in two and 13 is added; their entries are folded (items [1057](../../../../harvest/rulings/1057.md) and [1058](../../../../harvest/rulings/1058.md)).

## With what a policy holds

Units 7 to 12, on [the page beside this](held-to.md), follow: a policy holds for the departments of its issuer (item [957](../../../../harvest/rulings/957.md)), and an accepted standard may be compared with (item [959](../../../../harvest/rulings/959.md)). Units 1 and 3 to 5 don't need them. Unit 6 prints what the binding says and tells small numbers as units 9a and 10b do, so these and unit 8 land before it: until then a department that didn't follow the city's policy would be told as compared with a benchmark (`sdy0jj`, `rq3rct`). A finding on uneven use alone is unit 9's.

## Decided

**By Arch** (item [956](../../../../harvest/rulings/956.md)): (a) reason and outcome in a package of their own, `substrate/office-acts`, and the recipes in `substrate/like-cases`; (b) the condition on a trigger, in unit 2; (c) a grouping's rows from the new package, and `substrate/analysis` isn't cut first.

**By Bob** (item [973](../../../../harvest/rulings/973.md)): race, ethnicity, sex, age or the like may be the class, inside the team (`1q03pn`). Outside it they are given only anonymized, as aggregated figures, or both (`wg6dga`). By the session's readings: only where a held, cited document states it of that person (`7cyfr6`), the rest counted as "not stated" (`7xt021`); and outside, under ten as "fewer than ten", with no total beside it from which the number can be worked out (`rh116q`), and an act once in public ([held-to](held-to.md), ruling 17).

**By Bob too** (item [984](../../../../harvest/rulings/984.md)): in the published copy of a document that lists private persons with their race, ethnicity, sex, age or the like, such as the city's list of applicants, what tells who they are is covered, and the race or the like stays, so that the figures can still be checked (`6mfsp9`); since item [1180](../../../../harvest/rulings/1180.md) only where it is material to the case ([`material-trait.md`](material-trait.md)); and since item [1207](../../../../harvest/rulings/1207.md) all of this only where the document wasn't public, so a list that the city published travels with its names. Officials named for what they did stay visible, and a member looks before it goes out. It goes for any case that relies on such a list, not for comparisons alone, and **until it is built a case can be published without it.** A covered copy knows home addresses and telephone numbers only (`HomeDetail`, `slice/case-facts`). What each package adds: the notice `nv1kw2js3`; and `ui/case`, on `main` since, draws the look (`src/case-details.ts`).

## Must act

- `substrate/office-acts` * -> none: the package is new, and nobody reads it yet.
