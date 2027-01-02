# U2 read by a second reader (1fb6bbd873; merge e9fee5d21c; 1af13374a8)
Result: the docket's part is sound; three faults of words and one missing rule mended in **127c800406, which nobody but its writer has read**. No test was run. Claude/br-p1-u4 merged without conflict. Type checks clean: edge/words, ui/case (with what they rest on). Biome clean. origin/main not merged in. Contract of slice/docket-signing: 99,309 bytes.

## 1. My own table
N: an entry of the newest edition that says otherwise. M: one that says "borne out". A sees everything, B misses a paper.
| Docket's last standing word | Record to this owner | Owed | Ends | Verdict |
|---|---|---|---|---|
| none | as stated | nothing | | right |
| none | otherwise, undetermined, lost a document | that, by its key | an entry; as stated again; a newer edition | right |
| N | the same way | nothing | | right |
| N | another way | the new way | an entry | right |
| N1 then N2, two ways | as stated | N2 named; if N2 is taken back, N1 | both back, or M | right, one To-do at a time |
| N | as stated | names N | N back, M, newer edition, open again | right |
| N, then M | as stated | nothing | | right |
| N, M, then M back | as stated | N again, since M went | as above | right |
| N, M, then N back | as stated | nothing, M is true | | right |
| M | otherwise | the way, M isn't true | an entry | right |
| N of an older edition | as stated | nothing | | right |
| N of an older edition | otherwise | owed anew only if its key names the edition | | **rules and carried outcomes do; an act's key doesn't: for U6** |
| N, newest withdrawn or lost in a copy | any | nothing; `untold` | | right |
| N lacking in a copy | as stated | names N, since the edition; can be taken back by number | | right |
| M lost in a copy | as stated | "may be on the docket already" first | | right |
| any | can't be told | nothing but `untold`, the same with a hidden paper or without an answer | | right |
| N signed by B (undetermined: B's papers of the act are gone) | A sees another paper, so as stated | A is told to take N back; then B is owed it again | **never** | **owed for ever. Cause in U1's `over`; the rule is now in the contract** |

`answersOwed`, the To-do and `docketOwes` all go by `othersOf`, so an owner can sign exactly what they are told of.

## 2. nw0pn2wtw
- **Mended:** "This edition names nobody the case is about. File it as from somebody else." was untrue where the text names the sender and the member mistyped it: any name standing in the text is taken. Following it would have cost the sender the right of somebody a case is about. It now says that the edition lists nobody and that this name isn't in its text, and to try the text's own words first. Granting the right works (`standing_granted`, then filed as its holder).
- `before`: right for a listing, restated or not, a receipt, several earlier ones, and kinds that can't contest.

## 3. The like places
docket-inbox's list is right, and the only one over `NotNamedInCase`. The three fixtures are right; two more, untyped, lacked `before` (ui/case test/docket.test.ts, test/listed-back.test.ts) and would have read `undefined` once U7 shows it: added.

## 4. What is handed on: so, but not all
**U1, before it lands (success-records, `over`):** `stands` of a **rule** is given to an owner who sees a hidden paper of the act while the project's others read `undetermined` (`EVENT_GONE`): `ruleEnded` doesn't ask `isActLost`, as `isActKnown` does for the act. The same for a cure or harm (`outcomeLost`), and for a success whose own-acts test reads otherwise for somebody. Simplest: give `stands` only where the same question by `ownSight` of the project says `stands` too; else nothing, and not `null`. Read on 899e09aabe and the files then uncommitted.

**U6 (case-checks late.ts), beside left-u2.md:**
- `act_withdrawn` does need `of`. Its key must also name the edition: `act_withdrawn <carried> <edition>`, `of` the same, the other way `... borne_out`. Without it an entry on edition 1 answers a withdrawal after edition 2, and nobody is told.
- left-u2.md names no `code` and no `values`. Give a code of its own in `LateDisclosureCode` (say `outcome_borne_out`) with words: `outcome_over` reads "states an outcome that your team stands by no longer", and ui/case's `overSaid` would look up a word for a `why` that isn't there. Values: `is`, `says`, `determination`.

**U7:** as left-u2.md says; `disclosing` of a `borne_out` offers only an entry, so the way to take `entry` back has to stand beside it.
**ui/projects `metSince`:** so. The heading and the "late" word are both untrue of it: leave it out there (one filter on `late.stated?.reads`), or give it a row of its own. Still no unit has it.

## 5. Cases
All three new files were held against the ops and the world's helpers: nothing wrong found. Older cases with a whole `late` or `told`: none turns. The case on two editions in owed.cases signs on edition 2 and isn't touched.

## 6. 1af13374a8
- "No day is given here as this document's own": true beneath a passage laid, a keeper's, a list looked through and a day held, with or without a copy's day; in the signed words and on the public page alike. The old words also stand in docs/engineering/slices/contracts/case-form-answers.md:244, a record of its time, left.
- **Mended:** the two sentences for a case prepared before were untrue where the program's checks changed and not its words (`lookedOf` in case-checks src/moved.ts: form, checks or page). Both now say "writes or checks cases otherwise", and to prepare the case again in either case.

## Also mended
`stated_borne_out` said that an entry says something "doesn't hold"; the entry may say only that it is undetermined. Now "says otherwise of something that edition N states".

## Left
The notice on calculations and another team's work, which have the same untruth (slice/case-checks `LateDisclosureCode`, weight 3): its id stands beneath. Runs as in left-u2.md.
Notice: nb37g643z (raised 1 January 2027).
