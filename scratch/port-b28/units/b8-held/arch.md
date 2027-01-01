# For Arch: held-to, units 7 to 13 (Port B #8, branch `claude/sm-b8-held`, contracts on paper, read a second time)

Page: `docs/engineering/slices/port/owed/held-to.md` (rulings 1 to 16 with reasons and costs, order, asks). Diffs, against `main` at 7294bf3be: `docs/engineering/slices/contracts/held-to/`. New: `packages/slice/use-counts/contract.ts`, `packages/slice/policy-use/contract.ts`; both type-check. No code, no test run. All of it is technical or a reading of Bob's rulings 954, 957, 959, 961, 973, 976, 990, 991, 995; none of it his words; nothing to ask him. Fold when the units are built or before.

## 1. New package key, under `kb1zwa` (kind package, tier slices)
Title: `slice/policy-use`: how often an office followed a policy
Text: What a member set out to have counted: a duty that a policy lays on an office, a period, the question it bears on, and the columns to count by. The acts are every one that counts for the project, and their outcomes those of `slice/determinations`. It keeps no number, no outcome and no words; `slice/use-counts` counts.
Why: A count is over many determinations and belongs to none; `slice/determinations` would pass the size a contract is held to.
Implements: `xq8p37`, `mc3h9x`.

## 2. New package key, under `z5e3v3` (kind package, tier slices)
Title: `slice/use-counts`: the count of a policy's use, its steps and its words
Text: How an act counts, the count over all acts and by each column, how groups of people are told outside the team, and the one place where such a count is worded. It keeps nothing and reads nothing of the record.
Why: A team's page, a case and a stranger's checker must count alike, and a checker holds no record.
Implements: `xq8p37`, `rh116q`, `wg6dga`.

## 3. New rule, under `3w90h4`
Title: No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
Text: A count takes in every act of the kind that the policy covers, by the office itself, in the period, that counts for the project. Each counts by what the evidence shows of it; those of which that can't be told are a number beside the others, and no share is given. The period lies within the days on which that version of the policy was in force. Said with it are the kind of act, the limits the policy states, how many such acts are held of the other days of that version, how many have no known day or lie outside the limits, and that there may be others. A policy without a published list gets no count.
Why: A count that leaves acts out in silence would be a narrative, and a team chooses what it records and which months it looks at.
Link: `xq8p37`, `mc3h9x`.

## 4. New rule, under `3w90h4`
Title: Uneven decisions under a policy that leaves the decision to the office are uneven use too, among cases alike by what the policy itself says to look at
Text: Where a policy lets an office decide and says what it must look at, those who read alike on that are compared, and how many were decided one way and how many the other can stand against the office. Which cases are alike is never a member's to say. Where the policy says nothing of what to look at, the figures stand as facts, against nobody.
Why: Two teams on one act would else come to opposite findings by choosing differently.
Link: `xq8p37`, `wbsmnh`, `mc3h9x`.

## 5. New rule, under `5zrp9d`
Title: That an office is part of a body on a day is shown by the record, on that day or on both sides of it
Text: A line's own days show it, or the date that a document showing the line gives as its own. Where nothing recorded shows it since, or a line of the two begins or ends between, whether what the body issued or adopted binds the office is undetermined.
Why: Another team may hold the end, or an office may have left and come back.
Link: `n8z056`, `nyrt0k`, `kbbgga`.

## 6. Added at the end of an entry (nothing taken out)
- `3va9ag`: "By that record a law doesn't bind the office either, and reads "not binding on" it."
- `dvv8xn`: "Where the case shows nobody else who has taken it on, it says so, and nothing is stated against an office by it." Note: by 976 (3) and the tradeoff of 959.
- `rh116q`: "Each number told of such a group goes by the same, such as how many of its people were refused. Groups told together for that are named as such, and none is called fewer than ten that isn't." Note: a case names its acts with what came of each, so a small number would tell of a person.
- `7tkt9r`: "A case says so too in Civicsmith's own count of how often a policy was followed, made of the outcomes it states." Link: `xq8p37`.

## 7. Reworded
`eznhp2`, its text: "An office that relied on a policy or a commitment to justify one of its decisions is held to it in its other decisions too, for as long as that version stood, whether or not the office is part of the body that issued it. A member cites the decision in which it did."

`t780te`, `m2h4y2`, `qseccr`, `ghfdbc`, `nh6ewp`, `wbsmnh`, `xq8p37`, `pb1xbd` stand.

## 8. A fault on `main` today, for a flaw notice on `againstOfficeStated` (`slice/case-document`), owed by unit 10a
It states a finding against an office by any benchmark that the act was below, a member's mere declaration included, though the case shows nobody who has taken it on. `wbsmnh` asks for a widely accepted standard. No case can carry such a rule before unit 6b-2 of the rebuild. Its new text is in `case-document.diff`. If 6b-2 lands long before 10a, `TakenOn` and that one clause should go with 6b-2.

## 9. Asks of other packages (exact contract text)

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

The root makes `partsOf` of `substrate/norm-binding` from `linesConcerning` of `substrate/organisations` and the documents' own dates in `substrate/time`; neither contract changes.

**One holder of small numbers:** how fewer than ten are told stands in `countUse` alone; units 5 and 6 of like cases take it from there.

## 10. Order of the units
All after the main chain (954). 7 (3c is on `main`); 8 (after 7, 3b-3 and 6b-2; before unit 6 of like cases; closes `n72a0thfv`); 9a (free); 9b (after 9a, 3b-3, like cases 2 and 3); 10a (after 9a and 12b; not beside like cases 6); 10b (after 8, 9b, 10a); 11 (after 7); 12 (after 11 and `slice/assistant`); 13 (after 10b; its contracts first).

Watch: `slice/case-facts` comes to 95,802 bytes and like cases 6 adds to it. Whichever comes second first moves "what a case states of a rule" (some 14,500 bytes) to a package of its own.
