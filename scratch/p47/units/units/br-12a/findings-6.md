# Findings of the sixth reading (ffed228c0, 5150661ab, eb652f75d, with the whole ceremony of ui/case), by reading alone; no test was run

## What the contracts can answer, what the page shows, and whether the tests' answers are allowed
`sign`, `against` and `leftOutTold` are drawn for owners alone; nobody else sees any row below but the last of each table.

| `whatToSign` | The page | Test |
|---|---|---|
| `ready`, `awaits` empty | every text, the key, the act; but "decide first" where something has come since (read every 45 s) | ceremony.test: allowed. That something came since: no test |
| not `ready`, faults or wants, `awaits` empty | "Something has changed", each on its row | ceremony.test: allowed |
| the same, with `awaits` | those rows, then whose agreement is awaited | none |
| not `ready`, no fault, no want, `awaits` the reader | "decide first", nothing to sign | against.test: allowed, but nothing waited beside it; mended |
| the same, `awaits` others | their names, and no reason | against.test: `owners` was empty, which can't be while one is awaited; mended |
| the same, both | "decide first", then the others' names | none |
| not `ready`, and all three empty | never answered (acts.ts `inTheWay` refuses instead) | none |
| refused (`already_signed`, `not_held`, `prepared_by_another`, ...) | the refusal, and "prepare again, or look once more"; an owner who didn't prepare it is told to prepare it and isn't asked | ceremony.test |

| `suggestedAgainst`, `versionsOf` | The page, for this owner in their own sight | Test |
|---|---|---|
| `open`, `exploring` or `suggested_version` | the thing and note, as an AI's; connect; set aside with a reason | against.test (`exploring`): allowed |
| `others`, `against: false`, `aside` or not | the claim, or that it makes none; "Does this speak against the claim?", No and Yes; "Set aside already" | allowed |
| `others`, `against: true` (then never `aside`) | an owner said so; set it aside, or connect on the question's page | allowed |
| `more`, either | "There are more. They show once you have decided on these." No number | none |
| `setAside` | how many, by finding, with the way there | allowed |
| a finding left out of the answer (its question unseen) | nothing, not even that one is missing | none |
| nothing | "Nothing waits for your decision."; not while something is unread or the claims aren't known | allowed |
| `said`, of this project, No or Yes | whose word holds, since when, and saying the opposite (`instead`) | the answer read `considering` and taken up by nobody, its author wasn't an `Author` (cast past its type), and one said to speak against the claim was neither open nor set aside: none can come. Mended |
| `said`, of another project alone | asked about anew, that word not shown | was given as if nothing waited: can't come. Mended |

| Acts | The page |
|---|---|
| `sayWhetherAgainst` | `said_otherwise`: "say it again", now possible under "What owners said of other answers". `not_another_answer`: since connected; its words say so |
| `citeLeg` `target_limited` | asks to cite it knowingly |
| `agreeToCase`, `withholdAgreement` | on no page (owed/br-14a.md) |

## Can anybody learn of what they may not see? No
- Who isn't an owner: only `projectStanding` is asked for them, and no word of the section is drawn.
- An owner: `said` is given by `versionsOf` only where that owner may see all that the answer's AI had read (`toldOf`, `proposalsRead`), and in a project whose work they may read. So an owner sees who said yes or no only of a suggestion that both may see.
- Why another owner's agreement is awaited: neither `awaits` nor a word of the page tells. "Nothing waits for your decision" stands beside it, as body.md has it under "What stays visible".

## Found, and mended
1. **Machine work unmarked** (`0xnnfv`): under "What owners said of other answers" an AI's claim stood in a plain box, as if it were the team's. It is marked now, the owner's word outside the mark.
2. `saidOf` looked a version up by name among open suggestions too, which may bear the same name: then the wrong claim could be compared. Only versions are looked up now, as `claiming` of slice/citing does.
3. Three made-up answers of against.test.ts that no contract allows (the tables above).

## Not mended, small
- A case is held and the draft was changed since: the section speaks of the held case's claims. What stands against a finding added since shows once the case is prepared again, before it can be signed.
- An owner who objects stands among those whose agreement is "awaited"; that they object, and to what, is on no page yet (owed/br-14a.md).

ffed228c0 and eb652f75d: clean.
