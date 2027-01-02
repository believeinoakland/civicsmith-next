# Reading 2 of claude/br-1399-b (dc11fd3862), by somebody new
Read line by line: 3aaf0d63, 22a4fb6d, dc11fd38, with what they stand on in filing-facts, filings, counsel-packets, case-judging (the check), determinations (pins) and publication. Nothing of weight 1 or 2.

## My own table, by the types, made before account-2b.md
| What | Who learns it / when it goes |
|---|---|
| `Approval.file/text/gone/left`, unsent, statement fell | reader who may see why: `statement_moved`; any other: `withheld`, and the page's `withheld`. Statement beside it: `stands` null, `withheld`. New approval: `statement_not_current`, reason `withheld`. Alike in all three |
| `basisMoved`, `movedBy`, both To-dos | by the call's own sight; the owners who see it: `approved_rests_moved` |
| `TextCite.movedFrom`, a packet's challenged finding, its file, `checkOwnWords` | every reader of that version; written only where the edition given was itself a published one that has the finding (`findingAt`) |
| `SentenceChecked.lacks` | to nobody as such; by `stays` of `beforeApproving`, null where the call may not see all that is cited |
| WORDS `words`, `fill.*`, `stays.*`, `file`, `mark.*.reason.*`; MARK, STAY, PROPOSED keys and `missing`; print, stamp, signature; search copy; the letter as sent | go with the document, by PASSAGE and `passagesIn`, in every version |
| WORDS `mark.*.why`, `stays_why.*`, `why`, `account` | a member's own reasons: stay (decided before) |
The same as account-2b.md, part 2. One difference: below.

## Mended
- **Weight 3** (src/quoted.ts, `quotedEarlier`): a quotation that version 1 had as document A's, and that version 2 found in B too, went from version 2 once B was removed and stayed in version 1. By the rule it goes with any document that has it. Now version 1 takes B up as well. New case in `quoted-again`, passed by `once`.

## Arch #45's answers of 16:06, held against the code: nothing to change
- (2) `isFromRecord` (stays.ts) spares a blank only while its source is neither `member` nor `changed`; a passage that a member changed is `changed` from then on, also in later versions, and all in it is asked about. Given back in the record's very words it is the record's again.
- (4) `movedFrom` is set in assemble.ts only where `citedNow` moved the finding, which it does only for an edition that `findingAt` finds among those published. No other edition can be named.
- (3) as built.
- (1) the words in the contract on a small number that follows from two larger ones are the small counts' worker's.

## Weighed and right
- `judgeFinding` counts withdrawn editions as newer, so a cite never moves backwards: `movedFrom` is always the older one. A published pin "falls with its own edition" when cited, so no cite moves later, unsaid.
- `shown` is used for `lacks` alone: it can't make a contradiction go, nor a fault of the page. Two equal sentences are one; words spared in one are equal in the other.
- 87b9's mend (`from: "member"` with the passage's document): found by `passagesIn`, `derive`, the search copy and the removal; not read as gone with the older file.
- A quotation within what the record filled in keeps the record as its source, so it stays spared.
- Older cases: `stating` (bo's file `withheld`), `withdrawn-alike` (`statement_moved`), `texts`, `readers`, `imported`, `expunging`, `owners-told`, `told-otherwise`: nothing else turns. New cases' arguments held against `PARSE` and the worlds' helpers: right.

## Left, weight 4
- A member who gives a withdrawn newest edition is refused "a newer edition", not "withdrawn", where an older one says the same: `citedNow` goes back to that one first. The refusal is right, its reason is off.
- A closing line in capitals with no stop ("Mayor Jones Resigned") reads as a name; so does a name alone on the last line of a wrapped sentence. Arch: a bare last line stays spared.
- bo's To-do still says "Send it" (`approved_unsent`) while the file is withheld: to say otherwise would tell them what nothing tells. By Arch's answer 1.

## For Arch
Blanks filled from the ACTION hold a member's own words (`acts` not empty: the addressee's role, whom it describes, `laws`, what each date `says`). A figure or name typed there reaches the letter unasked, since Civicsmith filled it in. Recommended: leave it so; by your words of 15:38 and 16:06 nobody changed it since. The other way is one condition in `isFromRecord` (`acts.length === 0`), and then the days in `dates` would be asked about too.

## Checks
Types of filings clean (src, test, test/workers). No type or contract changed, so nothing above it was checked anew. biome clean. origin/main not taken in: it has only docs since.
Runs: one, `quoted-again` by `once`, green the first time (run-read-2b.txt). Avoidable: none. The package's other suites are due as account-2b.md says.

# Added: typed blanks (Arch #45's other answer), BUILT
| Blank | Whose words | Asked about |
|---|---|---|
| `act`, `act_day`, `norms`, `findings`, `statement`, `addressee_body` | the record's | no |
| `venue`, `venue_how`, `team`, `today` | the profile's, the team's, the clock's | no |
| `addressee_role` | the registry's for an office; else typed in the action | typed: its figures. A name of whom the action speaks to may stand in any sentence (`namesFor`, filing-facts, older than 1399), typed by the writer too, so nobody is asked of it. Left so, and the contract says it |
| `addressee_described` | typed | yes |
| `laws` | typed, each with the norm it is held as, or none | yes, but for that norm's own citation: "§ 4" named as the rule "§ 21" is asked about. By the caller's sight of the norm |
| `dates` | each date's words typed, the day Civicsmith's | the words yes, the days no |
| `records`, `period`, `remedy`, `contact` and the rest | the writer's | yes, as before |
Told by `acts` of the fill: not empty exactly where a member's words of the action stand in it. `ofRecord` in filings src/stays.ts, some 25 lines; no type changed. A law that the record holds and the action doesn't name as a rule is asked about.
Older cases: none that approves a letter with typed blanks gives its own `stays`. slice/plans and app/plane write words without blanks; the helpers in filings give a reason for whatever is asked. ui/action's letters are made-up answers.
Run: `typed-blanks` by `once`, green the first time (run-typed.txt). `moved-and-spared`, which passed, is due again with the package, since src/stays.ts changed.
**For claude/br-1399-u:** merge this head. No op or type changed: `stays` of `beforeApproving` has more in it. Any sentence of the page that says what Civicsmith filled in is never asked about must leave out what was typed into the action. Made-up letters in ui/action need nothing.
