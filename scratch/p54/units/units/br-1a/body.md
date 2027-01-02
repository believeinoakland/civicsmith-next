**What the evidence shows of a rule, worked out by fixed steps.** Unit 1a of [`determinations-answers.md`](docs/engineering/slices/contracts/determinations-answers.md) §8. It lands the contracts too: that paper, `found/rule-questions`, and the last section of `found/jurisdictions` (declared only; its code is unit 1b's).

## The contract
`found/rule-questions`, new and pure: no store, no clock, no network. `readList` takes a rule's list of questions or names every fault of it. `readLaid`, `standsIn`, `wholeSentences`, `termStands` and `daysIn` read a passage or a text. `workOut` gives one of the five outcomes with all it rests on, or what is missing. `sayings` gives the list's own sentences; `setBeside`, two teams' answers; `accusingWords`, where a member's words accuse.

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

## Found by a second reader, and mended
Each gave an outcome where the papers don't tell; each now reads not known, with a test:
- **A record read as silent, so "not followed":** by a sentence that joins another matter to the act ("Baker's continued"), denies the word, or takes the item off the consent calendar to vote on it apart; by a clerk's letter on one meeting only; by the minutes of one of two meetings on one day.
- **The next label's day taken for an empty one's** ("Answered: / Next review: 5 May"), and a due day for the day itself.
- **A part taken for the sum,** so "it asked nothing": "$45,000 per year", "$48,000 plus $9,000", a row of a table, a digit misread as a letter.
- **"Not yet approved" and "the motion to deny it was approved"** taken for an approval.

## A sentence answers only where all of it is known
A list of doubtful words can't hold every way of not saying a thing, and a false "not followed" of a named office is the worst fault there is. So it is turned round. A passage gives a yes, a no, an amount or a day only where every word of it is known: the list's own phrases, amounts, days, numbers and names, and a set of harmless words. Any other word leaves the question not known (`words_unknown`), and the sentence is named. Silence goes by the same: an item that names the act and can't be read is no silence.
- **A motion is told by how it ended.** "That this matter be adopted. The motion carried" is a yes; "the motion carried" alone says nothing. Oakland's minutes do record "be Not Adopted. The motion carried".
- **What is laid is widened to whole sentences,** so nobody can cut "the motion to deny" away.
- **An office counts only where the question speaks of it:** "approved by the clerk" is no approval by the council.

**What it read of real papers** (fetched on 27 December 2026; no script is kept):

| | Read | Left not known |
|---|---|---|
| Decisions in five of Oakland's council minutes, 2026 | 127 of 150 | "approved on introduction" (rightly: that isn't the last vote), "adopted as amended", page headings in between |
| Hayward, five meetings | 16 of 36 | motions that retell the resolution; every plain consent approval but one was read |
| Seattle, five meetings | 48 of 61 | minutes and calendars adopted, "as amended" |
| Days (sentences that give one) in 29 letters of clerks and offices that answer a request | 20 of 32 | a second day in the sentence, broken scans |
| Amounts in 32 titles of Oakland's award resolutions | **none** | a title is one long sentence with terms, options and raises in it |
| Amounts in 10 contracts and forms | none of 3 | "per fiscal year"; most are blank forms |

The readings made were looked through by eye, and none was found wrong. Letters are read by a few fixed forms ("received by this office on ..."), since hardly any is written in known words alone.

*Tradeoff:* **amounts are the weak place.** A contract's plain clause ("the compensation under this Agreement shall not exceed $72,000") reads; an award's title never does, so that amount needs the signed contract. Too few filled-in contracts could be had to say how often theirs do. A list can name a longer phrase as its own ("adopted as amended").

## A record searched by the list's own words
A member could search a record by a word that finds nothing, and it passed for silence. A term can now be the list's own phrases, always looked for, with no passage; without one, silence needs two different names of the act. A calendar of a calendar year (`yearly`) that names its year reaches from 1 January to 31 December, never past the day it was made; any other begins with the first day it lists.

`readList` now refuses a vote that "can be done but once", a search that begins no earlier than it ends, one chosen word as the only term, and a term or a thing done with no sample sentence.

## Limits
- What a list's second reader must still catch, since no program can: a term the record doesn't use, a search that begins too late, `once` for what can be done again, and samples made up. The contract says how.
- The words are for English alone; a place of another language reads nothing.
- Known words can still be put together so that they mean something else. The passage stands in the case, where anybody can check it.
- A member says which passage of a document on several acts is on this one; every reader of a case sees which.
- Only currencies that the place's words hold are read; the English list holds the dollar.
- `accusingWords` answers `null` until unit 1b brings the words.

## Checks
32 tests: the six steps against every combination, each kind of question and each way it isn't known, every order of laying, each fault of a list by its code, and the design's examples ($72,000 with a consent calendar, the 72-hour agenda, "promptly" after 212 days). One test holds every shipped list to `readList`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq