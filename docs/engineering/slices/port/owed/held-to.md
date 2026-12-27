# What a government is held to: its policies, and standards it never took on

From which a port builds items [957](../../../../harvest/rulings/957.md), [961](../../../../harvest/rulings/961.md) and [959](../../../../harvest/rulings/959.md), with [like cases](like-cases.md), once the main chain is in. Notice `n72a0thfv` (`binds`). Redrawn on 27 December 2026 against `main` at 35262cf58 and the contracts of the rebuild ([`civicsmith-states-breach.md`](civicsmith-states-breach.md)); no code, nothing run but the compiler over the contracts.

**What a member gets.** A city's policies, the laws it passed and the standards it adopted hold for its departments. A member records once that an independent office is outside them, or that an office relied on a policy. They have Civicsmith count how often an office followed a policy, over every such act that the record holds, and see what those left out have in common. Of a standard nobody here took on, a case shows who did. **No member is asked** whether a finding is against an office, or picks or words an outcome (items [990](../../../../harvest/rulings/990.md), [991](../../../../harvest/rulings/991.md), [995](../../../../harvest/rulings/995.md)).

**Canon:** `nyrt0k`, `ynygee`, `3va9ag`, `eznhp2`, `kbbgga`, `m2h4y2`, `qseccr`, `jkdhqp`; `xq8p37`, `ghfdbc`, `wbsmnh`, `nh6ewp`, `mc3h9x`; `t76grp`, `dvv8xn`, `3j42t4`, `4fw5gj`, `zwf0z5`. **Never:** "unlawful" for a policy not followed (`98nbyw`); a breach against a benchmark (`sdy0jj`); a cause without evidence (`g666ab`).

## The contracts

| Package | Where | Bytes now, then |
|---|---|---|
| `substrate/norm-binding` | [diff](../../contracts/held-to/norm-binding.diff) | 45,677, 57,315 (60,009 with unit 3c) |
| `substrate/standards` | [diff](../../contracts/held-to/standards.diff) | 16,280, 16,844 |
| `slice/use-counts`, new, pure | [contract](../../../../../packages/slice/use-counts/contract.ts) | 9,400 |
| `slice/policy-use`, new | [contract](../../../../../packages/slice/policy-use/contract.ts) | 17,600 |
| `slice/case-facts` | [diff](../../contracts/held-to/case-facts.diff) | 94,641, 95,570 |
| `slice/case-document` | [diff](../../contracts/held-to/case-document.diff) | 86,028, 88,243 |
| `slice/case-judging` | [diff](../../contracts/held-to/case-judging.diff) | 74,772, 75,555 |
| `slice/case-check-forms` | [diff](../../contracts/held-to/case-check-forms.diff) | 54,141, 54,942 |
| `slice/case-checks` | [diff](../../contracts/held-to/case-checks.diff) | 49,916, 52,701 |
| `tool/case-checker` | [diff](../../contracts/held-to/case-checker.diff) | 72,038, 72,760 |

The diffs are against `main`; each builder takes them over onto what `main` is then. `substrate/organisations`, `substrate/norms`, `substrate/analysis`, `slice/basis`, `slice/citing` and `slice/success-records` change in no contract.

## What is settled

**Whom a norm binds (7 and 8).**

1. **An office is part of a body on a day only where the record shows it.** The line's own days say so, or it began by then and a later document shows it still. A line with no end recorded and nothing later is `part_undetermined`. *Why:* another team may hold the end, and the two cases would contradict each other (991). *Cost:* for each department one line from a later document, once; until then nothing is stated against it by the city's policy.
2. **Outside wins only over what comes from above,** and then says "not binding on", of a law too: the record shows it. What the office itself adopted or relied on still binds it.
3. **Reliance is of policies and commitments,** for that very version, before the decision and after. A text that names an office which is no part of the issuer binds it by reliance or adoption alone. *Cost:* such an office is not held to it until one is recorded.
4. **The lines are walked in one place,** `bodiesAbove`. `substrate/norm-binding` is given them (`partsOf`) and never imports `substrate/organisations`, as unit 3c does for corrected offices.
5. **Where a body and one above it adopted different editions, two decide.** *Cost:* undetermined until one is withdrawn or an office is recorded outside.
6. **The assistant doesn't propose the two records** at first. *Cost:* a member types them.

**Uneven use (9 and 10).**

7. **A count adds up outcomes and judges nothing.** Of each act the evidence shows whether the policy was followed, by its published list (`slice/norm-answers`), as of any act. What the record matched to a duty (`met`, `overdue`) is no outcome: nobody having matched a posting doesn't show that there was none (`g7b99s`). *Cost:* a policy without a list gets no count, and each act must be set beside the policy.
8. **Every act that the record holds is counted, and no member picks them:** each event in the period that sets the duty running. The page says that they are those the team's record holds, and how many the duty leaves out by their amount. *Cost:* a team that holds fewer counts fewer, and says so; two counts may differ, and don't contradict.
9. **What can't be told is a number beside the others, and no share is given.** So setting only the bad acts beside the policy shows as that.
10. **Uneven is: followed once at least, and not followed once at least.** Then the finding names it as what the office is measured against. Why is never said.
11. **What those left out have in common:** a member picks the columns, of a table whose cells come from documents (like cases, unit 3); every value is told with its followed, not followed and not told; the columns nobody counted by are named. *Cost:* the choice is a focus, which 991 allows.
12. **A count is stated in a case over acts stated there,** so nothing new crosses to the public, and a stranger counts again. An act that isn't stated there stops the case (`use_stated`) until it is set beside the policy or the count is taken back.
13. **Two packages:** the counting and its words are pure, since the checker runs them too; `slice/policy-use` keeps what was set out and no word of a member's.
14. **No letter carries a count** at first: `7tkt9r` lets it carry the statement of one determination.

**Compared with.** Almost all is built: Civicsmith says how an act compares with a standard that doesn't bind (`compares`), and the finding names it as compared with. What was missing is who issued it and who took it on (`TakenOn`). Nothing is called "widely accepted"; where the case shows nobody, it says so. *Cost:* only a standard with a list compares; of any other the words stand beside the facts (unit 11).

## Units, in order

| Unit | Packages | Waits for |
|---|---|---|
| **7. The two records** | `substrate/norm-binding` (`Reliance`, `Outside`, their ops, the lists, the feed), `ui/subjects`, `edge/words`, `app/plane` | unit 3c of the rebuild |
| **8. What they do** | `substrate/norm-binding` (the rest of its diff), `substrate/standards`, `slice/norm-answers`, `slice/determinations`, `slice/case-checks`, `slice/success-records`, `substrate/analysis`, `edge/words`, `app/plane`: all at once, since each reads `BindingBasis` by name. Closes `n72a0thfv`. Before unit 6 | 7; 3b-3 and 6b-2 of the rebuild |
| **9a. The counting** | `slice/use-counts` | nothing |
| **9b. The count** | `slice/policy-use`, `slice/determinations` (one read), `ui/question`, `edge/words`, `app/plane` | 9a, 3b-3; units 2 and 3 of like cases for the acts' condition and the columns |
| **10a. The form and its checker** | `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `tool/case-checker`, with a line each in `slice/publication`, `slice/public-read`, `slice/review-copies` | 9a; 12b of the rebuild; not beside unit 6, which changes the same |
| **10b. How a case says it** | `slice/case-check-forms`, `slice/case-checks`, `slice/success-records` (`takenOn`), `ui/case`, `ui/published`, `edge/words`, `app/plane` | 8, 9b, 10a |
| **11. The comparison of texts** | `slice/norm-comparisons`, `ui/subjects`, `ui/published`, `edge/words`, `app/plane` | 7 |
| **12. The assistant's part** | `slice/norm-comparisons`, `slice/run-kinds`, `edge/words`, `app/plane` | 11; `slice/assistant` |

**11 stands, but for one thing:** where two texts differ is shown by their own passages side by side, and no member words the difference; that something followed is a finding with its evidence. It states nothing against an office. **12 stands as drawn;** what it raises is a question, a standard to capture or passages to compare, never that something falls short.

## Asked of the main chain

**`slice/norm-answers`.** In its rule "whether it binds, for the outcome", after "with that reason.": "A line `part_of`, a reliance and what records an office as outside count by the documents they rest on, as adoptions do; `binds` is asked without those that don't count here (`bindsWithout`). An office recorded as outside is that record." Its consumer compares `linesAboveMark` of the office and of each body that `bodiesAbove` gives, and `BindingChanged.allOf`.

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
 *  rows, in their order, the event it is of; and for each column by which acts can be alike, its key, what it is called, and
 *  whether it says of people their race, ethnicity, sex, age or the like; or refuses. */
export const actsOfTable: (
  datasets: Datasets,
  ctx: CallContext,
  table: TableKey,
) => Outcome<
  {
    readonly acts: readonly EventId[];
    readonly columns: readonly { readonly column: string; readonly called: string; readonly ofPeople: boolean }[];
  },
  TableUnknown
>;
```

**And one correction of its page:** a table of a duty's occurrences says "met", "overdue" and the rest, never "followed", and no measure over it is called the share followed. How often a policy was followed is said by `slice/use-counts` alone, else a case could say it in two ways.
