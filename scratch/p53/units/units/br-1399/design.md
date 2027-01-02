# Item 1399 on paper (read on claude/br-joint-1396-c 383b49c7c4; nothing was run)
Paths are under `packages/`. Arch's words in `task.md` govern. "Decided" = by me, technical, with the ruling.

## 0. Order, builders, size
| | Part | Lines, about: slices | screens and words |
|---|---|---|---|
| 1 | A-14 with the breach that reads otherwise | 210 | 90 |
| 2 | B-7 a letter's quotation goes with its document | 150 | 40 |
| 3 | B-8 look at it again before it is sent | 45 | 30 |
| 4 | B-1 "bears it out" | 0 | 5 |
| 5 | A-17 with A-16 (A-17 alone would make A-16 worse) | 120 | 55 |
| 6 | B-3 an opinion in a letter | 70 | 20 |
| 7 | A-15; A-6; `breach_withheld` | 35 | 60 |
| 8 | A-18 (weight 3, public) | 0 | 12 |
Together some 940, guessed by reading. **Past 900 the weight-3 rest goes: A-18 is built last, and only if the count leaves room.** A-7 and the others are off already (part 8).

**Step S, the slices, now. Two builders beside each other, no shared file:**
- **Builder 1:** slice/norm-answers, slice/success-records, slice/docket-signing, slice/case-checks, in that order.
- **Builder 2:** slice/case-judging, slice/filing-facts, slice/filings, in that order; then slice/counsel-packets (two lines).

**Step U, the screens:** ui/action is taken from Port B's 1398, or from `main` once that is in. Landing order: 1396 with 1397, then 1398, then 1399.
- **Builder 1:** ui/matter, ui/published, last ui/subjects. In edge/words: `codes/slice-case-checks.ts`, `items.ts`, `outcome-screens.ts`, `outside/screens.ts`, `test/say.test.ts`.
- **Builder 2:** ui/projects, ui/document, then on 1398 ui/action, ui/question, ui/find. In edge/words: `refusals.ts`, `remedies.ts`, `action-screens.ts`, `screens.ts`, `codes/slice-filings.ts`, `codes/slice-project-journal.ts`. Its one sentence for `items.ts` stands in part 3: builder 1 puts it in. It makes no sentence with a placeholder, since `say.test.ts` is builder 1's.
- Between S and U ui/action's types fail (`approve_text` takes more): one landing.
- ui/case needs no change: `overSaid` (`docket-owed.ts:98`) draws `is` and `why` from the vocabulary.
- Port B's by its page: ui/action, ui/question, ui/find, ui/document, ui/subjects. **The coordinator asks its word before step U.** What is done in ui/subjects can be cut off whole.

**Contract bytes, now → after, about** (limit 100,000): norm-answers 94,955 → 96,300; success-records 51,165 → 53,700; docket-signing 96,482 → 97,400; case-checks 81,728 → 82,700; case-judging 94,674 → 95,600; filing-facts 54,179 → 54,900; filings 83,696 → 89,500. slice/determinations (99,599) isn't touched.

## 1. A-14: the team stands by a published breach no longer
**One rule (`ar00xf`, Arch 14:57):** an edition says "the rule was not followed"; the team's record doesn't say so now. Each owner who may see it is told which outcome, which edition, and how it reads now. Only what can't be read for a while, or a hidden change, tells nobody.

### Whose acts take it away
| Where | Acts (op) | What counts no more |
|---|---|---|
| slice/norm-answers | `take_back_handed`; `say_handed` anew (ends the agreement to the word before); `leave_out`; `lay`, `say_of_sums` (something speaks against, or gives way) | a vouching, an agreement, a paper laid |
| the same, by removal | `expunge_from_determinations` of such words | the words vouched for |
| substrate/time | `withdraw_participant`, `correct_participant`, `withdraw_event_relation`, another day attested, `withdraw_event` of a vote or an undoing | the act's day, whose act it was |
| substrate/norms, norm-binding | `withdraw_norm_fact`, `withdraw_norm_binding`, a new override, end or outside | that the rule was in force or bound the office |
| substrate/organisations | `withdraw_line` | that the office is part of the body whose list this is |
| slice/import, slice/docket-signing | `withdraw_acceptance`; `withdraw_editions` of every edition that states the finding | the finding beneath (`acceptance_ended`, `edition_withdrawn`, `check_void`) |
Where the act's own event was withdrawn `actsOver` tells that already, and the breach isn't told besides.

### Told from a paper unreadable for a time, or a hidden change
By how things stand, not by a list of feeds (`6vd4ys`). New in slice/norm-answers, `src/for-above.ts`:
```ts
/** How a breach that a norm read of a part fell: since when, and whether by something that counts no more or reads
 *  otherwise (`moved`), only since a paper can't be read, was limited or is gone (`paper`), or as its list was corrected
 *  (`list`). `null` while it reads so, or while nothing noted the change. Internal: no sight. */
export const breachFell: (answers: NormAnswers, of: ActAndNorm, part: ListPart | null, within: CallContext | null)
  => { readonly since: Instant; readonly by: "moved" | "paper" | "list" } | null;
```
From the last row of `HAD` with outcome `not_followed` on that part (`samePart`; spellings and `isOwn` as `partsBroken` has them), `since` = its `until_at`. First that fits:
1. The `CHANGED` row of the same `pair` and `at` with `did = 'restated'` has a `by_actor` → `moved`. (`note` writes both with one `at`; each act first notes what moved beneath, with `by` null, so that row is the member's alone. A copy put back lacks it and goes by 2 to 4; no column is added.)
2. The row's `moved` is `list` → `list`.
3. One of the row's `documents` doesn't count now (`countsHere`: out of use, held back, limited elsewhere, gone), or a part of the working that reads otherwise is held by a removal or has `unread` → `paper`.
4. Else `moved`.

So: an agreement taken back while another paper is unread → told (1). A paper unread first, the agreement taken back meanwhile, the paper read again → told then (4). A paper limited to another project, removed for good, or not read → nobody (3; item 1394, reading 1). Told at once after an act in norm-answers, at the next firing after one beneath.

### slice/success-records, `src/over.ts`
New `breachesOver(state, ctx, project, as)`, beside `acts` and `outcomes`. For each determination of the signed document and each of its `rules` with `!("none" in rule) && rule.worked.states.is === "not_followed"`:
| First that fits | Answer |
|---|---|
| `actIs(...) !== "counts"` | none (`actsOver`) |
| the call doesn't see the determination, or that norm is `withheld` or reads `null` to it (`heldSeen`) | `null`: "couldn't be looked for", over or not (1394, reading 4) |
| the whole reading (`heldWhole`) is `not_followed` on that part, and the newest of its line (by `standing.by`) isn't `undetermined` | none |
| it is `followed` or `asked_nothing` on a part that covers it (`coversPart`) | `why: "no_breach"`, since `readsSince` |
| the newest of the line is `undetermined` by `check_void`, `acceptance_ended` or `edition_withdrawn` | `why: "undetermined"`, since `fell.at(-1).from` |
| the same, only by `check_unread`, `acceptance_unread`, `source_moved` | none |
| else (`undetermined`, `no_measure`, no list, another part), and `breachFell` says `moved` | `why: "undetermined"`, since its `since` |
| else | none |
Each: `is: "breach"`; `carried` = `[determination, norm, portion ?? "-", part?.key ?? "-"].join(" ")`, the same each time, so that an entry which discloses it ends it; `says: rule.says`, public words; `determination`. Mend the comments at `:1-5` and `:33-34` ("an item of the determination's own tells of it" is untrue) and CLAUDE.md, "Which outcomes of an edition are over". Cures and harms stay.
slice/case-checks `contract.ts:1178-1206`: `is` gets `"breach"`, `why` gets `"undetermined"`, with the one rule.

### Who is told what
| Owner | Reads |
|---|---|
| sees the determination and all of that norm | docket page and To-do: edition, the words published, how it reads now, the way to the act |
| something of the norm is withheld, or doesn't see the determination | docket page only: something couldn't be looked for. Never the cause, nor that anything changed |
| took it back themselves, as an owner | the same To-do as the others |
| a member who is no owner | nothing (`kmjrr7`) |
Whose act it was is told nowhere here; the act's page tells it to who may see it.

**The To-do says which outcome** (now only "would have to disclose something"). `LateDisclosure` of slice/docket-signing gets `stated?: { readonly says: string; readonly reads: "over" | "undetermined" }`, filled by slice/case-checks `late.ts:73-90` for every outcome with words; `DocketOwesCode` gets `outcome_over`, `outcome_undetermined`; `owedWords` (`items.ts:172`) gives them where `stated` is there, `says` cut by `shortened`. `late_unsure` stays first, the new code its `detail`. Lists: `OWES.says`; `items.ts` of edge/words (`docket_owes`); `say.test.ts`.
- `outcome_undetermined`: "Edition {edition} says in public: “{says}” Your team's record leaves that undetermined now. Say so on the docket, publish a next edition, or withdraw this one."
- `outcome_over`: the same with "Your team doesn't stand by that any more."
- over-is `breach`: "A rule that it says wasn't followed"; over-why `undetermined`: "What your team's record holds leaves it undetermined now."

**It ends** once the norm reads not followed again on that part, a docket entry discloses it (`answers: { late }`), a newer edition is the newest, or the newest is withdrawn.

### What the one who takes it back reads beforehand
New look of slice/success-records, told to no model:
```ts
/** Takes things of the record by their ids, 50 at most: determinations, norms, events, offices; and answers each rule that
 *  the newest standing edition of a published case says wasn't followed and that one of them bears on. */
export const breachesPublished: Op<{ readonly things: readonly string[] },
  { readonly stated: readonly { readonly thing: string; readonly case: Id<"CASE">; readonly edition: number;
    readonly title: string; readonly determination: DeterminationId; readonly norm: NormId;
    readonly portion: PortionPath | null; readonly says: string }[] }, ArgumentsMalformed | TooMany, "look">;
```
By `publishedCases` of slice/publication, the newest edition if it isn't withdrawn. A thing bears on it as the determination, as `rule.norm`, or as the event or office of `inLine`. **Only of a determination that the call sees** (`heldSeen`); of any other nothing is said, not even that there is more (`8vc2p7`): the edition is public, but that this event or office is the one it speaks of needn't be.
Words (`outcome-screens.ts`), one sentence everywhere, with a link to the edition: "Edition {edition} of “{title}” is public and says: “{says}” If this counts no more, your team's record may leave that open. The edition stays as it is, and the case's owners are told."
- **ui/matter:** in `rule.ts` beneath that rule's statement, always; and right before `handed.ts:80` (`takeBack`), `:135` (`handedForm`, where a word stood), `leaving-out.ts:183`.
- **ui/subjects:** before `withdraw_event` (`timeline-withdrawn.ts:127`); once at the head of what withdraws a norm's facts and bindings (`standard.ts:719`, `:762`, `standard-provisions.ts:196`, `standard-outside.ts:91`, `:163`); before `withdraw_line` (`person-lines.ts:106`, `person-offices.ts:70`).
- Not at `withdraw_acceptance`, `withdraw_editions` and ui/settings `ties.ts:222`: the To-do afterwards covers these. ui/document has no act that takes such a thing away.
- In each of the two: the op in `src/ops.ts`; slice/success-records in the case that calls `misnamed` and in `package.json` (new for ui/subjects).

### Cases
New: `success-records` `breach-over.cases.ts` (agreement taken back → both owners told, given again → gone; reads followed → `no_breach`; paper limited → none; an owner who can't see it → `null` before and after alike; event withdrawn → only `act`; superseded), `norm-answers` `breach-fell.cases.ts`, `docket-signing` `outcome-stated.cases.ts`. Turned: `success-records` `outcomes-over`, `event-withdrawn`, `withdrawn-since`, `edition-says` (a published breach is among the answers now; bo's `[null]` may become two); `case-checks` `outcome-over` (whole answer); `docket-signing` `owed`, `late-in-part`, `family`.

## 2. B-7: a quotation goes with the document it is from
**The rule for filled passages carries it; no second way of removing.** As a version is kept (the caller of `keepVersion`, `prepare.ts:175-200`), each quotation found becomes a hidden blank: the kept words have `“{{quoted_a}}”`, the marks outside it, and a `FILL` row `quoted_a` with `from: { changed: [documents] }` and one passage `{ of: documents, bare }`. Names are `quoted_` and letters (`BLANK`, `values.ts:98`, takes no digit). Then `derive`, `filingsExpunged` (same member, ground, hold, locked copy), the approved files, letters as sent (`PASSAGE.source`), digests, marks (`forgetSentences`) and the search bundle follow with no change of theirs.
- **Found** (new `src/quoted.ts`): a stretch between a pair of quotation marks whose letters, digits and marks (`bareWords`) stand together in a text of a document that **its own sentence cites**: what `Quotable` (`accusing.ts:114`) gathers, each text with its `document`; where not there, the whole text of those same documents. By the writer's sight. No likeness, no least length. In several documents: all of them, and it goes with any (`PassageHeld.of`). `Quotable` is exported for it.
- **Not of it:** words of a finding, a determination, a norm, an observation, another team's case, the team's own letters; words without marks.
- **Nobody sees the blank while it is filled:** one `wordsGiven(state, of)` in `held.ts` puts it back, for `Eyes.writtenIn` (`eyes.ts:75`); `blanksShown` leaves it out; `filings` `own-letters.ts`, `as-sent.ts` are read once for who takes the raw words. `wordsFilled`, `wordsWritten`, `partsLeft` are right already. Once gone, the blank stands in the words and `blanks` has it with `value: null, why: "passage_removed", at` (contract: name is `BlankName | QuotedName`); given back in a next version it is `blank_unknown`, so the member writes something else.
- **Approval:** a version with such a place is refused by the new code `passage_removed` (`PassageGone`, in `ApproveRefused`; `refusals.ts`: "This letter quotes a document that was removed for good." / "Write the next version without that quotation."). A filled blank goes on as `blank_open`.
- **"No version with it stays approved":** one predicate in `standing.ts`, `isApprovalGood`: it stands, and its file is whole or that version was sent. For `approvedBy`, `approvedAt` of `textsOfAction`, `reminded`, `owners-told.ts`. The row stays in the history, `gone: "expunged"`. The contract's table of an approval gets: standing | a passage of its file is removed before it is sent | counts no more, for good.
- **To-do:** it ends; `itemOf`'s `emptied` goes. The writer is told as of any removed passage: on the letter's page, its place and the day. Recording a letter that went already isn't refused.
- **Who removes the document reads first:** new look `lettersQuoting: Op<{ document: string }, { letters: readonly { text; action; sent: boolean; approved: boolean }[] }, ArgumentsMalformed | DocumentUnknown, "look">`, by `slotsDrawn` and `textSeen`, filled passages too. ui/document `keeping.ts:1385`, before the ground: "These letters quote it. The passage goes from each with the document, and one that isn't sent can't be sent as it is.", each with its link. Always beneath, whether any is listed or not: "A letter that you can't see may quote it too, and loses the passage alike." (`8vc2p7`). Op in ui/document's `ops.ts`; slice/filings in its `misnamed` case and `package.json`.
- Versions kept before have no such blanks; nothing is installed, so no step is needed.
- Cases: new `quoted.cases.ts` (found; read back letter for letter; removed → gone from every version, file and the sent copy; refused, not reminded; without marks it stays; a hold makes a locked copy). Turned: whole answers with a quotation in `accusing*`, `sentences`, `own-letters`, `expunging.cases.ts` (`:401`: an emptied one is no To-do); ui/document `document.test.ts`.

## 3. B-8: something under an approved letter moved
| Who | Reads |
|---|---|
| who approved it, whatever moved | To-do `approved_basis_moved`; on the page that something it rests on has changed |
| of these, who may know that the act's event was withdrawn | besides, that it was, as recorded by mistake, and the way to the act |
| who may see nothing of the cause | the same first words, and that the cause isn't shown; never "withheld" of their own statement |
- `basis.ts:210`: `basisMoved` goes by what is so: anything of `restedOn` stands otherwise, or `restsOnWithdrawn(eyes)`; `statementsMoved` likewise. It sets `eyes.withheld` no more. Arch's word over the contract's silence (`contract.ts:83-88`, "what moved"), which is written anew. `TextSeen` stays by the call's sight.
- `OutgoingShown` gets `movedBy: "event_withdrawn" | "untold" | null`: where `restsOnWithdrawn(eyes)`; where the call may not see all that moved.
- `outgoing.ts:262`: to whoever approved it a fallen statement is `statement_moved`, never `withheld`.
- ui/action: while `basisMoved`, unsent, and the approval is theirs, the file isn't offered. In its place: "Look at this letter again before you send it. Something it rests on has changed since you approved it. Approve it once more, or write a next version.", with the form of `approving`, whose approval replaces the earlier. "Record that you sent this" stays (`ej45e4`). Of `event_withdrawn`: "The event of the act was withdrawn since, as recorded by mistake. The act's page leads to who did it and why."
- `items.ts`, `approved_basis_moved`: "You approved a letter that isn't recorded as sent, and something it rests on has changed since. Look at it again before you send it."
- Turned: `withdrawn-alike` (two callers still read alike, both `true`), `stating.cases.ts:168, 272-280, 348`, `given.cases.ts:349`, `date-unfound.cases.ts:61`, `texts.cases.ts:244`; ui/action `send.test.ts:152`, `cover-file`, `rule-otherwise` (`movedBy`).

## 4. B-1: never "borne out" of what wasn't tested
- **The case, looked at first:** no page of ui/case or ui/published, no signed word (slice/case-words), no line of the checker says of a sentence without a fault that it is borne out. Nothing public changes.
- `screen.send.borne`: "The figures, days, names and quotations in this sentence were looked for in what it cites, and none is missing. Whether what it cites says the rest is for you to read."
- The same check of a member's own account, `codes/slice-project-journal.ts:48-49`: "Nothing that was looked for in it is missing from what it cites"; "Something in it isn't in what it cites, or it cites nothing". `language_unread` (`slice-filings.ts:91`): "Civicsmith can't check a sentence in this language. Read for yourself whether what it cites says it."

## 5. A-17, with A-16: the approval lists what is in nothing it cites
| The sentence, stated as fact | At the approval |
|---|---|
| a figure, day, name or quotation of it is in nothing it cites (`sentence_fact_not_cited`) | listed, with what is missing: the member changes it, or says why it stays |
| it cites nothing, and has one | the same |
| it cites nothing, and has none (a salutation, a request) | not asked; one line says that some sentences cite nothing |
| contradicted, accusing, or pointed out and unresolved | refused, as now |
| opinion, question or own doing; can't be checked in its language | not asked |
- **filing-facts** `evidence.ts:298` (`checked`): a fact with no cite is run once more with one empty thing cited, and the first word missing becomes the `said` of its `sentence_unsupported`. So taking a cite away is no way round.
- **filings**, `beforeApproving` answers besides `stays: readonly { sentence: string; missing: string; said: Written | null }[]`, `said` the caller's earlier reason where it covers. None of it is among `refusedFor`.
- `approveText` takes besides `stays: readonly { sentence: string; why: Reason }[]`. One listed, not covered and without a reason is answered by the new code `sentence_stay_unsaid` (facts: each `sentence`; `refusals.ts`). **Decided:** "rewrites each or says why" has no third way, and "never refused for that" holds, since any words do; the form asks beforehand, so the code is met only where something came meanwhile. A name not listed is `sentence_unknown`.
- Kept with the approval: table `STAY` (`act`, `outgoing`, `version`, `place`, `sentence` key, `missing`, `stated`, `cites`, `from_act`; exported, bundle `outgoing`); the words in the slot `stays_why.<n>` of the approval's act.
- **A next version asks only for what changed:** the same member, text, sentence key, cites, way of stating and missing word are covered, and the new approval points there (`from_act`). Anything else is asked anew, nothing filled in beforehand (`jszacq`). Another member who approves says their own.
- `Approval` gets `stays: readonly { sentence: string | null; missing: string | null; why: Written; at: Instant }[]`. Expunging: the reason with the approval's act (`slotsOf` takes `stays_why.*` besides `file`); key and `missing` with the sentence's words (`forgetSentences`, as `MARK`).
- **Later readers:** whoever reads the letter's page sees under the approval each such sentence, who said why, when and in what words, also once it is sent. The file, its stamp and the addressee have nothing of it.
- **ui/action** `text-approve.ts:147`: each listed sentence, what is missing, a field "Why it stays as it is", and that changing the letter is the other way; left empty: "Say why it stays, or change the letter." "Nothing stands in the way." only where nothing is listed.
- **The page's promise, wrong now,** `screen.send.sentences-says`: "Each sentence is set beside what it cites. What the record contradicts stops the letter, and so do your team's own words on whether a rule was followed, or that somebody lied, is guilty or the like. A figure, day, name or quotation that is in nothing a sentence cites stops nothing: as you approve, you change the sentence or say why it stays."
- **A-16:** `beforePreparing` gives each point `sentences: readonly string[]` by filings' own splitter (`sentencesOf`), and `marksOf` (`text-prepare.ts:518`) gives each the point's cites, in place of its regex: "P.E.B.L. § 21" has its cite, and each sentence of a longer passage too.
- Cases: new `stays.cases.ts`; one in filing-facts for the uncited figure. Turned: each call of `approve_text` needs `stays`: `plans` `matters.cases.ts`; `filings` `texts`, `kept`, `cover-apart`, `saying`, `sentences`, `own-words`, `contract-types.ts`; `app/plane` `program.cases.ts`; ui/action `send`, `rule-otherwise`. `project-journal` `words.cases.ts` (`said`).

## 6. B-3: an opinion in a letter (item 1087; Arch 15:00)
1. **It goes out in words that say so.** As a version is kept, a sentence marked `opinion` that doesn't say so begins "In our view: " from then on, in the member's words themselves and in its mark's key; so what is read, approved, sent and compared are one. Before the quotations of part 2 are looked for; placed by `sentencesAt` and `filledAt(...).at`. A question stays as it is. In a letter in another language nothing is put in, and the page says that the sentence has to say so itself. `screen.send.stated-as-help` tells both beforehand.
2. **Not pointed out for its cites:** filings' `sentencesShown` leaves out `sentence_unsupported` and `sentence_fact_not_cited` of an opinion or a question. `checked` itself and a member's own account stay.
3. **"This reads as a statement of fact":** the program of a case (`1ps0f1`), not a second one. slice/case-judging draws the `whyOf` of `seemsMismarked` out into `sentenceSeems(sentence: Pick<Sentence, "as" | "text">, given: { names; claims }): { why: readonly SeemsWhy[]; saysItsView: boolean }` (`saysItsView` by its `BELIEVES`, for 1), and `seemsMismarked` goes by it. filings asks it with **no names** ("the name alone is no reason") and the claims of the findings cited; `SentenceShown` gets `seems: readonly SeemsWhy[]`, empty for a fact. Not `pointed`, which would refuse: it stops nothing and asks for no words. Page: "This reads as a statement of fact. State it as one and cite what shows it, or reword it.", with the reason by `caseJudgingSeems`. "The Harbour Master signed behind the Selectboard's back." is seen (`reads_as_fact`).
4. Contradicted, rule-breaking and accusing words refuse it as now, however it is marked.
Cases: new `opinion.cases.ts`; one in case-judging beside `marking.test.ts`. Turned: `sentences.cases.ts` with `as: "opinion"`, whole `SentenceShown`s (`seems`) in filings and ui/action.

## 7. The rest
- **A-15.** filing-facts gets `citedNow(state, asked)`: a published finding at an edition that isn't the newest is taken at the newest that stands where its claim there is the same (`findingAt`; as `newestWith` of slice/determinations, `e2accy`). In filings `sentences.ts:264` (`citeJudged`), so that beginning and a next version both pass, and in `points.ts:109` (`claimed`); in slice/counsel-packets `assemble.ts:168`, `show.ts:240`, which refuse alike. Where the newest says otherwise or has it no more, the point gets `newer: "otherwise" | "without"` and no cite; `accountOf` and `marksOf` leave it out, and the page says "The newest edition doesn't say this. Look at the act again first.", with the link to Matter. `remedies.ts`, `prepare_text` and `revise_text`, `edition_not_standing`: "Open the act and look at it again. Then begin the letter from its outcome as it stands now."
- **A-6.** One wrong lane: ask `question_reading` in place of `team`, and offer its `records` as questions by `found.record` and the part `words` of `shown`. ui/projects `looking.ts:45-46, :106` (**ours**); ui/action `start-seen.ts:260`, `counsel-seen.ts:351`, `choosing.ts:363, :413`; ui/question `seen.ts:513`, `citing.ts:137` (into `RECORDS`, less the page's own question), `:216`; ui/find `explore-seen.ts:288`, `choosing.ts:32, :106` (**these three Port B's**). The dead `team` arms go. The cases hold an answer as slice/find gives it: ui/find `taken-back.test.ts:29` makes up one that never comes.
- **`breach_withheld`** (`refusals.ts:1697`): "Something that this rests on is withheld from you, or the event of the act was withdrawn, so you aren't told all of what the evidence shows here." / "If the act's page says that its event was withdrawn, bring that back first. Else ask somebody on the project who may see it to do this."
- **A-18** (ui/published `case.ts:120-136`): the other editions leave the head line for one of their own beneath it, "Other editions:", each as its link with "(withdrawn)" right behind it, not as a red mark. Words in `outside/screens.ts`.

## 8. Left out, and why
A-7, A-3, A-4, A-5, B-9 (weight 3 and 4, past the limit); A-8, A-9, A-10, B-11 (ui/case isn't opened); A-11, A-12 (the signed text: a landing of their own before a first case); A-1, A-2, A-13 (Port B's, with substrate/analysis); B-2, B-5, the rest of B-6.
**Notices closed whole:** nwfsbj2rd (it asks for the member or the owners; the owners are told), ny1vy48k6, nvmz6sak3, nr0pc0w4f, nb88s3kpf, nen1zyz6p, n47f38m6b; nhdkqectd if A-18 is built. **In part:** nak7qjn3r (the third walk's report; **`ids.txt` of 1396, line 9, closes it whole: Arch has to know**); n5ck463gh (A-16, A-17, B-1, B-4; not all of B-6); n4v5zecds (A-6; not A-7 nor its older parts); nz0gy96na (the lane alone).

## 9. Rows for Arch (the words are Arch's)
| Entry | What changes |
|---|---|
| `ar00xf` | A published breach is told too where the record leaves it undetermined, unless only because a paper can't be read, is limited or is gone (overtakes item 1394, reading 1). Who takes back what it rests on reads first that an edition states it |
| `xr88q9` | A quotation typed in quotation marks and found in a document its sentence cites is a passage of it; such an unsent letter is approved no more; who removes the document reads which letters quote it |
| `0c0fxw`, `vfprv3` | Something moved: look again and approve once more before sending, in the same words whatever the cause |
| `v0sc9r`, `wh5t51` | Who approves changes each sentence of fact with something that is in nothing it cites, or says in their own words why it stays. An opinion goes out as one, and is asked about where it reads as a fact |
| `1ps0f1`, `33kt9c` | The same program for a letter's sentences; the page says what was looked for |
| `e2accy` | A letter takes a finding at the newest edition that says the same |

## 10. Open, for Arch; I go by the first answer unless told otherwise
1. An edition that says **followed**, where the record now shows a breach: not built; `ar00xf` lists breaches, cures, harms and successes.
2. A finding whose publisher withdrew it (`source_moved`), and a list that a release corrected, while the outcome is only undetermined: no member's act, so nobody is told. If "whatever makes the team no longer stand by it" means these too, two rows of part 1 turn, a line each.
3. B-8 tells the writer that something moved also where only a paper hidden from them did. That follows from "the same words whatever the cause" and departs from `8vc2p7`: say so in the fold.
