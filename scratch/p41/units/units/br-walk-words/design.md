# br-walk-words: words and days that the cited text doesn't have

**What stood already.** substrate/office-acts asks a reader given by the composition root (`registerTextReader`) as the words are given, keeps the answer with them (`inText`: true, false, or null where the text wasn't read whole), and the power's page draws it. substrate/ties fills a like slot. No other package judges it; datasets reads statements and drops `inText`.

**The one way.** `inText: boolean | null`, everywhere with that meaning: the cited text, as it was read, has it / was read whole and hasn't it / that can't be told.
- Judged once, as the act is made, before it writes, by a reader that the root registers. Kept with the row. Never a reason to refuse a member: a scan may be read wrongly.
- Told wherever the words or the day are told, with who entered them: "These words weren't found in the document's text as it was read".
- obligations: `Adoption.inText`, of the clause named, asked of the passages the source cites (the portion's where one is named, else the norm's; the contract clause's; the report's; practice's). White space, curly or straight quotes and kinds of dash don't count; every other character does. `registerTextReader`.
- time: `DatedFact.inText`, of the day, asked of the cited passage; and `Attestation.inText`, its dated fact's. `registerDayReader`. The day is looked for by found/recognisers' matchers in the view's language: "14 September 2026", "September 14th, 2026", "14th day of September, 2026", 2026-09-14, 14-Sep-2026, 9/14/2026 as the place writes it. `false` only where the passage was read whole and nothing left in it could be that day: a date with no year, one that two orders read differently, a month's name or a dotted date that the matchers don't take makes it null. An imprecise date is never `false`.
- A date found not to be in its passage isn't the document's own: `ownDaysOf` and `statedOrder` leave it out, as one marked stale, and so does the date a contradiction gives a side. It stays with the fact and with every event it attests, marked.
- datasets: a frozen table's `reason_said` and `decision_said` have two more values: `not_found` (every statement's words were found not to be in their document) and `not_checked` (that can't be told); the cell beside is then not settled. The office's own words that were found decide first. like-cases needs no new code: such a reason is `reason_not_told` and such a decision `ending_not_told`, counted apart.
- Both readers are made in app/plane (`src/in-text.ts`) over intake/text's `passageParts`.

**norms.** `boundNotStated: "end"` carries `lastKnown: { on, by }` where a member recorded a day on which it was still in force, before the one asked. On the one day that a version's start is stated to be, with no end stated, it is in force, by that start.

**What is recorded already.** Rows from before have no answer and read null: "it can't be told". Nothing is asked again behind anybody's back; entered anew, they are judged. Tables frozen before stay as they were (append-only).

**Not marked, and why.** What an AI proposes: labelled the machine's until a member takes it up, and judged then; the exchange with an AI is being designed anew, so nothing there is refused now. An act owed, why a source is a dependency, a practice's statement: the member's own words, told as such. An exception's words: no page enters or draws one. A testimony's date: told as the member's word already. Figures of money: read as given, their form is another branch's.
