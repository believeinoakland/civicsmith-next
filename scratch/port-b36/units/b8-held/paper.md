# Held-to, units 7 to 12: the contracts on paper

Port B #8, 27 December 2026, branch `claude/sm-b8-held`, on `main` at 35262cf58. The page: `docs/engineering/slices/port/owed/held-to.md` (rulings 1 to 14, sizes, units and order, the asks with their exact text). The diffs: `docs/engineering/slices/contracts/held-to/`. Two new contracts stand as code: `packages/slice/use-counts`, `packages/slice/policy-use`. No code of a package changed, no test run; every contract went through the compiler, which found only what the code doesn't have yet (listed below).

## Rulings

They stand on the page with reason and cost. The ones that decide most:

- **An office is part of a body on a day only where the record shows it on both sides of that day** (1). It narrows what item 957 promises in practice: until a team has recorded for a department one line from a later document, the city's policy reads undetermined for it, not binding. Item 991 forces it: with "no end recorded" taken for "still so", two teams could state opposite outcomes. *For Bob to overturn, as a reading of 957.*
- **A count adds up outcomes of the published lists, never `met` and `overdue`** (7). So no list, no count: at first most local policies have none.
- **Every act the record holds, no share given, what can't be told beside it** (8, 9).
- **Units 9 and 10 need nothing of `slice/basis` or `slice/citing`:** no member answers anything. The old three kinds of criteria are gone from there; they are told by `slice/case-document` alone.
- **"Compared with" was almost whole already** (`compares`, `compared_with`): only `TakenOn` is added.

**Turned down:** the count in `slice/determinations` (86 KB) or `slice/success-records` (another meaning); the outcome as a column of a frozen table, computed by `substrate/analysis` (it goes stale, and a case could state it in two ways); a percentage; a check that refuses "widely accepted" (what is cited shows it); a count by a law (each act is judged by itself); an act that begins twenty determinations at once (the screen calls `beginDetermination` for each).

## Sizes

All under 100,000. Watch: `slice/case-facts` comes to 95,570, and unit 6 of like cases adds to it: whichever comes second moves its section "what a case states of a rule" (14,500 bytes) to a package of its own first. `slice/case-document` comes to 88,243, before 6c.

**`substrate/organisations` stands at 100,127 bytes on `main`,** past item 528, and unit 3c (`claude/br-3c`) adds 16 lines. Not ours; nothing here adds to it.

## Folds to ask of Arch

1. **New package,** under `kb1zwa`, tier slices. *Title:* `slice/policy-use`: how often an office followed a policy. *Text:* What a member set out to have counted: a duty that a policy lays on an office, a period, the question it bears on, and the columns to count by. The acts are every one the record holds, and their outcomes those of `slice/determinations`; it keeps no number, no outcome and no words. *Why:* A count is over many determinations and belongs to none; `slice/determinations` would pass the size a contract is held to. *Implements:* `xq8p37`.
2. **New package,** beside `slice/case-facts`, tier slices. *Title:* `slice/use-counts`: the count of a policy's use, its steps and its words. *Text:* Pure. How an act counts, the count over all acts and by each column, how groups of people are told outside the team, and the one place where a count is worded. *Why:* a team's page, a case and a stranger's checker must count alike, and a checker holds no record. *Implements:* `xq8p37`, `rh116q`.
3. **New rule** under `3w90h4`: *A count of how a policy was used takes in every such act that the record holds, and says of how many it can't be told.* "No member picks the acts. Each counts by what the evidence shows of it; those of which that can't be told are a number beside the others, and no share is given. A policy without a published list gets no count." Why: a count that leaves acts out in silence would be a narrative.
4. **New rule** under `5zrp9d`: *That an office is part of a body on a day is shown by the record, on that day or on both sides of it.* "Where nothing recorded shows it since, whether what the body issued or adopted binds the office is undetermined." Why: another team may hold the end.
5. **`3va9ag`,** add: "By that record a law doesn't bind the office either: it reads "not binding on" it." `pb1xbd` stays, since that is no default.
6. **`eznhp2`:** "a policy" becomes "a policy or a commitment".
7. **`7tkt9r`,** add: "A case says so too in Civicsmith's own count of how often a policy was followed (`xq8p37`), made of the outcomes it states."
8. **`dvv8xn`,** add: "Where the case shows nobody who has taken it on, it says so."

`t780te`, `m2h4y2`, `qseccr`, `np67qm`, `ghfdbc`, `nh6ewp` and `wbsmnh` stand as they are.

## Asks of other packages

Exact text on the page: `slice/norm-answers` (a clause of one rule, its consumer), `slice/determinations` (`determinationsOfActs`), `substrate/datasets` in unit 3 of like cases (`actsOfTable`), and that no measure over `met` and `overdue` is called "followed" (the like-cases worker found the same, paper-1, last section). `slice/breach-effects`, `-action-keeping`, `-action`, `-escalation`, `-action-dates`, `-filings`: nothing.

One holder is still open between the two: how groups of fewer than ten are told (`rh116q`). It stands in `countUse`; units 5 and 6 of like cases should take it from there or say where it goes.

## What the code of others must change, as the compiler and a search told

- **Unit 7:** `substrate/norm-binding` alone (`src/binding.ts` `whomItBinds`, `facts.ts`, `feed.ts`, `tables.ts`), the words of its new codes, `app/plane`, the page in `ui/subjects`.
- **Unit 8:** `substrate/standards` `src/reads.ts`; `substrate/analysis` `src/stated.ts` (`bindingRests`: it throws on a fact that no norm holds, so reliance and the lines must be read there); `slice/case-checks` `src/cited.ts` (`isAnotherDays`, `basisWords`), `src/said.ts`; `slice/success-records` `src/said.ts`, `src/rests.ts`; `slice/determinations` `src/changed.ts`, `src/moves.ts` and `norms.ts`; `slice/norm-answers` `src/then.ts` and its consumer; `app/plane` `src/offices.ts` while it stands. A held case keeps `linesAboveMark` of the office and of each body above.
- **Unit 10a:** `slice/case-document` `src/document-shape.ts`, `rule-shape.ts`, `words.ts`, `determinations.ts`; `slice/case-judging` `src/accusing.ts`, `of-rules.ts`, `rules.ts`; `slice/publication` `src/rule-files.ts`; `slice/public-read` `src/pulled.ts` (a place may be a count); `slice/review-copies`; `tool/case-checker` `src/answer.ts`.
- **Unit 10b:** `slice/case-check-forms` `src/checked.ts`; `slice/case-checks` `src/making.ts`, `state.ts`.

The norm-binding diff was made on `main` and on unit 3c's contract by one script (`edit-binding.py` here); the second is in `new/binding.3c.ts`, 60,009 bytes. Unit 7's part and unit 8's are named on the page.

## For Bob, one question (not raised; on `xq8p37`)

**When a policy leaves the decision to an office, can its uneven decisions be held against it?**

A city's policy says that the director *may* waive a late fee. Civicsmith can show that 14 of 20 people who asked got the waiver, and that five of the six who didn't live in one district. No rule was broken: the policy allows both. You have said that a policy must be used evenly or be called out (item 957), and that a finding against an office names what it is measured against (item 976). What is built counts how often a policy was *followed*, and here it was followed all 20 times.

1. **Yes, where the policy itself says what the director must look at** (recommended). If it names criteria, such as "a first late payment, paid within 30 days", Civicsmith compares those who met the same criteria, and says how many got the waiver and how many didn't. That can stand against the office. Where the policy names none, the figures can be published as facts, against nobody. *Cost:* many policies name no criteria, so many such findings stay facts. It is some two units more, later.
2. **Yes, always:** a member says which cases are alike. *Cost:* two groups could pick differently and reach opposite findings on the same office, and what makes cases alike would be a member's opinion.
3. **No:** always facts, against nobody. *Cost:* the favoritism you named shows only as numbers.

*Meanwhile:* 3 is what the contracts do, and 1 can be added without changing them. Do you agree, Bob?

## Units, in order

7 (after 3c); 8 (after 7, 3b-3, 6b-2; before unit 6 of like cases); 9a (free); 9b (after 9a, 3b-3, like cases 2 and 3); 10a (after 9a, 12b, not beside like cases 6); 10b (after 8, 9b, 10a); 11 (after 7); 12 (after 11 and `slice/assistant`). 11 stands but that differences are quoted, not worded; 12 stands.

## Left as is

The two new packages have a contract, `package.json`, `tsconfig.json` and their lines in `pnpm-lock.yaml`; `CLAUDE.md` waits for the keys. `pnpm check packages/edge/words` wasn't run: it would ask for words of codes that no code gives yet; each builder adds them. No pull request.
