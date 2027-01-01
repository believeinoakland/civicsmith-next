# paper.md of "gone" (`nvjre4zx7`), read blind. READY TO BUILD, with the changes A to E below
Read from the code of /home/user/sm-b24-gone (0f27c7466e); nothing was run or changed. Paths are under `packages/`. **Where this differs from paper.md, this governs.** What isn't named here stays as the paper has it.

## Build it so
**A. The rule (`slice/action-dates/src/stands.ts:39`, the branch of `"cites" in basis`).** As drawn, with two points:
```ts
const given = state.days?.(state.given.whole(), basis.cites, date) ?? null;
// What nobody can look up any more is held against nobody.
return given === false || (given === null && !bundleHeld(state.given.record, basis.cites.document));
```
- `?? null` is needed: until the slot is filled the answer is `undefined`, which the paper's `=== null` would miss. The contract says of that time that "it can't be told of any passage".
- `bundleHeld` comes from `@civicsmith/kernel-record`, a dependency already; `record` is in `ActionDatesStart` (`contract.ts:310`). Ask it only after `null`, as drawn.
- The branch of an event isn't touched.

**B. `slice/plans` does need a change of its own (weighs). The paper says "one judge, so one mend"; that isn't so here.** `Eyes.sees` of plans (`src/sight.ts:156`, `:211`) goes by `heldAndVisible`, which is `false` of a paper that is gone, for everybody. `eyes.sees` of action-dates goes by `thingsSeen` and takes "gone" as seen (`eyes.ts:82`). With A alone, `counted` (`plans/src/option-dates.ts:66`) therefore answers `null` to everyone once the paper is gone:
  - the plan's page says "withheld" of a day that the same member reads on the action, and that they entered themselves;
  - `onClock` (`:121`) finds no certain day, so the option's date is no longer the same one as the action's: a second reminder may be asked for (`remindOf`, `:268`), and `moveReminders` (`:226`) moves none. That breaks `xenz0n`.

  Mend, in `counted` alone; `sees` has other users and stays as it is. Only where the day would be withheld, ask whether the call may know that the paper went:
```ts
const isHidden = (id: string) =>
  !eyes.sees({ kind: "document", id }, rows) &&
  (eyes.tellsOfSource(id) || thingsSeen(eyes.state.given.stances, eyes.ctx, [id as Id<string>])[0] !== "gone");
if (document !== null && isHidden(document) && isByUnfound({ eyes }, date)) return null;
```
  `thingsSeen` is of `@civicsmith/slice-project-stances`, a dependency already; `stances` is given (`plans/contract.ts:331`). Whoever could see the paper then keeps the day, the check `date_passed` reads `undetermined` (`checks.ts:31`), and the reminder has no deadline (`items.ts:178`). Whoever couldn't, and everybody after a purge, reads `null`. `basisShown` stays as it is.
  Contract `:736`, in place of the paper's words: "or a passage withheld that was found not to give the day" gains "**, or is gone**". "Withheld" goes before both, which is what the code then does. Update the comment over `counted` likewise.

**C. The sentences (weighs).** The paper's is true in every cause, but it doesn't say what follows, nor what a member can do, and after an expunging it is all that explains why an "overdue" went. Two texts:
- The page, `screen.action.day-not-found` (`edge/words/src/words/action-screens.ts:89`; drawn by `ui/action/src/shown.ts:208`, `ui/matter/src/clocks.ts:89`, `plan-going.ts:366`):
  > A day that it goes by can't be found in the words cited for it: they don't give it, as they were read, or they were removed. So this date is never called overdue. If another paper gives the day, the date can be added again from that paper.
- The calendar file, `UNFOUND` (`slice/action-dates/src/file.ts:62`), which nobody acts on:
  > A day that it goes by can't be found in the words cited for it: they don't give it, as they were read, or they were removed.

  Held against each cause: never found and held (first half); never found and gone, found before and gone, never checked and gone, deleted (second half); by an event whose paper doesn't give its day (first half; "the words cited for it" are the event's). "Never called overdue" holds in every row of `READS`, and "possibly overdue" and "met late" don't come either. "Can be added" and not "add it", since readers who can't act see it too. The form for it is "Add a date by hand", which takes a passage; the old date is ended by "It is no longer due, or was stated wrongly". Keep the key. "screen.subject.day-not-found" stays.

**D. Contract texts.** Section 4 of the paper stands as written, with B's line for plans. Add to the rule at the head (`:39`), after "nobody is told that it passed": "**That holds too of a day that the paper gave while it was held.**" The paragraph of `CLAUDE.md` (`:54`) says why: nothing is kept of what a passage gave, since that was read out of the paper and goes with it. The bytes: plans at 99,532 of 100,000 has room for its 12.

**E. Cases.** The paper's 1 to 6, and:
- Case 4: the one who could not see it had read the day while it was held and given. After the expunging they read no day, `undetermined`, `withheld`, **no mark**, and no item. Hold the whole `ClockShown` against that of a date by a hidden event, but for its own ids and words.
- Case 5 (plans): **two readers** of a limited paper, expunged. Who could see it still reads the day in `OptionDate.due`, with the check `undetermined`; the other reads `null`. And of an option started, `onClock` still names the action's date (B).
- The made-up day reader answers by a table, so after the expunging the case itself must set `null` for that paper, as the true reader does (`in-text.ts:45`: a refusal leaves `isWhole` false, and `givesDay` is then `null`). Left at `false`, the case passes without the mend and proves nothing.
- One date cited as `true` and expunged after it passed and was told: the item goes, `date_passed` stays in the history, and no second one comes.
- The pattern at `day-unfound.cases.ts:101` becomes `/can't be found in the words cited for it/g`. No other test or document holds the old sentence.

## What was weighed
**1. Is it ever untrue of a government, and does it hush a lateness that the record can show?** With the paper gone it is never untrue: "undetermined" claims nothing. It hushes none that the *record* can still show, since the passage was the only thing that showed the day. What stays is the member's own typing of it.
- *Found before, then expunged:* undetermined is right. A missed date is shown as a question **with its derivation** (`4vgeqc`); nothing goes on resting on what no longer holds (`tnxf4b`); an expunging never leaves the content (`d5kpaf`), and "the paper gave 24 December" is content; "undetermined" is an answer, with its reason (`8ghvb1`), which C gives. An event loses its day in the same way.
- *Against it stands `te0cnm`:* a **duty** adopted from a law's own text stays as adopted once the team's copy of that text goes, and so goes on reading "overdue" (`due_in_text` is carried over, `obligations/src/expunged.ts:283`). That isn't a contradiction: the duty rests on the norm, which is in the record with its citation, and the date on one passage alone. Where the duty and the date are the same, the duty tells it itself, so a lateness by law isn't lost. **Say this in pr.md as part of the ruling**, with the tradeoff: a date of the same law that nobody adopted as a duty falls silent.
- *The team's own dates* ("not done") fall silent too. The same judge, the same answer as in 1437. A reminder that a member asked for still comes.
- *What the member is told:* the date keeps its day, reads "Undetermined", and has C's sentence. Their item goes without a word of its own. That is enough, since whoever expunged it did it knowingly and the line of the date says it; no item is to be added.

**2. The gap is real, and a member can meet it. A notice of its own: `notice-read-anew.md` beside this; nothing was raised.**
- *Read anew:* the likeliest way is the very thing the sentence invites. The page says that the day wasn't found "as they were read"; the member asks for the page to be read again; a machine reads it; and of words that a machine read nothing is ever found missing (`app/plane/src/in-text.ts:54`, `:252`). `false` becomes `null`, and everybody is told that the office is late.
- *A scan:* a file in use is scanned again each week, and a finding, a warning, encryption or altered bytes take it out of use (`intake/file-safety/contract.ts:378-390`). Then the same.
- *No mend as small as this rule.* A scan hold could be told from "no scanner" (`HeldWhy`), so the paper's reason for leaving it is too broad. But it is still right to leave it: the paper can be opened in safe view under a hold, so "nobody can look" would be untrue, and a false alarm of a scanner would hush a lateness that the record does show. And nothing at all tells a worse reading from a first one. Both want the last plain answer kept.

**3. Does anybody learn that a paper was expunged, or is hidden?** No, with B as written.
- Who could see it is `gone` to `thingsSeen` and may be told. The mark reaches only them, and C's sentence doesn't say which of its causes it was.
- Who couldn't see it: the date says "withheld", as before, and its day goes. That tells them that something withheld changed, and not what: a new reading that no longer gives the day does exactly the same, and so does an event whose paper goes. `removed` stays empty for them. Today is worse: a day that was kept from them because the paper lacks it *appears* as the paper is expunged. The rule ends that.
- After a purge the day goes from every page, the member's who entered it too. That is `arfayn` ("withheld from every member"), and agreed.
- The history gives `date_passed` without its day (`page.ts:215-243`), so it tells nothing more.

**4. Where the paper says there is no flaw: each looked up.**
| Place | Finding |
|---|---|
| `substrate/time/src/handle.ts:146`, `team-time.ts:57-62` | Holds. `in_text` is kept by the fact (`dated-facts.ts:304`, and a `null` never overwrites it). Once the document is gone its attestation is unseen at once (`events.ts:693`, `:387`), before the consumer runs, and another governs or the event has no day |
| its one corner | An event whose paper lacks the day and for which a member **testified** the same day: unfound while the paper governs (testimony doesn't count, `handle.ts:153`), and no longer so once the paper is gone, since the testimony then governs. Not this flaw: the day then has a basis that anybody can read, named as testimony, as of any event that a member testifies to. Say it in pr.md; no notice |
| `substrate/obligations/src/occurrences.ts:811` | Holds. A version that cites the gone paper is seen by nobody (`expunged.ts:3-7`). One adopted from its text keeps `due_in_text` (`:283`), and a later revision keeps it too, for the same day at the same place (`behind.ts:163-165`) |
| `substrate/obligations/src/occurrences.ts:171`, `:508`; `came.ts:37`; `stands-on.ts:75` | By the event, so as `substrate/time` |
| `substrate/calendar` `observed.ts:123`, `:429`; `progressions.ts:409`; `lateness.ts:110` | By the event alone. Nothing in calendar reads a passage for a day, and no answer is kept there |
| `slice/filings/src/act-day.ts:62`, `worked-out.ts:99`; `case-evidence/src/duties.ts:53` | By the event or the duty. Holds |
| `slice/plans` | Asks through `isDateUnfound`, but has a sight of its own: **B** |

  The paper's correction of 1437's reading of `expunged.ts:283` is right as to duties that *cite* the paper; of those adopted from its text see 1.

**5. Who was told "overdue" before.** Nobody is left with an untrue open notice. The item is worked out at each read and wants `overdue` (`items.ts:169`), so it goes at the next one. The checks of a plan, the edges of an escalation and `passed` (`edges.ts:87`, `attached.ts:115`, `courses.ts:55`) are worked out too. A reminder is the member's own, comes as asked and claims no lateness. What stays is history: the line `date_passed`, a move of an escalation that a member made because a date had passed, a silence that a member recorded, a letter sent, a calendar file already saved. Each says what was done then. Leave them.
  A text approved but not sent that names the day reads as moved and is looked at once more, and it can't ask for an answer by that day (`filings/src/basis.ts:33`, `approving.ts:112`): right, since the team couldn't show the day if asked. The paper doesn't say it: **put it in pr.md as a tradeoff.**

## The paper's decisions
| Decision | |
|---|---|
| gone counts as not found, whatever was found before | agreed (1) |
| no answer is kept | agreed for this unit. That the kept answer "has to go with the paper" is right, but it is no reason against keeping one for a paper that is *held*: the notice |
| who couldn't see it gets `due` `null` | agreed (3) |
| purged: the day goes from every page | agreed |
| one judge, one mend | **overruled for `slice/plans`** (B) |
| the new sentence | **replaced** (C) |
| a scan or a worse reading left out, for "a team without a scanner" | left out, for the reasons in 2 |
| the mark on a plan's `OptionDate`, and what the assistant is told of it | left where 1437 left them |
| a file that gave way to a copy stays out | agreed: the paper is still held |
| a date stated from a paper already gone reads so from the start | agreed |
