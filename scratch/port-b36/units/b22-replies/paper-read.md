# The paper "replies", read against the code

Read at ec5dece4cf, by reading alone: no test run, no code changed. My own view of n99eszxb2, nr5819zrn, D10, G13 and G16 was made before the paper was opened.
**This governs over paper.md.** Where it says nothing of a part, the paper holds. Paths are under packages/.

**READY TO BUILD**, with the changes below. **G13 is left out** (its splitter; one sentence of words stays). Weighing findings: W1 to W8.

## Findings that weigh

### W1. A reply whose day isn't known still reads "no reply is recorded" (n99eszxb2)
The paper counts a reply that "stands after `date.entry` in that order". The order is `asHappened` (slice/action-keeping `src/fold.ts:54`): an entry with no known beginning and end sorts FIRST, and one known only as "November" sorts by 1 November. So a reply of an unknown day, or of "November" to a request of 2 November, would count as before the sending.
**Build instead** one pure function, exported from slice/action-dates's contract, since W6 needs the same rule:
```ts
/** The replies recorded that stand and may have come after a sending, as far as their days tell, whichever letter each is
 *  said to answer; of no sending (`null`), every one. In the order given. Not one found elsewhere in the words of
 *  somebody named who isn't the addressee. */
export const repliesAfter: (entries: readonly EntryShown[], sending: EntryId | null) => readonly EntryShown[];
```
A reply `r` counts for a sending `s` when `r.is === "received"`, `r.stands`, `r.entry !== s.entry`, it isn't (`came === "found_elsewhere"` and `saidBy` is `{ other }`), and one of:
- `r.answers === s.entry`;
- both cover exactly the same known span (the same day): `r` stands after `s` in the list given;
- else `latest(r) ?? +∞` is later than `earliest(s) ?? -∞`, by `bounds` of found/civil-time.

Where `s` isn't among the entries given, treat it as `null`.

| Letter | Ends "no reply is recorded"? |
|---|---|
| the addressee's own, to the request, to a reminder, or to none named | yes |
| the office's lawyer, or anybody else, writing to the team | yes |
| words nobody can say whose they are, to us or found elsewhere | yes |
| the office's own words found in the press | yes |
| a named third party quoted in the press | no |
| one taken back | no; the old sentence is true again |
| day unknown, or known only as a span that may be later | yes, with the undated sentence |
| wholly before the sending | no |
| the letter that carries the date, or that states it, or one before that | no (W2) |

### W2. The letter that set the date would count as the reply to it
`HeldClock` has two letters: `entry` (what carries the date) and `said` (what states the day for the other side, `src/held.ts`). The paper excludes `entry` alone. A date stated on the request with the basis "the other side said so" in their acknowledgment of 5 November would read "The last reply recorded is of November 5".
**Build:** `replied` takes the replies that are in `repliesAfter(entries, date.entry)` and, where `date.said` isn't null, in `repliesAfter(entries, date.said)` too, without either of those two letters. Do NOT compare with when the date was stated (`date.at`): a member may state a legal date after a reply came, and that reply is still recorded.

### W3. "The last reply recorded is of …" must be true of several
Where one counted reply has no single day, it may be later than the dated one. So the day is told only where EVERY counted reply is on one day (`theDay`, `src/days.ts`): the latest of them. Else the day is `null` and the undated sentence stands ("At least one reply is recorded").
Nothing drawn uses the entry's id, so the field is smaller than the paper's:
```ts
/** Of a date that stands `overdue` and isn't the team's own: that a reply is recorded that may have brought what was
 *  due, with the day of the last where each is known to the day; else `null`. Whether it did is a member's word
 *  (`settleClock`). */
readonly replied: { readonly on: string | null } | null;
```
It is built from `eyes.entries(date.action)` alone, never from the whole record, in `clockHeld` (`src/shown.ts:64`); the item asks the same function.

### W4. The new field reaches escalation, where the letter may be withheld
`Attached.dates` is `Omit<ClockHeld, "action" | "reminder">` (slice/escalation `contract.ts:590`), filled by a spread (`src/stages.ts:61`). There `attachedTo` leaves out a letter that a published case withholds (`src/attached.ts:66`), but `replied` would still tell that it came, and when.
**Build:** the type becomes `Omit<ClockHeld, "action" | "reminder" | "replied">`, and stages.ts:61 drops it. Nothing there needs it.
Every other place, checked, tells no more than the action's list of letters does (`correspondenceShown` gives id, day, whose words and `stands` to whoever sees the action, also with the paper withheld):
- `clocks`, `readAction` and `actions` (`next`), `clockOf`, `courseOf`: the same sight as the list, the same for one let in by a published case.
- filings `dateSays` (`src/basis.ts:32`), plans, plan-replies `timeline.ts:117`, the calendar file (`src/file.ts`): pick their own fields; nothing new gets in, and no approval or plan "moves" by it.
- a published case, exports and copies: nothing is stored.
- the feed keeps of an item its kind and id alone.
- the assistant's tools `clocks`, `readAction` and `actions` answer the field, and `correspondence` is its tool already. **Change no `purpose` text in `declare.ts`:** what an AI is told is held (item 1337 and later.md). Say in the account that the field is in those answers.

### W5. `recordNoResponse` is NOT refused for a lawyer's letter
Settled: `silence` (slice/action-keeping `src/write.ts:299`) refuses only by `sendingStands(...).by`, and that is a reply with `own`, which is `saidBy === "addressee"` (`src/held.ts:134`). So a silence is taken beside the lawyer's letter, beside words of unknown origin, and for the request where the reply answers the reminder. The paper's reason ("since it is refused where the sending is answered") is wrong; its act is right.
**Build:** the item with a reply leaves `recordNoResponse` out in EVERY such case, because the item then asks something else. The form on the action's page (`silence`, ui/action `src/action-recording.ts:451`) stays as it is: recording a silence there is the member's own statement. slice/action-keeping isn't touched.

### W6. slice/escalation: "nothing came back" can be recorded though the office answered. Weight 1, part of this unit
Confirmed by reading `evaluateResponse`. Request 1 December, due 23 December; reminder 10 December; the office's reply 20 December, naming no letter, so `answers` is the reminder. A member judges it "denied". Then `found: "none"` is accepted: `waitingOf` is empty (judged), and `unansweredBy` (`src/attached.ts:101`) still holds the request open with its date `overdue`.
**Smallest mend,** in `unansweredBy` alone:
```ts
const open = new Set(
  entries.filter((one) => wasSent(one) && !repliesAfter(entries, one.entry).some(isReply)).map(({ entry }) => entry),
);
```
`answered` goes. `isReply` stays the office's own words (the contract judges only those: a lawyer's letter can't be named in an evaluation, so barring `none` by it would leave no evaluation possible at all). `edges.ts` stays: what proposes the stage is a fact either way, and the reply stands beside it. `NotUnanswered` in contract.ts: "or of no sending of an attached action after which no reply of the office's own came does a recorded silence, or a date …".
No dead end: a judged reply can be judged again, and a new sending after it opens silence anew.
**Cases** (a small file of its own, `test/reply-after.test.ts` with its `workers/reply-after.cases.ts`; model: `stages.cases.ts:187-249`):
1. sent 1 Dec, sent 10 Dec, date 23 Dec on the first, received 20 Dec without `answers`; brought to `response_evaluation`; judged `denied`; then `none` is refused `not_unanswered`, naming nobody.
2. The same action, a third sending of 21 Dec with a date of 22 Dec of theirs, passed, no reply since: `none` is accepted.

Existing cases stay true: one sending each (stages.cases.ts:239-249).

### W7. A brought-back decision of a project would hide what the team decided (slice/understanding `isPut`, `src/noticed.ts:220`)
`isPut` reads the null side only where NO project of the member's decided. A project's `reopened` row would count as a decision: a finding of no project that the team had set aside would come back to that project's members and to nobody else, though nobody undid the team's decision.
**Build:** one place says that a last decision `reopened` is no decision: `sideOf` answers `last: null`, `isOpen: true` for it. Everything that reads `side.last` then agrees: `isPut`, the states asked for, and `findingShown(...).decision`, which is `null`, so ui/projects draws nothing new for it.
- `decisionShown` in `decideRun` and in `noticedDecisions` still gives the row with `did: "reopened"`: that is the history.
- `readNoticedRun` calls `lastOf` directly: have it use `sideOf(...).last`.
- `findingsRun`'s set of findings the project decided on may keep the reopened one: it then stands `open` there, which is right.
- `last` in `shownAll`, and `adoptedInto`, stay by `lastOf`: a reopened adoption is no longer adopted.

**`decide: "open"`:** no reason needed; one given is judged and kept like any other. Where that side has no decision, or its last is `reopened`, nothing is written and nothing invented: refuse with a new code `noticed_undecided` ("Nobody has decided on this, so there is nothing to bring back."; "Read the list again."), judged inside the transaction, so that two members pressing at once make one row. Where the last decision is `asked`, `open` is refused by the same code: its question stands, and one can't undo that here. An adoption may be undone.

**Every reader of `did`, by search:**

| Reader | What it does with `reopened` |
|---|---|
| `NoticedState`, `NOTICED_STATES` (`declare.ts:202`) | not a state one asks for; `open` finds it |
| `decisionsBy` → aspirations `pursuit.ts:182` | must skip it: line 429 tests only `asked`, and line 446 is a cast (`as DecisionOf["did"]`) that no type check would catch; `FOUND[did]` would be undefined. Type: `Exclude<…, "asked" \| "reopened">` |
| `adoptedInto` → projects `progress.ts:230` | right as it is |
| `understandingChangedAfter` → network's weeks, compose.ts:931 | one more `noticed_decided`: a member's act, counted like every other; no change |
| ui/projects `objective-noticed.ts:176,207` | gets `null` by W7's rule |
| edge/words `codes/slice-understanding.ts` | `Met` takes `NoticedState`; add `At<NoticedDecision, "did">` so that `reopened` ("Brought back") is asked for |
| the tables, exports, a copy put back | `did` is TEXT without a check; no migration; older rows unaffected. Rows are never copied between projects |

`noticedFindings` and never `noticedDecisions`: right. `noticedDecisions` gives finding, check (the obligation's own id), who, when and why with `said: null` to a member who may not see it.

### W8. The obligation as the item's instance would turn a team's decision into a project's (D1)
The paper makes the instance the `DUT-`. The feed takes an item's homes from its case, subject and INSTANCES (ui/feed `src/reading.ts:162`), and `aboveReader` (app/plane `src/above.ts:186`) answers every question and project that cites the obligation. ui/home's `projectOf` then gives a project, and "Leave it for later" would be recorded for that project instead of the team.
**Build instead:** the instances stay what they are today (the occurrences' own references). The newest gets the act as its `title`; the others stay untitled, so the fold reads "publish the amended lease of Pier 7", and "and more: 2". The link is there already: the obligation is in `basis.rests` and is drawn as a duty with its page.
The text above the buttons goes by the `project` that the act sends, as the paper has it.

**The words and the office:** from the version the occurrence was derived from (`one.version`): `obligationOf(...)`, its `versions.find(version)`, `fields.performance.act` and the obligor. Not the current version: a revision may owe something else. The office by `entityOf` under this call, its label. Refused, not found, or without a whole single day: the old code and no title. The day is the last day of that occurrence's `due`, told only where first and last are one day.
**Who may see each part:** `overdueNow` answers under the call's sight, so whoever may not see the obligation has no item, row or count. Its words, office and day all stand on the obligation's page for whoever has the item. A label that only purged documents gave is refused by the entity's owner, and the old code stands. Expunged or limited: the next reading has it no more. Nothing is kept: `saidKept` picks its own fields (`src/noticed.ts:264`), so `act`, `who` and `day` on `Found` never reach `SAID`, `NoticedFinding` or a copy. **Keep it so: put them on `Found` alone, not in `saidBy`.**

## Points that must change but weigh less

1. **G13: settled, YES, a mark can be lost on an approved or sent letter. Leave the splitter as it is.** Marks are held by `sentenceKey`, a digest of the sentence's words. The sentences are split anew at each read, of approved and sent versions too (`sentencesRead`, slice/filings `src/sentences.ts:55`; `sentencesShown` for the page, `src/outgoing.ts:365`; `accusing.ts:281`). Two halves made one have a new key: what each cites and why it was resolved is shown no more, and the letter then says of itself that it cites nothing. At an expunging it is worse: `forgetSentences` (`src/expunge.ts:348`) takes every mark whose sentence it doesn't find now, for good, and writes "expunged" over it. Approval itself and the file don't change. The notice nbpaxtmm3 keeps its point 3, weight 4, with this cause added; the rule must one day be kept with each version. **Build of it only the words** `screen.send.unsupported`: "It is taken to state a fact, and cites nothing that shows it."
2. **D22's sentence is firmer than the code.** "It leaves every member's list … until more is found" isn't so for whoever's project decided on it by itself. Text: "This is for the whole team, not for you alone. It leaves the others' lists too, with your name and your reason. Anybody who sees it can bring it back, under “What you answered”." For a project: "This is for everybody in the project, with your name and your reason."
3. **D11 contradicts D22's new section** ("something noticed … isn't listed here"). Beneath the list: "What you decide about a citation, a member's field, or something noticed for a project is kept there, and isn't listed here."
4. **D22's section** asks for `noticedFindings` in the queue's own reads, `project: null`. It passes over rows with `foundSince`; where a page holds only such rows, the way to the next still shows. A reason withheld (`why: null`) reads as withheld. "Bring it back" names `project: null`, never `projectOf`.
5. **ui/home `pressing`:** by the paper, a phrase of its own BEFORE `move === "ours"`. Test on the code (`reply_recorded`, `reply_recorded_undated`), add both to `MOVES`, and the new phrase to `PRESSING`, or the count is dropped.
6. **ui/action:** both `isSilent` (`action.ts:43`) and `actions.ts` `pressing` go by `replied === null`. The new box's link to settling needs no act of its own. Owner undetermined keeps `date_passed` in the item, as the paper says.
7. **G12, simpler.** Comparing word for word would warn at nearly every letter that says it in its own order. No comparison: above "Approve it", for a records request whose `asks` (`Action.asks`, `words` not null) can be read: "What you asked for here: “…”. Read that the letter says so." It hinders nothing.
8. **G11:** the Map of the last drawn `paused` is set in `field()`. The timer calls the one that stands then, and where the field has gone from the page, none. So it is emptied as a drawing begins; if `GivenHere` isn't told of that, keep the last one: never the closure of the draw that was typed in. ui/shell runs in ci alone: read the case twice, and give every made-up act a label.
9. **G16:** one line, slice/action `src/letters.ts:243`: of a reply refuse only where `states.stage !== null && kindNow(state.handle, action.kind)?.own !== "records_request"`. `stageRefused` stays for what the team sends (line 199), so only a reply's stage is let through; the parser still holds it to the seven of `ReceivedStage`. Change the comment of `StageRefused` (`contract.ts:774`): "…; or, of what the team sends, the law the request goes under has no such stage." Nothing further on leans on the refusal: `stageInLaw` says `false` beside it; `actionReader.answered` (action-dates `src/readers.ts:84`) reads "Records" as an answer and "extension" as none, more truly than the "It doesn't say" that members had to give. Case: a reply `production` under a law without it is recorded with `stageInLaw: false`; a reply with a stage on a letter that is no records request is refused still.
10. **D2's words:** "with no name here: {count}" (one or several), as "and more: {count}" is worded.
11. **G15:** the action's law may be named under "sets this deadline" only where the basis isn't a rule. For a rule, its `trace.citation` or nothing.
12. **D10:** the acts stay when one text can't be read: agreed, and right by the code: `adoptNewerCopy` and `keepCited` judge by themselves, and adopting is offered only for A, B and C. Two things to hold to: the texts are asked only once "Compare the two" is pressed (6qe22n; `opened.is === "compared"` does that), and "You can't read both here" shows for a refusal, for `words: null` and for `membersOnly`, but not while either is still being read. `readText` at a place with a limit of 3 may stop early or begin a little before: the paper's "from where" covers it.

## The parts marked PLAIN

Plain, build as written: D24 in ui/action, D21, F15, D8, D9, D12, G15 (with 11), G18, G11 (with 8), A5, A10. Not quite plain: D11 (3), D2 (10), G12 (7).
**A5, settled:** an administrator holds every capability (`capabilitiesOf`, kernel/members `src/state.ts:82`), and `createProject` asks `holds(…, "create_projects")` through that (kernel/authority `src/projects.ts:232`, kernel/members `src/asked.ts:37`). So `administrator || capabilities.includes("create_projects")` is right.
**D23:** no flaw, agreed (w872jp; `decide_noticed` is reversible). The builder says so in the account; closing is the coordinator's.
**G18:** `heldBy: null` is the same for "nobody recorded" and "not yours to see": one sentence for both, agreed.
**F15:** `not-checked` and `checked-by` of `screen.question` stand only at `targets.ts:578-579`; `screen.calculation.checked-by` is another page's and stays.

## Not settled here, for the builder to look at as they come to it

Whether `readCalculation` gives ui/question the `trace` (F15: without it, main's figure stands); that both form places of D8 have the leg; where a `RAISES` text would be untrue for a leg with no bound (then main's help alone); `keptFrom` wording of `readText`'s refusals as the shell draws them.

## The paper's decisions

1. **A recorded reply ends the words, never the date: agreed,** by the table of W1 and with W2, W3.
2. **Whoever sees the action is told, also without the paper: agreed;** the list tells the same. Not in escalation (W4).
3. **Any member may bring back, with no reason: agreed,** but not of nothing and not of a question made (W7).
4. **Side by side, differences unmarked: agreed.** The canon asks for adopt or keep, and no mark; both texts whole is what the flaw needs.
5. **A page that may not ask says what it leaves out: agreed.**
6. **No law's list refuses what came back: agreed.**
7. **G13 if the marks stand it: overruled to no** (point 1).
8. **`recordNoResponse` left out of the item: agreed,** for another reason (W5).
9. **The instance is the obligation: overruled** (W8).
10. **`replied` carries the entry's id: overruled:** nothing uses it (W3).
11. **"What was asked doesn't stand word for word": overruled** (point 7).
12. **The kind and key of the item stay: agreed.** One item, once; a snooze stays.

## Cases, beyond the paper's

- action-dates, one new file: the rows of W1's table that differ in code (reminder named; lawyer; third party in the press; taken back; day unknown; "November" as a span; the same day before and after), the acknowledgment as `said` (W2), two replies of which one undated (W3), ann and cy with a paper cy may not open.
- understanding, one new file: set aside by ben for the team, seen by gil, brought back by gil, open for all; a second bringing back refused; W7's finding that the team set aside and a project deferred and reopened: not back; `decisionsBy` without it; an overdue duty named, twice overdue, and of a member who may not see it nothing; a revised duty named by the version it was due under.
- escalation: W6. action: point 9.
- To be given `replied: null`: ui/action `test/drawn.ts:65`; ui/matter `test/plan-given.ts:142` only if its types stop.

## The three notices

Final texts beside this file. `notice-slice-action.md` (on `StageRefused`) and `notice-slice-escalation.md` (on `evaluateResponse`): both confirmed in the code and mended in this unit, raised so that each mend has its notice. `notice-ui-projects.md` (on `dashboard`): confirmed, and left to that package.

## How to split it

Two builders, **one after the other on the one branch**, because edge/words and ui/home are shared and ui/home's new codes don't compile before action-dates has them. No package is changed by both but edge/words, so each suite still runs once, by the last reader.

- **Builder 1, replies:** slice/action-dates (W1 to W5), slice/escalation (W4, W6), slice/action (point 9), ui/action (n99eszxb2's pages, D24, G12, G15, G18, `unsupported`), and the words of these. Leaves in left.md the two new codes with their values (`day`, `came`; `day`) for ui/home. About 480 lines.
- **Builder 2, lists:** ui/home whole (its part of n99eszxb2 first: `MOVES`, `pressing`, words), slice/understanding (W7, W8), ui/question, D10 on both pages, ui/shell `given.ts`, A5, A10, and the words of these. About 520 lines.

If they must work at the same time: builder 2 begins with slice/understanding, ui/question and ui/shell in a worktree of their own, and touches ui/home and edge/words only once builder 1's branch is taken in.
Suites, once at the end: slice/action-dates, slice/escalation, slice/action, slice/understanding, ui/action, ui/home, ui/question, edge/words; types of ui/matter, ui/projects, slice/aspirations, slice/plan-replies. ui/shell in ci. New refusal `noticed_undecided`: edge/words `refusals.ts`.
Main has moved on by documents (1405, 1406) since this reading: take it in first.
