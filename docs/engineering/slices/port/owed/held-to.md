# What a government is held to: its policies, and standards it never took on

From which a port builds items [957](../../../../harvest/rulings/957.md), [961](../../../../harvest/rulings/961.md) and [959](../../../../harvest/rulings/959.md), with [like cases](like-cases.md), now that the main chain is in. Notice `n72a0thfv` (`binds`). Redrawn on 27 December 2026 against the contracts of the rebuild ([`civicsmith-states-breach.md`](civicsmith-states-breach.md)), and units 7 and 9a again on 29 December against `main` at b656b4096; no code, nothing run but the compiler over the contracts.

**What a member gets.** A city's policies, the laws it passed and the standards it adopted hold for its departments. A member records once that an independent office is outside them, or that an office relied on a policy. They have Civicsmith count how often an office followed a policy, over every such act that counts for their project, and see what those left out have in common. Of a standard nobody here took on, a case shows who did. **No member is asked** whether a finding is against an office, or picks or words an outcome (items [990](../../../../harvest/rulings/990.md), [991](../../../../harvest/rulings/991.md), [995](../../../../harvest/rulings/995.md)).

**Canon:** `nyrt0k`, `ynygee`, `3va9ag`, `eznhp2`, `kbbgga`, `m2h4y2`, `qseccr`, `jkdhqp`; `xq8p37`, `ghfdbc`, `wbsmnh`, `nh6ewp`, `mc3h9x`; `t76grp`, `dvv8xn`, `3j42t4`, `4fw5gj`, `zwf0z5`. **Never:** "unlawful" for a policy not followed (`98nbyw`); a breach against a benchmark (`sdy0jj`); a cause without evidence (`g666ab`).

## The contracts

| Package | Where | Bytes now, then |
|---|---|---|
| `substrate/norm-binding`, `substrate/time` | units 7 and 8a are built; [8b](../../contracts/held-to/norm-binding-unit-8.diff) goes on top of them | 62,242, 67,254; time 99,995 |
| `slice/norm-answers`, `slice/case-checks`, `slice/determinations`, `substrate/analysis` | [comments of 8b](../../contracts/held-to/norm-binding-unit-8-slices.diff) | some 100 to 600 more each |
| `substrate/standards` | [diff](../../contracts/held-to/standards.diff) | 16,449, 17,013 |
| `slice/use-counts`, new, pure | [contract](../../../../../packages/slice/use-counts/contract.ts), built (item 1211) | 21,939 |
| `slice/policy-use`, new | [diff](../../contracts/held-to/policy-use.diff), with a read each in `slice/determinations` and `slice/norm-answers`, and `UseWorded` of `slice/use-counts` | 26,601 |
| `slice/case-facts` | [diff](../../contracts/held-to/case-facts.diff) | 95,461, 96,622 |
| `slice/case-document` | [diff](../../contracts/held-to/case-document.diff) | 89,378, 92,054 |
| `slice/case-judging` | [diff](../../contracts/held-to/case-judging.diff) | 75,797, 76,793 |
| `slice/case-check-forms` | [diff](../../contracts/held-to/case-check-forms.diff) | 64,056, 66,149 |
| `slice/case-checks` | [diff](../../contracts/held-to/case-checks.diff) | 67,088, 71,898 |
| `tool/case-checker` | [diff](../../contracts/held-to/case-checker.diff) | 72,285, 73,031 |

The diffs are against `main`; each builder takes them over onto what `main` is then. On 29 December those of `slice/case-document` and `slice/case-check-forms` no longer applied, and those two and `slice/case-checks` still have the rule of 27 December on what is told once in public (ruling 17): unit 10's builder redraws all three. `substrate/organisations`, `substrate/norms`, `substrate/analysis`, `slice/basis`, `slice/citing` and `slice/success-records` change in no contract.

## What is settled

**Whom a norm binds (7 and 8).**

1. **An office is part of a body on a day only where the record shows it.** The line's own days say so; or it is shown on both sides of that day, by a day on which a line begins or ends or by the own date of the document it was read in, and nothing between says that it began or ended. A line with no end recorded and nothing later is `part_undetermined`; so is one beside another that begins later, since an office may leave and come back. *Why:* another team may hold the end, and the two cases would contradict each other (991). *Cost:* for each department one later document with a date of its own, such as a list of departments, once; until then nothing is stated against it by the city's policy.
2. **Outside wins only over what comes from above,** and then says "not binding on", of a law too: the record shows it. What the office itself adopted or relied on still binds it. Such a policy or law is never what the office is compared with in a finding, unless others took the policy on (15).
   A record of all of a body names the kinds of norm that its passage does (`kinds`), or none for every one, so that a passage on policies alone never frees an office from a law. Unit 8 goes by them, and tells `slice/determinations` of such a record by `allOf`, since it names no norm.
3. **Reliance is of policies and commitments,** for that very version, before the decision and after, and for a dated decision whose record names the office. A text that names an office which is no part of the issuer binds it by reliance or adoption alone. *Cost:* such an office is not held to it until one is recorded.
4. **The lines are walked in one place,** `bodiesAbove`. `substrate/norm-binding` is given them (`partsOf`) and never imports `substrate/organisations`, as unit 3c does for corrected offices.
5. **Where a body and one above it adopted different editions, two decide.** *Cost:* undetermined until one is withdrawn or an office is recorded outside.
6. **The assistant doesn't propose the two records** at first. *Cost:* a member types them.

**What drawing unit 8 anew settled** (29 December 2026, the session's).
- *What is part of an office that is outside is outside with it,* on every way that leads through it. *Why:* a division of the port isn't bound by the city's policy where the port isn't. *Cost:* where a record lists the division under the city too, the policy holds by that way until somebody records it outside.
- *Every line on every way up is asked whether it counts in the project,* not the nearest alone, since a second one read in another project's paper would bind the office unseen.
- *A record of an office as outside that doesn't count in a project is there as though not recorded,* and nothing says so. *Cost:* two projects may state two outcomes until the paper is open to both.
- *A reliance whose decision is put off or canceled since can't be told.*
- *A document's own day is known only where a member had it drawn out* (`f49wsh`). *Cost:* a list of departments shows nothing until then.
- *A leg of a case asks whether a standard binds on the days of the acts,* where the finding's determinations are of that office alone, and not on the day the case is prepared, on which hardly any record shows what an office is part of. It is told of these days alone: where it isn't the same on each it isn't known, whatever holds on the day the case is prepared, since that would let the case word a breach by a rule which may not have bound the office then. *No day of an act is given there,* since the copy of its paper may cover it: the determination gives it where it may be told. *Cost:* where the act has no day, or a paper that attests it may not go, the leg speaks of the day the case is prepared alone.
- *A case ends when anything by which a standard binds the body measured moves:* a line of what it is part of, the day of its paper or of an event, a record that one of these is outside, an adoption or a law that leads to it, and a correction of any body above, though put back. *Cost:* a case ends too at a change that leads to the same answer, and is prepared again. An office with lines of its own that was read as one of these for a while between two looks, and is no more, isn't told.

**What the reading of 8a and 8b before any code settled** (29 December 2026, the session's).
- *A line that ended before a day and one that begins after it don't show that day between them:* the office had left and came back. Only a beginning before and an end after do, or the days of documents.
- *A document whose day lies outside the line's own days shows the line on neither side,* such as one that founds an office from next year, or tells that it was part of the city until 2020.
- *Of a day known only as a month, a year or roughly, any day that it may be is taken against,* as with an adoption's start. *Cost:* a line "from 2015" doesn't tell of a day in 2015, though the page of an organisation's structure lists it as held then.
- *Of two days that a document gives of itself, neither is taken,* such as adopted in June and published in July. *Cost:* another document is needed.
- *Lines recorded of an office before it was corrected count for the one read in its place.*
- *A line that doesn't count in a project is there as though not recorded, one that tells of an end too.* *Cost:* as with a record of an office as outside.
- *A line that leads to an office recorded as outside is one on which the answer turns,* as one that leads to a body which issued the norm is.
- *The reason why it can't be told is that of the norm's own first ground, and then of a norm that incorporates it,* since the reason of that one would differ with the way it was reached by.
- *An adoption by a body above whose letter gave way is told as gone at the office too.*
- *That a line was recorded and withdrawn again between two looks at a determination is told to nobody,* since nothing says who may hear of it; the mark by which a prepared case ends does go by it. The same goes for such a record that an office is outside all of a body, since nothing says any more which kinds of rule it was of. *Cost:* whoever looks at the determination isn't told of either.
- *Where it isn't known whether a division is part of an office that is outside, it isn't known whether it is outside.* Never "not binding on".
- *Of an act known to several days, whether a policy bound the office is asked on each day on which that may turn,* and not at the first and the last alone (`daysToAsk`): an office may have left the city and come back, or been outside for a while.
- *That an office is outside all of a body doesn't show that another's law or policy, which that body only adopted, doesn't bind it:* the adoption then doesn't carry it, and nothing else is told. Of a standard it does show it, since a standard binds nobody by its issue. *Cost:* of a State's law that the city adopted, whether it binds such an office stays open until somebody records it, though a member declares it a benchmark; and so of a policy that a part of the city issued and the city adopted. A record that names the rule settles it.
- *What went of a record of an office as outside, or of the adoption by which it bears on a rule, is told to nobody from whom the other is hidden.*
- *A first or a last day of a record of an office as outside is held as the passage states it,* a day, a month or a year (notice `nz5rje4tv`): "since 2023" leaves it open for all of 2023 whether the rule binds, and holds from its last day. *Why:* the day that a member would have to work out decided the outcome. *Cost:* an act of 2023 isn't judged by that rule until somebody records the day.

**Uneven use (9 and 10).**

7. **A count adds up outcomes and judges nothing.** Of each act the evidence shows whether the policy was followed, by its published list (`slice/norm-answers`), as of any act. What the record matched to a duty (`met`, `overdue`) is no outcome: nobody having matched a posting doesn't show that there was none (`g7b99s`). *Cost:* a policy without a list gets no count, and each act must be set beside the policy.
8. **No member picks the acts:** each event in the period that sets the duty running and counts for the project; and, since 1089 has no occurrence for it, each of a day on which the duty's source is known not to have been in force too, as where another text stood in the portion's place: what the policy asked of it the evidence says, and it isn't left out in silence. A member states the duty and picks the period, and could steer by both. So the duty's events must concern the office itself, and its limits be figures of that very policy; Civicsmith says the kind of act and the limits, and no word of the duty's. The period lies within the days on which that version of the policy stood and is over; how many such acts are held of its other days is told, and so are those with no day and those outside the limits. *Always* it says that there may be others that the count doesn't have: a team chooses what it records, and an act of a hidden project counts for nothing in another and nothing says so (1023 (3)). *Cost:* two counts may differ, and don't contradict; a year in which the policy changed is two counts.
9. **What can't be told is a number beside the others, and no share is given.** So setting only the bad acts beside the policy shows as that.
10. **Uneven is: followed once at least, and not followed once at least.** Then the finding names it as what the office is measured against. Why is never said.
11. **What those left out have in common:** a member picks the columns, of a table whose cells come from documents (like cases, unit 3); every value is told with its followed, not followed and not told; the columns nobody counted by are named. One that names private persons can't be picked (`q9592d`). *Cost:* the choice is a focus, which 991 allows.
    **By race or the like, outside the team,** values are told together until no number of people from one to nine stands or can be worked out, and nobody's own can be told from what came of the named acts; else the column isn't given. Nothing is called fewer than ten that isn't. A count tells one such column, and what is public already bounds it (17). *Cost:* most such columns show little. The rule is `groupsOutside` of `slice/use-counts`, and nowhere else: like cases tell their measures by it too.
12. **A count is stated in a case over acts stated there,** so nothing new crosses to the public, and a stranger counts again. It names the part of the policy that the list asks about, and what wasn't looked at, wherever a number stands (`d738cc`, item [1114](../../../../harvest/rulings/1114.md)); an act whose outcome speaks of another part can't be told. Only Civicsmith's own outcomes are counted: a reading that a member agreed to (item [1127](../../../../harvest/rulings/1127.md)) is none. An act that nobody set beside the policy stops the case (`use_stated`) until somebody does or the count is taken back. In the first edition of a finding a count waits (`use_waits`), since a determination rests on a published finding: it is stated from the second on. An act known only from what can't be published makes the count one that can't be told. No act is in two counts of a case by one policy.
13. **Two packages:** the counting and its words are pure, since the checker runs them too; `slice/policy-use` keeps what was set out and no word of a member's.
14. **No letter carries a count** at first: `7tkt9r` lets it carry the statement of one determination.

**Compared with.** Almost all is built: Civicsmith says how an act compares with a standard that doesn't bind (`compares`), and the finding names it as compared with. What was missing is who issued it and who took it on (`TakenOn`), each cited.

15. **Where the case shows nobody else who has taken it on, nothing is stated against the office by it:** what the act was beside it stands as a fact. *Why:* 976 names "a widely accepted standard", and by 959 a member must cite who took it on before a case may lean on that. Never by a law that doesn't bind the office (960). Nothing is called "widely accepted". *Cost:* only a standard with a list compares; of any other the words stand beside the facts (unit 11). Whether the office was sent the standard or turned it down (`dvv8xn`) comes with unit 11 too.

16. **An office's uneven *decisions* under a policy that leaves the decision to it are uneven use as well** (unit 13, not drawn as a contract yet). Bob has said it: a policy is used "in both direction" and "must be consistently followed or called out for its inconsistency" (954), and its uneven use can be the finding (957, 976). What makes cases alike is what the policy itself says to look at, asked in its published list, and never a member's word (990, 991); where the policy names nothing, the figures stand as facts, against nobody, as 991 has it of a rule with no measure. *Cost:* many policies name no criteria. Until unit 13, such figures are facts alone.

17. **By race or the like, other numbers over the same acts are public only where nobody can be singled out** (Bob, item [1109](../../../../harvest/rulings/1109.md), which overtook "once in public"). The same numbers of the same acts may stand again, and the page says where else they do. Others, a longer period too, only where every value that changed differs by ten acts or more, and each number told of it as well. *The session's, for this rule to keep its word:* a number whose whole change lies in one value isn't given either, since it would tell the group of every act added, which the case names; nor are numbers by another column of people, or with other values joined, since the two can't be set side by side safely. *Cost:* fewer corrections are shown than Bob's words alone would let. Where the earlier numbers were wrong, that is said, given anew or not. *What is looked at* is the published record alone (`editionsTellingOfPeople`), again in the turn that publishes, so of two prepared at once the second is judged anew. The one place that judges is `besideEarlier` of `slice/use-counts`. *What stays open:* a review copy of another project isn't public, and nobody is told; and another team's case is not looked at.

## Which package implements which rule

For Arch; the other seven of the ten rules are on [the other page](like-cases.md).

| Rule | Package |
|---|---|
| `g8fs3a` no member picks the acts, and what is left out is said | `slice/policy-use` takes them, `slice/use-counts` says it, `slice/case-checks` states it in a case. A policy without a published list is refused a count there (`duty_not_counted`, `no_list`) |
| `bze10j` part of a body only where the record shows it | `substrate/norm-binding` |
| `8g2s0y` other numbers over the same acts only where they differ by ten or more | `slice/use-counts` (the rule), `slice/case-checks` (judges it), `slice/publication` (`editionsTellingOfPeople`), `slice/policy-use` (`eventsDetermined`) |

## Units, in order

**One order for all, here and on [the other page](like-cases.md):** 9a, 7, 2, 1, 3, 4, 5, 8, 9b, 10a, 10b, 6, 11, 12, 13. Of what the rebuild owed, 3b-3, 6b-2 and `slice/assistant` are on `main`. What can run beside another: 9a and 7 beside 2 and 1; 8 beside 4 and 5, 7 and 5 never together (`ui/subjects`), nor 10a or 10b with 6.

| Unit | Packages | Waits for |
|---|---|---|
| **7. The two records** | `substrate/norm-binding` (`Reliance`, `Outside`, their ops, the lists, the feed), `edge/words` | **Built (1212).** `ui/subjects` shows and takes both |
| **8a. The bodies above an office** | `substrate/norm-binding` (`partsOf`, `bodiesAbove`), `substrate/time` (`ownDaysOf`), `app/plane`. No answer moves, and nobody else changes | **Built.** 8b goes by the steps of its walk too (`src/bodies-above.ts`), as `BodyAbove.lines` alone doesn't tell every way through an outside office |
| **8b. What the two records do** | `substrate/norm-binding`, `substrate/standards`, `substrate/analysis`, `slice/norm-answers`, `slice/determinations`, `slice/case-checks`, `slice/success-records`, `ui/matter`, `ui/subjects`, `edge/words`: all at once, since a slice that doesn't know a ground would say that nothing binds the office, or go by a paper that doesn't count. Closes `n72a0thfv`. Before units 9b and 6 | **Built** |
| **9a. The counting** | `slice/use-counts` | built (item 1211); what it asks of later units: [b13-use-counts.md](b13-use-counts.md) |
| **9b. The count** | `slice/policy-use`, `slice/determinations` (one read), `ui/question`, `edge/words`, `app/plane` | 8b, 9a; units 2 and 3 of like cases for the acts' condition and the columns |
| **10a. The form and its checker** | `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `tool/case-checker`, with a line each in `slice/publication`, `slice/public-read`, `slice/review-copies` | 9a; 12b of the rebuild; before unit 6, which changes the same. `slice/publication` gives `editionsTellingOfPeople` |
| **10b. How a case says it** | `slice/case-check-forms`, `slice/case-checks`, `slice/success-records` (`takenOn`), `ui/case`, `ui/published`, `edge/words`, `app/plane` | 8, 9b, 10a |
| **11. The comparison of texts** | `slice/norm-comparisons`, `ui/subjects`, `ui/published`, `edge/words`, `app/plane` | 7 |
| **12. The assistant's part** | `slice/norm-comparisons`, `slice/run-kinds`, `edge/words`, `app/plane` | 11; `slice/assistant` |
| **13. Uneven decisions** | `found/rule-questions` (which questions of a list say what the office must look at, and what it decided), `slice/use-counts`, `slice/policy-use`, `slice/case-judging`, `tool/case-checker`, `edge/words`. Contracts first | 10b |

**11 stands, but for one thing:** where two texts differ is shown by their own passages side by side, and no member words the difference; that something followed is a finding with its evidence. It states nothing against an office. **12 stands as drawn;** what it raises is a question, a standard to capture or passages to compare, never that something falls short.

## Asked of the main chain

**`slice/norm-answers`.** In its rule "whether it binds, for the outcome", after "with that reason.": "A line `part_of`, a reliance and what records an office as outside count by the documents they rest on, as adoptions do; `binds` is asked without those that don't count here (`bindsWithout`). An office recorded as outside is that record." Its consumer compares `linesAboveMark` of the office and of each body that `bodiesAbove` gives, and `BindingChanged.allOf`; and it reads anew what the days of the documents behind such lines show, which no mark tells. How the norm stood, with these, is in `AnswersMark` of a norm with a list too.

**`slice/determinations`** (93,152) and **`slice/norm-answers`** (72,213), for unit 9b:

`determinationsOfActs`, as [the diff](../../contracts/held-to/policy-use.diff) has it: of acts, each with an office, a norm and its portion, every determination that names them and whose place none took, with how it stands. It gives no outcome: that is `normsHeld` of `slice/norm-answers`, the same for every determination of an act. And `eventsCount` there: which events count in a project, so that the rule stands in one place.

**`slice/success-records`, `slice/case-checks`** (unit 8): words for `partOf` ("it is part of a body that issued this"), `reliance` and `outside`; the first also fills `takenOn` from `whomItBinds` (unit 10b). `slice/breach-effects`, `slice/action-keeping`, `slice/action`, `slice/escalation`, `slice/action-dates` and `slice/filings`: nothing.

**Like cases:** `actsOfTable` stands in [the diff of unit 3](../../contracts/like-cases-unit-3.diff), and `slice/policy-use` reads it as it is there.

**`slice/publication`** (80,047; unit 10a), after `editionsNaming`:

```ts
/** Takes the handle, and returns every published edition, one since withdrawn too, whose text gives numbers of acts by a
 *  column of people's race, ethnicity, sex, age or the like, oldest first, from a list kept as each edition is committed.
 *  By it such numbers are given once in public (`slice/case-checks`). An edition is public, so it is told whichever
 *  project made it. */
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both
export const editionsTellingOfPeople: (publication: Publication) => readonly EditionRef[] = editionsTellingOfPeopleImpl;
```

## Must act

- `substrate/norm-binding` * -> none: every package that asks is changed in the same pull request. `substrate/obligations` asks for persons alone.
- `substrate/analysis` * -> none: `lineSeenBy` is given by `app/plane` and the tests' world in the same pull request.
- `substrate/standards` * -> none: `through` and `part_undetermined` are worded in `edge/words` here, and no package reads an edition in force.
- `slice/norm-answers` * -> none: comments alone, which say what the code does in the same pull request.
- `slice/determinations` * -> none: comments alone, which say what the code does in the same pull request.
- `slice/case-checks` * -> none: `acted` is new in what `offices` gives, and `slice/success-records` gives it in the same pull request.
- `substrate/time` * -> none: `ownDaysOf` is new, and the comments of `datedFactOf`, `DocumentDated` and `statedOrder` are shorter and promise the same.
