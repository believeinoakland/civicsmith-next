# The split held against the old contract
Old: 99,988 bytes. New: slice/filings ~84,000, slice/filing-facts ~54,000 (the design guessed 82,500 and 42,000).

## Who learns what, by the To-do, held against the code
| Reader | The code |
|---|---|
| owner who sees the cure | owners-told.ts `toldOf`: `gate(...).acts.owns`, then `rulesOtherwise` by that call's own sight |
| owner who doesn't | `rulesOtherwise` gives nothing (`isCuredApart`, `isRuleToldOtherwise` ask the caller's sight): no item, no empty one |
| the writer, no owner | `acts.owns` false: nothing; their own reminder (`items.ts`) is untouched, its code goes by `basisMoved`, never by `otherwise` |
| another member, a case's reader | the same; one a published case lets in holds no `acts.may` |
| an administrator | as ownership and sight have it |
| an AI | `actOnText` wants a member's session: nothing |
| what the item names | the letter, the action, the norm by its citation as the caller reads it; never the paper |
Left by the feed: an owner who marks it done ends it for every owner who has it (`markItemsDone`), so a second owner can see it go.

## Each sentence of the old contract that isn't found again word for word (listed by script, comment by comment)
1. The head: "Templates are ..., beneath; packets ..., above, which takes from here what a text and a packet must say alike" -> filings' head, which names filing-facts too; the last clause in filing-facts' head.
2. "a paragraph of its own, 'Civicsmith states ...' and then `civicsmithSays` ..., with the act called ...; the part of the rule ... are in it" -> filing-facts, rule "Civicsmith's statement outside the team" (said of the office's number too, nwrncrcn1); filings' rule says it by `statedTo`.
3. "Of a cure that not all the project sees `otherwise` alone tells" -> filing-facts, of `rulesToldOtherwise`; filings, with the owners' To-do.
4. "What a member asked bears out no statement of fact" -> filing-facts, a rule of its own.
5. "they would still stand here" -> filing-facts: "in the text".
6. FilingsStart: that on sources tells what a document is called outside; `source_unnamed` stands at FilingFactsStart.
7. BlankFilled's pointer names one rule, since the passage's stands in filings. TextCite, RuleOtherwise, FILINGS_ITEMS, rulesToldOtherwise: first words alone; the last says in full what it took from `beforeApproving`.
Every other sentence is in one of the two word for word; the rules "the day of an act" and "the norms a text names" are whole in filing-facts.

## Where the move had to touch more than names
- `State.moved` of filings calls `readAnew`. The five functions for packets begin a moment themselves (`State.anew`), as their handle did. Called by filings they reset facts alone, where filings' own moment was reset too: nothing is written between.
- Passages come from facts as words, and filings bares them (from-record.ts `baredOnce`): a stretch of a letter sent is bare already and is left as it is. What is kept is the same byte for byte by reading. `GivenSeen` digests the words in place of their bare form: opaque, and under this copy's secret, so a page open over the change is read again.
- whether a passage's other documents are held is asked of the record each time there, without filings' memory of it: the same answer.
- Eight handles leave FilingsStart, `answers` besides the design's seven.

## The office in a statement (nwrncrcn1)
Alike: a letter and a packet (one function), and the act's line of a case (`thingCalled`, the same numbers of `actNamed`).
Not alike: the statement in a case (`stateRule` of slice/case-facts, given the label by slice/success-records src/stating.ts:192, held again by slice/case-judging and tool/case-checker) and on a determination's page (slice/determinations src/saying.ts) say the name alone. To change the case's would change what signed cases are checked by, so it wasn't done here.

## The statement, every place by the types (after Arch's word of 1 January, 12:53)
| Place | How it goes on |
|---|---|
| slice/success-records src/ruling.ts `ruled`, the one caller of `stateRule` for a case (stating.ts, left-out.ts, for-cases.ts come by it) | gives `thingCalled` of `act.office` and `act.named.office.numbers`; `binding.body` stays the name |
| slice/case-facts `stateRule`, `civicsmithSays`, `thingCalled` | unchanged; the office is given to them in words |
| slice/case-judging src/rules.ts `isStatedSo` (preparing, signing, publishing, importing, the checker) | either form |
| tool/case-checker src/rules.ts `agrees`; src/specification.ts | either form; told |
| slice/case-document (page, `againstOfficeStated`, evidence) | shows `says` as it stands; the office beside it had the numbers already (`officeCalled`) |
| slice/case-checks: cut-rules.ts | `says` is cut whole where the act is cut, and the act is where the office's number was read in an unlooked paper (`actsFrom`): holds for the number in `says` |
| slice/case-checks moved.ts, slice/success-records moved.ts, slice/determinations `markOf` | compare marks and `act.named`, never `says` |
| slice/success-records earlier.ts, slice/case-document before.ts (next edition) | compare what each rule reads, and its part |
| slice/case-signing, slice/publication, slice/public-read | carry the signed text; judge by slice/case-judging |
| ui/case, ui/published, ui/matter, ui/ai | show it as given |
| slice/determinations src/saying.ts (the page) | `officeTold`, by what the reader sees |
| slice/use-counts | another statement, of a policy; not touched |
