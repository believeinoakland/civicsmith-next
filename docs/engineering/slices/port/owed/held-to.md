# What a government is held to: its policies, and standards it never took on

From which a port builds items [957](../../../../harvest/rulings/957.md), [961](../../../../harvest/rulings/961.md) and [959](../../../../harvest/rulings/959.md), with [like cases](like-cases.md), once the main chain is in. Notice `n72a0thfv` (`binds`). Redrawn on 27 December 2026 against `main` at 7294bf3be and the contracts of the rebuild ([`civicsmith-states-breach.md`](civicsmith-states-breach.md)); no code, nothing run but the compiler over the contracts.

**What a member gets.** A city's policies, the laws it passed and the standards it adopted hold for its departments. A member records once that an independent office is outside them, or that an office relied on a policy. They have Civicsmith count how often an office followed a policy, over every such act that counts for their project, and see what those left out have in common. Of a standard nobody here took on, a case shows who did. **No member is asked** whether a finding is against an office, or picks or words an outcome (items [990](../../../../harvest/rulings/990.md), [991](../../../../harvest/rulings/991.md), [995](../../../../harvest/rulings/995.md)).

**Canon:** `nyrt0k`, `ynygee`, `3va9ag`, `eznhp2`, `kbbgga`, `m2h4y2`, `qseccr`, `jkdhqp`; `xq8p37`, `ghfdbc`, `wbsmnh`, `nh6ewp`, `mc3h9x`; `t76grp`, `dvv8xn`, `3j42t4`, `4fw5gj`, `zwf0z5`. **Never:** "unlawful" for a policy not followed (`98nbyw`); a breach against a benchmark (`sdy0jj`); a cause without evidence (`g666ab`).

## The contracts

| Package | Where | Bytes now, then |
|---|---|---|
| `substrate/norm-binding` | [diff](../../contracts/held-to/norm-binding.diff) | 48,372, 60,786 |
| `substrate/standards` | [diff](../../contracts/held-to/standards.diff) | 16,449, 17,013 |
| `slice/use-counts`, new, pure | [contract](../../../../../packages/slice/use-counts/contract.ts) | 13,200 |
| `slice/policy-use`, new | [contract](../../../../../packages/slice/policy-use/contract.ts) | 21,500 |
| `slice/case-facts` | [diff](../../contracts/held-to/case-facts.diff) | 94,641, 95,802 |
| `slice/case-document` | [diff](../../contracts/held-to/case-document.diff) | 86,028, 88,704 |
| `slice/case-judging` | [diff](../../contracts/held-to/case-judging.diff) | 74,772, 75,768 |
| `slice/case-check-forms` | [diff](../../contracts/held-to/case-check-forms.diff) | 54,141, 56,050 |
| `slice/case-checks` | [diff](../../contracts/held-to/case-checks.diff) | 49,916, 53,652 |
| `tool/case-checker` | [diff](../../contracts/held-to/case-checker.diff) | 72,038, 72,784 |

The diffs are against `main`; each builder takes them over onto what `main` is then. `substrate/organisations`, `substrate/norms`, `substrate/analysis`, `slice/basis`, `slice/citing` and `slice/success-records` change in no contract.

## What is settled

**Whom a norm binds (7 and 8).**

1. **An office is part of a body on a day only where the record shows it.** The line's own days say so; or it is shown on both sides of that day, by a day on which a line begins or ends or by the own date of the document it was read in, and nothing between says that it began or ended. A line with no end recorded and nothing later is `part_undetermined`; so is one beside another that begins later, since an office may leave and come back. *Why:* another team may hold the end, and the two cases would contradict each other (991). *Cost:* for each department one later document with a date of its own, such as a list of departments, once; until then nothing is stated against it by the city's policy.
2. **Outside wins only over what comes from above,** and then says "not binding on", of a law too: the record shows it. What the office itself adopted or relied on still binds it. Such a policy or law is never what the office is compared with in a finding, unless others took the policy on (15).
3. **Reliance is of policies and commitments,** for that very version, before the decision and after. A text that names an office which is no part of the issuer binds it by reliance or adoption alone. *Cost:* such an office is not held to it until one is recorded.
4. **The lines are walked in one place,** `bodiesAbove`. `substrate/norm-binding` is given them (`partsOf`) and never imports `substrate/organisations`, as unit 3c does for corrected offices.
5. **Where a body and one above it adopted different editions, two decide.** *Cost:* undetermined until one is withdrawn or an office is recorded outside.
6. **The assistant doesn't propose the two records** at first. *Cost:* a member types them.

**Uneven use (9 and 10).**

7. **A count adds up outcomes and judges nothing.** Of each act the evidence shows whether the policy was followed, by its published list (`slice/norm-answers`), as of any act. What the record matched to a duty (`met`, `overdue`) is no outcome: nobody having matched a posting doesn't show that there was none (`g7b99s`). *Cost:* a policy without a list gets no count, and each act must be set beside the policy.
8. **No member picks the acts:** each event in the period that sets the duty running and counts for the project. A member states the duty and picks the period, and could steer by both. So the duty's events must concern the office itself, and its limits be figures of that very policy; Civicsmith says the kind of act and the limits, and no word of the duty's. The period lies within the days on which that version of the policy stood and is over; how many such acts are held of its other days is told, and so are those with no day and those outside the limits. *Always* it says that there may be others that the count doesn't have: a team chooses what it records, and an act of a hidden project counts for nothing in another and nothing says so (1023 (3)). *Cost:* two counts may differ, and don't contradict; a year in which the policy changed is two counts.
9. **What can't be told is a number beside the others, and no share is given.** So setting only the bad acts beside the policy shows as that.
10. **Uneven is: followed once at least, and not followed once at least.** Then the finding names it as what the office is measured against. Why is never said.
11. **What those left out have in common:** a member picks the columns, of a table whose cells come from documents (like cases, unit 3); every value is told with its followed, not followed and not told; the columns nobody counted by are named. One that names private persons can't be picked (`q9592d`). *Cost:* the choice is a focus, which 991 allows.
    **By race or the like, outside the team,** values are told together until no number of people from one to nine stands or can be worked out, and nobody's own can be told from what came of the named acts; else the column isn't given. Nothing is called fewer than ten that isn't. Two counts whose days meet never both have such a column, nor two editions fewer than ten acts apart. *Cost:* most such columns show little; two projects of one team could still each publish one, and nobody is told.
12. **A count is stated in a case over acts stated there,** so nothing new crosses to the public, and a stranger counts again. An act that nobody set beside the policy stops the case (`use_stated`) until somebody does or the count is taken back. In the first edition of a finding a count waits (`use_waits`), since a determination rests on a published finding: it is stated from the second on. An act known only from what can't be published makes the count one that can't be told. No act is in two counts of a case by one policy.
13. **Two packages:** the counting and its words are pure, since the checker runs them too; `slice/policy-use` keeps what was set out and no word of a member's.
14. **No letter carries a count** at first: `7tkt9r` lets it carry the statement of one determination.

**Compared with.** Almost all is built: Civicsmith says how an act compares with a standard that doesn't bind (`compares`), and the finding names it as compared with. What was missing is who issued it and who took it on (`TakenOn`), each cited.

15. **Where the case shows nobody else who has taken it on, nothing is stated against the office by it:** what the act was beside it stands as a fact. *Why:* 976 names "a widely accepted standard", and by 959 a member must cite who took it on before a case may lean on that. Never by a law that doesn't bind the office (960). Nothing is called "widely accepted". *Cost:* only a standard with a list compares; of any other the words stand beside the facts (unit 11). Whether the office was sent the standard or turned it down (`dvv8xn`) comes with unit 11 too.

16. **An office's uneven *decisions* under a policy that leaves the decision to it are uneven use as well** (unit 13, not drawn as a contract yet). Bob has said it: a policy is used "in both direction" and "must be consistently followed or called out for its inconsistency" (954), and its uneven use can be the finding (957, 976). What makes cases alike is what the policy itself says to look at, asked in its published list, and never a member's word (990, 991); where the policy names nothing, the figures stand as facts, against nobody, as 991 has it of a rule with no measure. *Cost:* many policies name no criteria. Until unit 13, such figures are facts alone.

## Units, in order

| Unit | Packages | Waits for, after the main chain (954) |
|---|---|---|
| **7. The two records** | `substrate/norm-binding` (`Reliance`, `Outside`, their ops, the lists, the feed), `ui/subjects`, `edge/words`, `app/plane` | nothing: unit 3c of the rebuild is on `main` |
| **8. What they do** | `substrate/norm-binding` (the rest of its diff), `substrate/standards`, `slice/norm-answers`, `slice/determinations`, `slice/case-checks`, `slice/success-records`, `substrate/analysis`, `edge/words`, `app/plane`: all at once, since each reads `BindingBasis` by name. Closes `n72a0thfv`. Before unit 6 | 7; 3b-3 and 6b-2 of the rebuild |
| **9a. The counting** | `slice/use-counts` | nothing |
| **9b. The count** | `slice/policy-use`, `slice/determinations` (one read), `ui/question`, `edge/words`, `app/plane` | 9a, 3b-3; units 2 and 3 of like cases for the acts' condition and the columns |
| **10a. The form and its checker** | `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `tool/case-checker`, with a line each in `slice/publication`, `slice/public-read`, `slice/review-copies` | 9a; 12b of the rebuild; not beside unit 6, which changes the same |
| **10b. How a case says it** | `slice/case-check-forms`, `slice/case-checks`, `slice/success-records` (`takenOn`), `ui/case`, `ui/published`, `edge/words`, `app/plane` | 8, 9b, 10a |
| **11. The comparison of texts** | `slice/norm-comparisons`, `ui/subjects`, `ui/published`, `edge/words`, `app/plane` | 7 |
| **12. The assistant's part** | `slice/norm-comparisons`, `slice/run-kinds`, `edge/words`, `app/plane` | 11; `slice/assistant` |
| **13. Uneven decisions** | `found/rule-questions` (which questions of a list say what the office must look at, and what it decided), `slice/use-counts`, `slice/policy-use`, `slice/case-judging`, `tool/case-checker`, `edge/words`. Contracts first | 10b |

**11 stands, but for one thing:** where two texts differ is shown by their own passages side by side, and no member words the difference; that something followed is a finding with its evidence. It states nothing against an office. **12 stands as drawn;** what it raises is a question, a standard to capture or passages to compare, never that something falls short.

## Asked of the main chain

**`slice/norm-answers`.** In its rule "whether it binds, for the outcome", after "with that reason.": "A line `part_of`, a reliance and what records an office as outside count by the documents they rest on, as adoptions do; `binds` is asked without those that don't count here (`bindsWithout`). An office recorded as outside is that record." Its consumer compares `linesAboveMark` of the office and of each body that `bodiesAbove` gives, and `BindingChanged.allOf`; and it reads anew what the days of the documents behind such lines show, which no mark tells. How the norm stood, with these, is in `AnswersMark` of a norm with a list too.

**`slice/determinations`** (86,353 on `claude/br-3b3`), after `determinationsOnFindings`:

```ts
/** Takes the handle, a project, and acts each with an office, a norm and its portion or `null`, and returns for each every
 *  live determination made there of that act and norm, in the order they were made. It answers at once. Internal: it
 *  applies no sight. It is for `slice/policy-use`. */
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export const determinationsOfActs: (
  determinations: Determinations,
  project: Id<string>,
  of: readonly Pick<ActAndNorm, "event" | "office" | "norm" | "portion">[],
) => readonly (readonly DeterminationId[])[];
```

**`slice/success-records`, `slice/case-checks`** (unit 8): words for `partOf` ("it is part of a body that issued this"), `reliance` and `outside`; the first also fills `takenOn` from `whomItBinds` (unit 10b). `slice/breach-effects`, `slice/action-keeping`, `slice/action`, `slice/escalation`, `slice/action-dates` and `slice/filings`: nothing.

**Like cases, `substrate/datasets`** (unit 3), after `tableWhole`:

```ts
/** Takes the handle, the call's context and a frozen table of uses or of a duty's occurrences, and returns for each of its
 *  rows, in their order, the event it is of; and for each column by which acts can be alike, its place, from zero; what it is
 *  called, in Civicsmith's word or in that of the document it was taken from, and never in a member's; whether it says of
 *  people their race, ethnicity, sex, age or the like, which it does wherever its heading or whoever froze it says so; and
 *  whether a cell names a person in no official, professional or public role; or refuses. */
export const actsOfTable: (
  datasets: Datasets,
  ctx: CallContext,
  table: TableKey,
) => Outcome<
  {
    readonly acts: readonly EventId[];
    readonly columns: readonly {
      readonly column: number;
      readonly called: string;
      readonly ofPeople: boolean;
      readonly namesPersons: boolean;
    }[];
  },
  TableUnknown
>;
```

**And two corrections of its page.** The measure "against a mandatory provision it is the share followed" goes from `substrate/like-cases`. And a table of a duty's occurrences says "met", "overdue" and the rest, never "followed", and no measure over it is called the share followed. How often a policy was followed is said by `slice/use-counts` alone, else a case could say it in two ways.
