# Like cases: whether an office treated them alike

From which a port builds it (harvest map §6 item [954](../../../../harvest/rulings/954.md)): after the seven packages of the main chain, before the trial installation. Notice `n33c4cax9` (`freezeUses`). Read in the contracts and code of `main` on 27 December 2026; nothing was run. Names of new things are proposals.

**What a member gets.** They choose a policy's provision or a power, and a period. They see every act it covers: who decided, on whom, when, the reason given, the outcome. They say what makes two cases alike, and see how often like cases ended alike, out of how many. Then those that ended otherwise, beside all the others: by decider, class, relationship, reason and period. The reading is theirs to write.

**Canon:** `ka8qc0`, `9pqt3j`, `4xbafs` with its eight entries, `s45pxs`, `jxc94a`, `g666ab`, `pkf2st`, `d0epzv`, `fwyep3` (no second engine, no store of discretion), `ygwm1a` (no join on a name), `b0fwqj` ("none held"), `8ghvb1`. **Never:** a score or signal on a person or an organization (`0wghqb`, `y0yphv`); a result that says why (`y30j5f`); a machine that freezes a table (`2pb6vf`).

## What stands, and what is missing

- A use of a power is an event of kind discretion, waiver or assessment that a member linked (`linkUse`, `substrate/obligations`). Its office, day, decider and subject are held; its reason and outcome, and a waiver's terms, nowhere.
- `freezeUses` (`substrate/datasets`) leaves class, reason, outcome and relationship empty (`NOT_LOOKED_FOR`, `src/uses.ts`), and has no column for the provision.
- `substrate/analysis` has the six kinds of measure as names (`USES_KINDS`), without recipes. A grouping is answered by its number of rows alone (`valueOf`, `src/compute.ts`).
- No screen links a use, reads a power or freezes uses. The form of Calculation makes a count, a total and a share.

**Departures aren't uses.** A contract that wasn't posted, though a policy says that every one is, is no use of a power: `linkUse` refuses its event (`not_a_use`), and should. It gets in by the other side of `substrate/obligations`: the provision is held as a duty of the office, each award sets off an occurrence, and `occurrencesFor` answers `met`, `met_late`, `overdue`, `pending`, `discharged` or `undetermined`. So a second freeze takes a duty's occurrences into a table of the same columns, with the state as the outcome. Followed is `met`; not followed, `overdue`, and `met_late` told apart; the rest are counted apart, never as either.

*Two gaps there.* (1) A trigger names a kind of event and an entity, and no condition: "over $50,000" can't be said, so every award would count. (2) A match keeps the member's reason, not the office's.

## What each package must hold, answer or show

| Package (contract, of 100,000 bytes) | What |
|---|---|
| `substrate/office-acts`, new, beneath datasets | **The one holder of what the office said and decided on one act:** of a use (power, event) or an occurrence (obligation, key), the stated reason in the source's words, the outcome, and for a waiver its scope, conditions and expiry, each with its passage. "No reason stated" is a member's word on a document they read, and not the same as nobody having looked. The provision is the obligation's own source, and isn't held twice. The assistant may propose, from a document; a member takes it up. Words from a text kept inside the team go to members alone (`5cajqx`), and expunging takes them |
| `substrate/obligation-forms` (32,324), `substrate/obligations` (83,168) | A trigger's condition: an amount from or up to a figure. An event with no amount held gives an occurrence that is `undetermined` |
| `substrate/datasets` (84,765) | The provision as a column; the four columns filled; the second freeze. *Class:* one the member picks for the table, by what is held of the subject on that day: kind, sector (`sectorsFor`), locality (`substrate/people`), or a column of a table declared from a captured document, whose rows name the subject by an identifier or a crosswalk (`Resolves`); so also race, ethnicity, sex, age or the like, with "not stated" for the rest (`1q03pn`, `7xt021`). *Relationship:* the kinds of line held between the subject and the decider or the office on that day (`linesConcerning`). Never a member's declared tie, or who a source is. All that a cell rests on joins what the table is seen by (`Stated`) |
| `substrate/like-cases`, new, above `substrate/analysis` | **Recipes and nothing else:** it makes one for each of the six kinds in the closed grammar, has `createCalculation` run it, and answers a grouping's rows by evaluating it again. *Consistency:* the member names the columns that make cases alike. Of each group, the acts with its commonest outcome are counted; their sum, out of all acts in groups of two or more. A case with no like is counted apart. Against a mandatory provision it is the share followed, group by group. *The others:* those that ended otherwise, grouped by one column, beside all acts grouped the same way, each with its total. By the grammar as read (`group`, `highest`, `sum`, `ratio`); nobody has run it |
| `substrate/analysis` (99,097) | Unchanged: it has no room. Were it to answer a grouping's rows itself, its workbooks would go out first |
| `ui/subjects` (6,824) | *Powers and duties of an office,* from its page: what it holds, each act, linking one, stating reason and outcome from a passage. *Compare cases,* on Calculation: choose, freeze, say what makes cases alike, the result, the others. How many acts have no reason looked for stands before any result |
| `slice/case-facts` (79,592), `slice/case-document` (74,949), `ui/published`, `tool/case-checker` | The provision at its version beside the rate (`jxc94a`), what made cases alike, the grouping's rows with their totals, and what was counted apart. A person in no public role is shown by a stand-in ("applicant 12") unless their act bears on the finding (`q9592d`), and so in the table the case carries, which the checker still computes over. Where the class is race, ethnicity, sex, age or the like, that table lets nobody be recognized by its other columns either: else the case gives the figures alone, and says that the checker can't compute them again (`wg6dga`, `rh116q`; a proposal). A review copy, a filing and a shared export go by the same rule |
| `slice/case-checks` (98,997) | The check of names covers the table (`0pq0q9`), by what the case-facts say. No item may be added there without a cut |

`substrate/time` (94,425), `substrate/organisations` (97,863) and `substrate/norms` (99,900) take nothing new. The two new packages need a key each in the canon.

## Units, in order

1. **What was said and decided:** `substrate/office-acts`, `edge/words`, `app/plane`.
2. **Which acts a provision covers:** `substrate/obligation-forms`, `substrate/obligations`, `edge/words`, and `ui/subjects` where a duty is stated. **Built** but for the screen: [`b13-condition.md`](b13-condition.md).
3. **The tables:** `substrate/datasets`, `edge/words`, `app/plane`. Closes `n33c4cax9`.
4. **The measures:** `substrate/like-cases`, `edge/words`, `app/plane`.
5. **The screens:** `ui/subjects`, `ui/interface`, `edge/words`.
6. **The case:** `slice/case-facts`, `slice/case-document`, `slice/case-checks`, `ui/published`, `tool/case-checker`; its words with unit 5. With it, what a document tells of private persons listed by race or the like (below): `slice/renditions`, `slice/case-evidence`, `slice/case-judging`, `slice/review-copies` and `ui/case` besides.

**One order for all, here and on [the other page](held-to.md):** 9a, 7, 2, 1, 3, 4, 5, 8, 9b, 10a, 10b, 6, 11, 12, 13. The first seven wait only for the main chain (954); 8 for 3b-3 and 6b-2 of the rebuild; 9b for 3b-3; 10a for 12b; 12 for `slice/assistant`. What can run beside another: 9a and 7 beside 2 and 1; 8 beside 4 and 5, 7 and 5 never together (`ui/subjects`), nor 10a or 10b with 6. 2 goes before 1, whose code asks `heldUses` by power.

The contracts of units 1 to 4, and those of 7 to 10, are written and read, on the branch `claude/sm-b8-like`, where units 9 and 10 are cut in two and 13 is added; their entries are folded (items [1057](../../../../harvest/rulings/1057.md) and [1058](../../../../harvest/rulings/1058.md)).

## With what a policy holds

Units 7 to 12, on [the page beside this](held-to.md), follow: a policy holds for the departments of its issuer (item [957](../../../../harvest/rulings/957.md)), and an accepted standard may be compared with (item [959](../../../../harvest/rulings/959.md)). Units 1 and 3 to 5 don't need them. Unit 6 prints what the binding says, so unit 8 lands before it: until then a department that didn't follow the city's policy would be told as compared with a benchmark (`sdy0jj`, `rq3rct`). A finding on uneven use alone is unit 9's.

## Decided

**By Arch** (item [956](../../../../harvest/rulings/956.md)): (a) reason and outcome in a package of their own, `substrate/office-acts`, and the recipes in `substrate/like-cases`; (b) the condition on a trigger, in unit 2; (c) a grouping's rows from the new package, and `substrate/analysis` isn't cut first.

**By Bob** (item [973](../../../../harvest/rulings/973.md)): race, ethnicity, sex, age or the like may be the class, inside the team (`1q03pn`). Outside it they are given only anonymized, as aggregated figures, or both (`wg6dga`). By the session's readings: only where a held, cited document states it of that person (`7cyfr6`), the rest counted as "not stated" (`7xt021`); and outside, under ten as "fewer than ten", with no total beside it from which the number can be worked out (`rh116q`).

**By Bob too** (item [984](../../../../harvest/rulings/984.md)): in the published copy of a document that lists private persons with their race, ethnicity, sex, age or the like, such as the city's list of applicants, what tells who they are is covered, and the race or the like stays, so that the figures can still be checked (`6mfsp9`); since item [1180](../../../../harvest/rulings/1180.md) only where it is material to the case ([`material-trait.md`](material-trait.md)); and since item [1207](../../../../harvest/rulings/1207.md) all of this only where the document wasn't public, so a list that the city published travels with its names. Since item [1216](../../../../harvest/rulings/1216.md) one that wasn't public isn't published at all, with names covered or without, so nothing of this covering is built. Officials named for what they did stay visible, and a member looks before it goes out. It goes for any case that relies on such a list, not for comparisons alone, and **until it is built a case can be published without it.** A covered copy knows home addresses and telephone numbers only (`HomeDetail`, `slice/case-facts`). What each package adds: the notice `nv1kw2js3`; and `ui/case`, on `main` since, draws the look (`src/case-details.ts`).
