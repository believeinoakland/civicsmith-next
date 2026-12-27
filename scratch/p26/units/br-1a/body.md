**What the evidence shows of a rule, worked out by fixed steps.** Unit 1a of [`determinations-answers.md`](docs/engineering/slices/contracts/determinations-answers.md) §8. It lands the contracts too: that paper, `found/rule-questions`, and the last section of `found/jurisdictions` (declared only; its code is unit 1b's).

## The contract
`found/rule-questions`, new and pure: no store, no clock, no network. `readList` takes a rule's list of questions or names every fault of it. `readLaid`, `standsIn`, `termStands` and `daysIn` read a passage or a text. `workOut` gives one of the five outcomes with all it rests on, or what is missing. `sayings` gives the list's own sentences; `setBeside`, two teams' answers; `accusingWords`, where a member's words accuse.

## Who uses it
Nobody yet. Next are `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `tool/case-checker` and `slice/determinations`. `edge/words` gets the words of its codes here.

## What was read against the canon, and mended in the contract
Each of these could have stated something wrong, or differently for two teams with the same papers:
- **A late capture.** A page captured, or a record of the last publication, shows that a thing was there by a day, not since when. The list says so of the kind of document (`gives`), and the answer is then not known.
- **An unsettled reading of the law** came to "no measure". A question can now be `open`, and what turns on it is undetermined.
- **A page with several matters.** "Item 8 was continued" accounted for item 7, the contract, and its record read as silent. What accounts for an item now stands in the sentence that names the act.
- **A calendar that begins too late** told of no meeting before it: it must reach from the first day looked at.
- **A second search that finds what the first one's words missed** counts for both.
- **A contract of which only some pages were read** can't show that it gives no other amount.
- **"Not approved"** held "approved": a phrase inside a longer one isn't there.
- **A reading of an earlier version of a list** no longer counts as its second reading.

Also taken in for the first twelve lists: two ways to count a day, both tried; a record that is one file. What the form still can't ask stands in the paper's §9, each with what happens instead.

## Decisions, for whoever sees them otherwise
- **Not known, wherever there is doubt.** *Tradeoff:* outcomes will be fewer. A scanned contract gives no amount until a member has checked every page of it, and minutes read as a whole page often leave the vote not known until somebody lays the passage.
- **All ways are held in one decision diagram,** not counted out one by one, so 16 open questions cost no more than a few. *Tradeoff:* harder to read than a loop; a test holds it to the plain count, for all 1,458 combinations of the steps.
- **What an outcome rests on is told of each part of a turn by itself.** *Tradeoff:* where one question stands twice in a rule, a part may be named that no single way needed.
- **The words that make an exception** ("unless", "subject to") are this package's, for English alone. *Tradeoff:* another language's list isn't asked about its exceptions until its words are added.

## Limits
- In one sentence on two acts named by words alone ("Acme's contract was heard and Baker's continued") the word counts for both. Where they are named by numbers of one form it doesn't.
- A member says which passage of a document on several acts is on this one; every reader of a case sees which.
- Only currencies that the place's words hold are read; the English list holds the dollar.
- `accusingWords` answers `null` until unit 1b brings the words.

## Checks
30 tests: the six steps against every combination, each kind of question and each way it isn't known, every order of laying, each fault of a list by its code, and the design's examples ($72,000 with a consent calendar, the 72-hour agenda, "promptly" after 212 days). One test holds every shipped list to `readList`.

On `main` as it stands the type check of `slice/filings` fails, in its tests' `family.ts`, which lacks the `time` that `slice/action-dates` now takes. This doesn't touch it; `claude/br-3a`, `claude/sm-26-b` and `claude/sm-b6-import` each mend it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegpRA9n3KSAxbGLuaL
