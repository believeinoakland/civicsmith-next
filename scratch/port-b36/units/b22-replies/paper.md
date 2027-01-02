# Paper: the mends of the group "replies" (branch claude/sm-b22-replies, read at ec5dece4c, 1404 included)

Read, not run. Paths are under packages/. **BLIND** = shows or hides something, or changes a contract. **PLAIN** = may be built at once.
Lines are code and tests together. "Before" texts are main's, "after" texts are the paper's.

## 1. n99eszxb2 (G17, D24): "no reply is recorded" after a reply. BLIND, first. ~190 lines

**Example.** Request sent 2 Nov, due from the clerk by 7 Nov, reply of 16 Nov recorded. Queue, home, actions and the action all go on saying that no reply is recorded.
**Cause, confirmed.** slice/action-dates `src/items.ts:138` (`PASSED_AS`) picks the code by `owedBy` alone; `readingOf` (`src/shown.ts:49`) knows only `settleClock`. The pages have only `stands` and `owedBy`: ui/action `src/shown.ts:141,168`, `src/action.ts:43,85,99`, `src/action-asking.ts:72`, `src/actions.ts:43`; ui/home `src/item.ts:169`, `src/home-waiting.ts:40`. Not in the notice: a date owed by "undetermined" says "nothing is recorded, and nobody has said whose date it was" and gets the same silence box, so it is untrue in the same way.

**Which letter counts (one function, `repliedTo(eyes, date)`, in action-dates `src/readers.ts` or a file of its own).** Asked only of a date that stands `overdue` and that isn't `us`. The last entry of `eyes.entries(action)` (already in the order things happened) that:
- `is === "received"` and `stands` (one taken back counts for nothing: "no reply is recorded" is then true again);
- isn't the entry that carries the date (an acknowledgment that names 20 Nov is no answer to 20 Nov);
- `answers === date.entry`, or stands after `date.entry` in that order; where `date.entry` is null, any;
- isn't `came: "found_elsewhere"` with `saidBy: { other }` (a paper quoting a third party is no reply of theirs). The office's lawyer writing to the team counts; so do words of whom nobody can say whose they are.

"After it in the order" is needed: a reply that names no letter is taken to answer the LAST sending (`answeredBy`, slice/action-keeping `src/fold.ts:62`). After a reminder of 10 Nov, the reply of 16 Nov answers the reminder, and by `answers` alone the request would still read "no reply".

**Contract** (slice/action-dates; `ClockHeld` follows, being `Omit<ClockShown, "toldBy">`):
```ts
/** `replied`: of a date that passed and isn't the team's own, the last letter recorded as come in that may have brought
 *  what was due, with its day where that is one day; else `null`. Whether it did is a member's word (`settleClock`). */
readonly replied: { readonly entry: EntryId; readonly on: string | null } | null;
export type DatePassedCode = "no_reply_by" | "reply_recorded" | "reply_recorded_undated" | "ours_not_done" | "date_passed";
// reply_recorded comes with `day` and `came`; reply_recorded_undated with `day`.
```
**Item.** `owedBy: "them"` with `replied` gives the new code. Same kind and same `key`, so it stays one item, once, and a snooze stays. Its options then are `settleClock` first, `recordReceived`, `askFromAction`; `recordNoResponse` is left out, since it is refused where the sending is answered. `date_passed` stays: "nothing says how that ended" is true either way.
**Callers.** slice/escalation, plans, filings read `stands` and are untouched. ui/home `MOVES`: both new codes "ours" (somebody of the team has to judge); `pressing` must then answer a phrase of its own BEFORE `move === "ours"`, or home counts it as "of our own dates passed". ui/action: `isSilent` also wants `replied === null`; `pressing` in actions.ts splits `them`.

**What a member reads.**

| Where | Before | After, a reply recorded |
|---|---|---|
| queue, home, actions | What is named here was due from them by {day}, and no reply is recorded. Did one come? | What is named here was due from them by November 7, 2026. The last reply recorded is of November 16, 2026. Has what was due come? |
| the same, its day not one day | same | What is named here was due from them by November 7, 2026. At least one reply is recorded. Has what was due come? |
| home's count | 1 no reply recorded · their move | 1 past a date, with a reply recorded · our move |
| actions' count | past due, with no reply recorded: 1 | past due, with a reply recorded: 1 |
| the action, the date | no reply is recorded by the day it was due, November 7, 2026 | it was due from them November 7, 2026. The last reply recorded is of November 16, 2026. This date is still open. |
| the same, owner undetermined | nothing is recorded, and nobody has said whose date it was: … | nobody has said whose date it was: November 7, 2026. The last reply recorded is of … This date is still open. |
| the action's box | Nothing is recorded by the day it was due. If a reply came, record it below … (and "ask why no reply has come") | A day has passed, and a reply is recorded. If it brought what was due, say so beneath that date, with the day it came: "Say how this date ended". |

None: every text as before. Several replies: the last alone, the sentence is true of one and of several. Several dates: each by itself; the old box shows where one at least is silent, the new where one at least is replied to, both where both.
**Who sees what.** `entriesOf` gives every entry of an action to whoever sees the action; a paper that this member may not open leaves the entry in its place, with `held` null and `withheld` (slice/action-keeping `src/letters.ts:48-127`). So a member who may not read the reply already sees in the action's list that a reply of 16 Nov is recorded. They get the same new sentence, which names no paper, no writer and nothing of what it says. Items are raised only for `sight === "sees"`; one let in by a published case sees the same list of letters by `clocks`. Nothing new is told to either.
**Never firmer.** Nothing settles the date by itself, nothing says late, met or broken. `overdue` stays, and so does "Its day has passed".
**D24.** ui/action `src/actions-needs.ts:63` hands the values over raw. Put ui/home's `daysWritten` (`parts.ts:84`, 12 lines) into ui/action `parts.ts`. project-dashboard is ui/projects `src/dashboard-steps.ts:329`: see "Notices" below. This part is PLAIN.

New cases: (action-dates, one new file) a late reply; an early one; one that names the reminder; one taken back; the letter that carries the date; a third party's words in the press; a reply whose paper cy may not see, read by ann and by cy; an entry-less date. (ui/action, ui/home) one replied, one silent, both. Old cases that stay true: told.cases.ts:93,120,239 (no replies). To be given `replied: null`: ui/action `test/drawn.ts:65`, ui/matter `test/plan-given.ts:142` (Port #41's: one field, only if its types stop). edge/words `test/say.test.ts:413` gains `came`. home.test.ts:575 keeps its code.

## 2. nr5819zrn (D22, D1): deferring is the team's; an overdue duty names nothing. BLIND. ~260 lines

**Cause of D22, confirmed.** `decideNoticed` with `project: null` ends the item for all (slice/understanding `src/noticed.ts:220`, `isPut`); ui/home `src/acts-asked.ts:644` says nothing. The feed's `whatIAnswered` can't know it. Worse than noticed: **nothing brings it back**. A decided finding opens only when more is found; the act is declared reversible and so bears no mark, which by w872jp means "does something the member can undo".
**Contract:**
```ts
decideNoticed … readonly decide: "adopted" | "deferred" | "set_aside" | "open";   // "open": no reason needed; undoes the side's last decision
NoticedDecision.did: "adopted" | "asked" | "deferred" | "set_aside" | "reopened";
NoticedState: "open" | Exclude<NoticedDecision["did"], "reopened">;   // one reopened is "open"
DecisionOf.did: Exclude<…, "asked" | "reopened">;                     // the pursuit record is as it was
```
`sideOf`: a last decision `reopened` stands "undecided". `decisionsBy` passes over `reopened` as it does `asked`. No new power: any later decision already replaces an earlier one, an adoption too.
**ui/home.** (a) In `deciding`, before the buttons, where `project === null`: "This is for the whole team: it leaves every member's list, with your name and your reason, until more is found. Anybody can bring it back, under “What you answered”." Where a project decides: "This is for everybody in the project, with your name and your reason." (b) In "What you answered", for everybody, a section "Left for later or set aside for the whole team", from `noticedFindings({ project: null, states: ["deferred", "set_aside"], after, limit })`, without those whose `decision.foundSince` (they are back on the list): what it is, "Left for later" or "Set aside", by whom, when, the reason, and "Bring it back" (`decide: "open"`).
None: the section isn't drawn; where `unread` isn't empty it says that some could not be read. Several: a row each, paged.
**Who sees it.** `noticedFindings` gives only what this call sees as noticed NOW, so an obligation this member may not see gives no row and no count. **Not `noticedDecisions`:** that answers a decision with who, when and why though `said` is null, and would tell of a hidden finding here. The reason goes through `withholdsNoticed` as today.

**Cause of D1, confirmed.** `src/items.ts:128-137` (`untitled`, code with a count); `readOverdue` (`src/sources.ts:213`) holds the occurrence and drops it. The obligation was read under this caller's sight, so its act and day are theirs to see.
**Mend.** `readOverdue` keeps on `Found` the obligation's act (`obligationOf(…).fields.performance.act`) as the title of the instance and `day`, the last day of the newest occurrence's `due`, only where that is one whole day (`precision: "day"`); the office by `entityOf` under this caller, else left out. Two codes beside the old one, which stays for what gives no day or no office:

| Before | After |
|---|---|
| An obligation is past its date. Overdue: 1. | One: "Past its date: “publish the amended lease of Pier 7”, owed by Harbour Master, due January 30, 2026. Was it done?" (`overdue_named`: `act`, `who`, `day`) |
| An obligation is past its date. Overdue: 3. | Several: "Past its date 3 times: “…”, owed by Harbour Master, last due January 30, 2026. Was it done?" (`overdue_named_times`, with `count`) |
| What it was found in: 1 > and more: 1 | What it was found in: 1 > "publish the amended lease of Pier 7", linked to its page |

A question, as 4vgeqc has it; it doesn't say "nothing shows that it was done", which would be untrue for a member who may not see what met it (6t0dsw). `derivation.how` keeps the old code. The act's words are a member's: quoted, and kept nowhere new, since items are worked out at each read. **The instance must be the obligation (`DUT-`), not the occurrence, for the link; its `key` and what is kept as "had" stay the occurrence's.**
Old cases: slice/understanding noticed.cases.ts:403 stays (source). say.test.ts:463 gains `act`, `who`, `day`. New: one, several, another member who may not see the obligation (no item, no row), deferred by ben, seen by gil, brought back by gil; found since.
Consumers of `did`: ui/projects `src/objective-noticed.ts` and `objective-seen.ts:118,156` ask by states and compile unchanged; edge/words `codes/slice-understanding.ts:17` wants a word for `reopened` ("Brought back").

## 3. nf597768c (queue)

1. **D10, "Compare the two". BLIND (it shows text). ~120 lines with n8j5b8n0x 1.** Cause confirmed: ui/home `src/acts-asked.ts:310-342` draws the likeness alone. Mend: `asksForActs` (`src/acting.ts:79`) asks, after `newerCopiesNoticed`, for each leg `readContent({ document: cited, address })`, and for a copy with `survives.at` `readText({ document: newer, from: { place: at }, limit: 3 })` (new in ui/home `ops.ts`). `sideBySide` of two: "The words cited" and "The newer copy, from where it is most like them", each with a link to its document.
   - `at` is one piece of the newer text, which may begin before or end after what was cited: hence "from where", and beneath it main's own "These are the words where the passage begins. It may be shorter, or go on further in the document."
   - Not found, or undetermined: the words cited, "Nothing like these words was found there" or main's why, and the link; no second text is guessed.
   - A text this member may not read: each side answers for itself. `readContent` with `words: null` gives main's reason ("These words are kept inside your team…"), refused gives the shell's refusal. **Then a line above the acts: "You can't read both here. Open the two documents before you decide."** The acts stay: which copy is cited is the member's choice, and adopting is refused by the program where it must be.
   - "Nearly the same words" stays (it is so by the count) and is followed by "and the difference may matter: read both."
   - What differs is not marked: no entry asks it (6g50yn: "adopt or keep"), and a mark that misses one changed figure is worse than none.
   - None: main's text. Several: one pair under the other.
2. **D21, folding. PLAIN. 35 lines.** `groupDrawn` (`src/queue.ts`): a quiet press at each heading, "Fold away" / "Show these again: {count}", kept in the screen's `Memory` as `folded: readonly string[]`. Not the shell's `fold`, which starts closed. New items under a folded heading: the heading keeps its count and main's "New" mark.
3. **D11. PLAIN (words), 15 lines.** `screen.queue.did-none`, before "You haven't answered anything yet.", after "Nothing is listed here yet." Beneath the list, always: "What you decide about a citation, a member's field or something noticed is kept there, and isn't listed here." What is for the whole team stands in the section of notice 2. `did-means` is a protected word and stays.
4. **D23: no flaw, to be closed.** w872jp: only an act heavier than reversible bears a mark, and `decide_noticed` is reversible (slice/understanding `declare.ts:469`). What was wrong is that it could not be undone: mended in 2.
5. **D2. PLAIN, 10 lines.** `named` (`src/item.ts:94`) writes "and more: 1" after no name. With no name at all: "{count} with no name here". So "It rests on 1 with no name here."

## 4. n8j5b8n0x (question)

1. **D10, second place. BLIND, with 3.1.** `newerOf` (ui/question `src/working.ts:416-470`): the words cited are already known (`shown.known`, by `wordsOf`, `targets.ts:288`); the newer by `readText` at `survives.at`, asked in `into` (`src/seen.ts:573`) after `newerCopiesOf` and for the notices beyond it. Same layout, same texts, same keys as in ui/home. For grade A: no second text ("The same words, at the same place" is told).
2. **D12. PLAIN, 6 lines, words only.** By 6qe22n a newer copy is asked about only on demand, so the page may not ask as it is drawn, against what the notice proposes. The page's sentence is made to say what it covers. `moved-none`: before "Nothing that could be read here has changed. Whether a newer copy …", after "Nothing is listed here. This list doesn't tell of newer copies of a document: whoever cited it is told of those on their queue, and whether one still holds a passage is asked at the passage itself." `second-looks-none`: "No finding is listed here as needing a second look. Newer copies of documents aren't told of here."
3. **F15. PLAIN, 45 lines.** ui/question `src/targets.ts:571-579`. Figures by the trace's last `share` or `ratio` step, as ui/subjects `calculation-page.ts:383-402` does: "It came to 124 of 200, 62%" (a share), a ratio "3 of 4, 0.75", else as now, and "out of {whole}" where only a denominator is known. Copy the four small functions; ui pages don't import each other. The same `accepted` was called a check: "checked by ann" becomes "accepted by ann", and "nobody has checked it yet" becomes "nobody has accepted it yet". With `numerator` or `denominator` undetermined: no share is drawn, main's figure stands.
4. **D8. PLAIN, 30 lines.** Under each grade field (`citing.ts:80`, `working.ts:172`) of a cited thing whose `leg[axis]` has no letter: "The record gives it no grade yet." and what raises it (`RAISES` of `strength.ts:89`, by its first bound with no letter; else `raise-edge` or `raise-capture`). `letter_unearned`, before "Choose a lower one, or add what would earn it.", after "Leave the grade out or choose one no stronger than the record's, or add what would earn it." In `citing.ts`, before anything is cited, main's help alone: the leg isn't known yet.
5. **D9. PLAIN, 12 lines.** `supportShown` (`strength.ts:215-240`): each reason with its axis: "…, ¶2. Capture: It has not been established. Connection: It has no grade." `unratedOn` names the axis already.

## 5. nnxmg3vdk (action)

1. **G16. Cause elsewhere. BLIND.** The page's list is right: `RECEIVED` is the closed list of `ReceivedStage`, and 1j8n2m, wdnkz7 want records, a fee, a denial. slice/action `src/letters.ts:243` refuses a REPLY whose stage the law doesn't name, though action-keeping keeps `stageInLaw: false` and the page has words for it (`action-letters.ts:250`). To offer only what is taken would leave "Records" unrecordable wherever a profile lists no `production`. Mend, 1 line and a test: of a reply only the wrong kind of action is refused; what the TEAM sends stays as it is (letters.cases.ts:89,124 are both sendings). **slice/action isn't this unit's: the coordinator asks Port #41 for that line, or raises the notice below.** Nothing in ui/action.
2. **G15. PLAIN, 25 lines.** Cause confirmed, at two places the notice didn't name: `dating.ts:122` (a proposed date, not :343) and `shown.ts:152` (`lawOf` puts the action's law before the rule's own citation). Mend: `lawOf` takes the citation of `due.trace` first where `basisKind` is "rule", else the action's law. Before "A law or an order sets this deadline. Test Stat. § 1.100", after "… Test Stat. § 1.140", the same as beneath. Where the citation is kept from this member, `trace.citation` is null, and the action's law must not be put in its place under "sets this deadline": then no law is named, and "withheld" is told as today. For a proposed date the field reads "Which law of this action it belongs to" (before "The law that sets it") and its refusal "Choose which of the action's laws it belongs to first." The own form (:343) stays: there the member says it.
3. **G18. PLAIN, 12 lines.** The holder is lost in substrate/organisations (nbarsswsf, raised). `heldBySaid` (`shown.ts:100`) says nothing for null. It is null both where the record names nobody and where this member may not see who, so one sentence for both: "Who holds it today can't be told here." It must not say "nobody". On the action's own page alone, not in the list of all actions.

## 6. nbpaxtmm3 (requestRecords)

1. **G11. PLAIN, 12 lines, in ui/shell.** Cause confirmed, but not `start-judged.ts`: the timer of a typed field keeps the `paused` of the draw it was typed in (ui/shell `src/given.ts:177-183`, 500 ms), and `request-start.ts:171` writes `{ ...memory.start, ...some }` over what was pressed meanwhile. The same loses the first of two fields typed within half a second (ui/action `start-judged.ts:57`, `naming` in ui/projects, ui/matter, ui/question). Mend at the one place: `GivenHere` keeps the last drawn `paused` of each field by name (a Map, set at each draw) and the timer calls that. One case: typed, pressed, drawn anew, the pause runs out, both stand. ui/shell's suite runs in ci alone. If ui/shell can't be had, nothing here mends it well: a notice then.
2. **G12. PLAIN, 25 lines.** The template says it (made-up town, `test-port-ellery.ts:957`); no blank holds what is asked. In `approving` (`text-approve.ts:100`), for a records request whose asked words are read and don't stand in the letter's sentences, white space apart: "What you asked for here doesn't stand in this letter word for word: “…”. If the letter needs it, change its words." It hinders nothing. Asked words withheld or gone: nothing is said.
3. **G13. BLIND (it touches kept marks), 12 lines.** slice/filings `src/splitting.ts:44` (`goesOn`): a mark followed by "§" ends nothing. "Stat." alone stays (it can end a sentence). The splitter runs at every read, of approved texts too (`sentences.ts:55,168,232`, `accusing.ts:240,283`, `expunge.ts:348`), and finds a mark by the sentence's words: see "rows" below. And `screen.send.unsupported`: before "It states a fact and cites nothing that shows it.", after "It is taken to state a fact, and cites nothing that shows it." (`StatedAs` has no value for a sentence that only asks, so the page can't offer one; a new value is more than this flaw asks.)

## 7. ne0ck4bea (home). PLAIN, 25 lines

**A5.** `offers` is right by its contract: kernel/ops `offered` (`dispatch.ts:270`) goes by the caller's class, never by capabilities. ui/projects `projects.ts:419` asks the member's own facts. Mend: `mayStart(view)` in ui/home (`offers` and (`administrator` or `create_projects`)) at home-begin.ts:125 and home-projects.ts:194, 230, 240. Ann then reads main's "may-not-start" with whom to ask. home.test.ts: every made-up member that starts a project needs the capability: search before the first run.
**A10.** edge/words `wizard-screens.ts:587`: "choose Other" becomes "choose “Somewhere else”", the page's own name. These are words Bob approved: tell him.

## Order, rows, sizes

1. n99eszxb2 whole (action-dates, edge/words, ui/action, ui/home). 2. The plain ones, by package: ui/action (5.2, 5.3, 6.2), ui/home (3.2, 3.3, 3.5, 7), ui/question (4.2 to 4.5), ui/shell (6.1). 3. slice/understanding with ui/home (2). 4. D10 on both pages (3.1, 4.1). 5. G13 (6.3), if it stands the look at kept marks. Each package's suite once, after all of it.
**Migrations: none.** `replied` is worked out at each read. `decision.did` is TEXT without a check, and takes "reopened"; an older program that read such a row would take it for a decision, and none is put back over a newer copy. Marks on a letter's sentences are kept by the sentence's words: in a letter that has "Stat. §" already, the marks on the two halves are found no more. In a draft they are made anew. For an approved or sent letter the builder first reads whether a mark that is lost changes what stands of it (a sentence then told as unsupported, or a mark's words dropped at an expunging); if so, G13 is left out of this unit and the notice stays open, being of weight 4.
About 800 lines, 6 suites (ui/shell in ci).

## Notices ready to raise

- **slice/action `StageRefused`, flaw:** "A reply to a records request that is 'Records', a fee or an extension is refused (`stage_refused`, src/letters.ts:243) wherever the place's records law names no such stage (the made-up town names four). What came back is a fact of the reply (wdnkz7, 1j8n2m); `stageInLaw: false` says beside it that the law has no such stage. To do: of what came back, refuse a stage only on an action that is no records request. What the team sends stays."
- **ui/projects `dashboard`, flaw:** "The words of an item stand with the machine's day ('due from them by 2026-11-07'): src/dashboard-steps.ts:329 gives `summary.values` and `detail.values` as they come. ui/home's `daysWritten` writes them out."
- **slice/escalation `evaluateResponse`, flaw, by reading:** "`unansweredBy` (src/attached.ts:101) counts a sending as unanswered where no reply `answers` it. A reply that names no letter is taken to answer the last sending, so after a reminder the first request still counts as unanswered, and once the reply is judged 'nothing came back' may be recorded. `replied` of slice/action-dates (`ClockHeld`) tells it of the date."

## Decided here, as rulings, each with its tradeoff

1. **A recorded reply ends the words "no reply", and never the date.** Any letter come in after the sending counts, whichever letter it is said to answer. Tradeoff: a reply about something else also turns the sentence into the question, so that a real silence is told less loudly; the date stays open and listed until a member settles it. The other way round would say of an office what isn't so.
2. **Whoever sees the action is told that a reply is recorded, also one whose paper they may not open.** The action's list tells them so already. Tradeoff: they are asked a question that they may be unable to answer; they aren't told why.
3. **What is put off for the whole team can be brought back by any member, with no reason asked.** Tradeoff: two members may undo each other; both acts stay in the record.
4. **The two texts are shown side by side and what differs isn't marked.** Tradeoff: the member has to read; no mark can mislead them.
5. **A page that may not ask says what it leaves out** (D12), rather than asking against 6qe22n. Tradeoff: two pages must be read together.
6. **What a reply is, is a fact, and no law's list refuses it** (G16). Tradeoff: a stage may stand on a request that the law has no name for; the page says so.

## Not checked against the code, for the next worker

Everything above was read, nothing run. Causes called "confirmed" were read at the lines named. These points were not:
- **n99eszxb2:** that `recordNoResponse` is refused where a reply is held is from its contract and the refusal's words, and holds only for the addressee's own reply. For a letter in somebody else's words (the office's lawyer) it may be taken: weigh whether to leave it out there too. Not looked for: every place that builds a `ClockShown` or `ClockHeld` (three test files were found by `reminder: null`); whether plan-given.ts is typed so that a missing field stops it; how ui/home orders the acts.
- **nr5819zrn:** the signature and sight of `entityOf`; the form of `due` with several candidates; whether the obligation's page opens by a `DUT-` link from an item; what the pages of a project draw for a last decision `reopened`; that every reader of `did` was found (one search was made).
- **nf597768c:** D10: what `readText` gives for `from: { place }` with a limit of 3 (other pages use 1), and how a refusal of it is drawn. D21: that `Memory` outlasts a refresh of the feed. D2: which kind of thing had no name in the walk.
- **n8j5b8n0x:** D12: that the newer copy doesn't come by `reevaluations` too is from the page's words, not from slice/question-reading. D8: that both form places have the leg at hand (citing.ts surely not before the passage is chosen). F15: that `readCalculation` gives this page the `trace`.
- **nnxmg3vdk:** G16: that nothing further on (a step's product, escalation) relies on the refusal. G15: action-taking.ts:171 has the same label for a proposal's law and was not read. G18: `holderToday` and organisations' `holderAt` were not read; the cause is the notice's.
- **nbpaxtmm3:** G11: read in the code, never made to happen; that a redraw always comes within the 500 ms is assumed. G12: where an action's asked words stand on `Action`, and that `Text.sentences` has the blanks filled. G13: how approved letters keep their marks.
- **ne0ck4bea:** that an administrator without `create_projects` may create a project is copied from ui/projects, not read in kernel/authority (`projects.ts:232` asks `holds(…, "create_projects")`); the wizard's canon entry y1ahmd was not read.
- **slice/escalation's notice text:** by reading `attached.ts` and `edges.ts` alone; `evaluateResponse` itself was not read, so whether "nothing came back" can really be recorded there is open. Check before raising it.
