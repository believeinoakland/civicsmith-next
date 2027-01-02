# br-walk-people: left

## 1. What ui/subjects must draw (Port B)
**This has to land with the branch or right after it:** until row 1 is drawn, `person-same.ts` `BECAUSE.name` goes on saying "because both have the same name" of Orrin and Achterberg, from the form of the basis.

The read for nja34w65s, as asked: `claimsOfPerson: Op<{ person: string }, ClaimsOn, ArgumentsMalformed | EntityRefused, "look">`, `opRef("claims_of_person")`; `ClaimsOn = { standing: readonly IdentityClaim[]; withdrawn: readonly IdentityClaim[] } & Removed`. Every kind; each list the latest made first; members alone (the assistant isn't admitted, nothing new is told an AI). `removed` is of this record's claims alone. `identityOf` is as it was: claims between two others of the cluster are still only there.

| # | Place | Field | Draw |
|---|---|---|---|
| 1 | `src/person-same.ts` `claimRow`, both the words and the grade's `because` | `claim.ground: { found, bears }` | `said(codeWord(ground.bears ? "people.claim-because" : "people.claim-though", ground.found))` in place of `BECAUSE[...]`. For all kinds of claim; `BECAUSE`, and the words `screen.person.basis-*` and `compared-*`, are then of no use |
| 2 | the same, beneath, after each passage of `passagesOf` | `claim.inText: { a, b } \| null`, `a` of the first passage, `b` of the second | `false`: `said("screen.person.name-not-found")`; `null` inside: `undetermined(said("screen.person.name-untold"))`; `true` nothing |
| 3 | `sameOn`, "Same person?" | `claimsOfPerson.standing` | every one by `claimRow`, with "Withdraw this claim" (it works for each kind); `screen.person.same-none` only where `standing` is empty. "through another record" stays from `identityOf` |
| 4 | the same | `claimsOfPerson.withdrawn` | a fold `screen.person.withdrawn` `{count}`; each with `screen.person.withdrawn-by` `{member}`, the moment and the reason, as `factRow` does, without the act; and no act in `claimRow` where `claim.withdrawn !== null` |
| 5 | `candidates` | a claim of `standing` between the two | beside the candidate, its `codeWord("people", kind)`; `screen.person.candidate-take` stays |
| 6 | `candidates` | `fields` "posts" | nothing to do: offices come by name now. Which side is which record's: `here` is this person's, `there` the other's |
| 7 | `claiming`, the grade | - | `C` and above are refused where the record contradicts them (`grade_above_basis`, fact `earns`); D is offered already. For "not the same", names that are the same earn D, names that differ C; an identifier or a post that both have earns D |
| 8 | `src/person-facts.ts` `factRow`, beneath | `fact.inText`, `fact.by`, `fact.at` | `false`: `screen.subject.day-not-found` for `birth` and `death`, else `screen.subject.words-not-found`; `null`: `undetermined(...)` of `day-untold` / `words-untold`; and always `screen.person.recorded-by` `{member}` with the moment |
| 9 | `src/person-stating.ts` | - | the help says now that a street address is refused, not that none is ever recorded. After the act the row above tells `inText`; nothing tells it before the act |
| 10 | words | `screen.person.candidates-none` | still "No other record looks like this person." Compared are names, capitals, spacing and punctuation aside, and identifiers |

ui/home (Port B): `acts.ts` `ELSEWHERE.claim_identity`: to the person's page of `item.subject.id`; else the item stands with its words and no way on. ui/find `src/recording.ts` (person fact): `record_person_fact` answers only the id; `personFactsOf` has `inText`.

## 2. Checks
`pnpm check packages/substrate/people packages/edge/words packages/app/plane packages/substrate/datasets packages/slice/export`, after a fresh merge of main; with claude/br-walk-words its own list too.
Changed older cases that haven't run since: people citations, find, removed (the second record is "P. Lee" where the claim is at C or B); edge/words say.

## 3. Not mended
- Rows from before: `inText` reads null; whether the names agree is worked out at each reading, so old claims are told rightly at once, and at D where the names differ.
- "Bob" and "Robert", a family name changed by marriage with nothing of the old one: different names. The member adds the other name to the record, or claims at D.
- A name found in part ("Orrin" for "N. Orrin") reads "it can't be told".
- A town whose name begins with a figure and a word ("100 Mile House") is refused as a street address, as is "94612 Oakland" where the place's profile holds no form of postal code.
- A fact withdrawn by another member is told to nobody by an item: the page shows it, with who and why. c8rw4e speaks of a wrong match; not built.
- Points 2, 5, 6, 7 of nja34w65s are ui/subjects' alone.
