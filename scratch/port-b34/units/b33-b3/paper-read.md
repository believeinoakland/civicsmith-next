# The paper on the rest of B3's AI part, read blind. This governs over paper.md; arch-answers.md over both

Read on claude/sm-b32-joint (main taken in). No code changed, no test run, no AI asked. Where a part isn't named here, the paper's text holds.
**READY TO BUILD, as changed here.** What weighs: 1.1, 1.2, 3, 4.1, 4.2, 4.4, 6.2.

## 1. `n69k9gkve`: the day found

`time`'s part is days-read.md, built in item 1418. B3 doesn't open `time` again.

**1.1 Weighs: text that the file hides.** The paper's `headOf` walks `unitsAt`, which doesn't say what is hidden. A drawn day is held to the shown text alone (`textAt`, app/plane src/in-text.ts:50), so a day that stands only in hidden words would be told before the part is cited and not after. `headOf` asks `passageParts(state.given.text, ctx, document, WHOLE)` itself, and keeps the parts with `isOwnText(part) && !part.hidden`, until they hold `HEAD` characters; then `new TextGiven(kept).text`. A refusal gives `null`.

**1.2 Weighs: the contract.** The text below with its import is 787 bytes; the paper's first eight cuts free 804, so the file comes to some 99,979 of 100,000. **The ninth cut (`Named`, second paragraph) goes out:** it isn't needed, and what it shortens is a rule about telephone numbers.
```ts
/** Of each document given, in order, 200 at most, more being a defect that throws: the day that its kind's reader found, by
 *  which a cited part's dates are drawn: a meeting's, of an agenda or minutes, or the one that a staff report bears.
 *  `null` where there is none, the head of the text as shown doesn't give it, the text isn't read, or some of it is kept
 *  from the call. It draws and keeps nothing. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const daysFound: (
  interpreting: Interpreting,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly ({ readonly kind: "meeting" | "issued"; readonly day: string } | null)[] = daysFoundImpl;
```
I read the eight sentences where they stand: each is said elsewhere in the file as the table says. Agreed.

**1.3 `slice/assistant` isn't touched.** The clause in `AssistantStart.paperDays` goes out: what stands there stays true, and the package and its suite stay closed.

**1.4 The marked place, answered.** `keptFrom` keeps nothing from a member, here or away, by its contract (`intake/text` contract.ts:977), and keeps from the assistant. `daysFound` is asked by a run's own call alone (`daysWith`, from exchange.ts:286 and :393), of papers that the run has read through the door. So no kept text comes to it; the look at `keptIn` stays all the same, since the contract says so. A paper out of sight or out of use, or one whose bytes were altered: `textStands` and `foundHeld` answer nothing. Nothing leaks.

Agreed: `valueOf` taken out of `ownDates`; the look into the text by `dates`; a policy's `effective` left out; `MOST` 200 (a run asks of 28 at most). The day of a paper whose text a machine read is told as a drawn one is.
Cases: the paper's (1) to (3), and one more: an agenda whose date line alone is hidden gives `null`. The cases of `time` are in days-read.md.

## 2. `n0tbg9zbq`: agreed as drawn

The cut from the first empty text on is right: what stands before it is untouched, and every later thinking is made over what was really sent. The old cases at adapters.test.ts:847 and :859 stay true. In the new case `use` is `{ type: "tool_use", id: "toolu_1", name: <a plain name>, input: {} }` with `stop_reason: "tool_use"`; take the id and name that `kept` has from `idsOf` and `nameBack` before you write them down as expected.

## 3. `n30maq06q`: agreed, for another reason than the paper's, and with Arch's condition looked up

`things: []` for all three ops (`listCases`, `readCase`, `importedFindings`). I looked for what this could let out:
- **The edition as an outsider reads it: so already.** `readCase` and `listCases` take no account of who asks (`slice/public-read` src/start.ts:160-163, `async (_, ...)`); a stranger gets the same answer to the letter. A case prepared, a draft and an unpublished edition are never in it (`case_unknown`, `edition_unknown`).
- **What of a question's id is handed on:** `findings[].question`, the links between published findings, and `chain` in the signed text. All are in the public answer, and the id is the public address `/public/findings/<id>`. Taking it out of the one place would leave it in the signed text, so it stays.
- **The project's id** is in the signed text and in the public answer (`slice/case-document` contract.ts:834), for everyone. Nothing says that the question is limited, or that the project is kept from AI. An AI that asks the record of that question is answered as of one that doesn't exist. Nothing is added that would tell more: **no branch "where its project is kept from AI"** (the paper's 6 lines), since a different answer there is what would tell it.
- `importedFindings` isn't public, but what is the team's own in it (flags, acceptances) has no id of the record, so `things` never guarded it. `documents` stay named and are judged as before; the imported ones need that.
- An exploring run may name as found only what it read (`findsIn`, finds.ts:81). The part `explore` has none of the three ops, so it loses nothing.
- With all three lists empty a run's words are judged by what the run is over (`seeing`, read.ts:203). That is stricter for a teammate, never looser.

The notice's second "should" (the id isn't given) isn't done, for the reason above; say so as the notice is closed. The comment: "what is published is anybody's, whatever it names, so no thing that it names is asked of". Case as the paper has it, with a held question in `KNOWN`.

## 4. `ndv3ngsqk`: the panel

**4.1 Weighs: 6-4, two sentences that would be untrue.** The log is told "as the call may see it", so an empty one may hold looks that this reader may not see; and what was looked for by words is kept for a while with the run's work, only not in the log.
- `searches-kept`: **"Where it looks for one person, body or place by name is kept in your team's log of searches. What it looks for by words isn't put there."**
- An empty log, `screen.assistant.looks-by-words`: **"The log of searches shows you nothing of it. What it looks for by words is never put there. It worked over:"**, then `overNamed`.
- The button only where `did.looks > 0`: agreed.

**4.2 Weighs: 6-8, smaller.** `read_content`, the new dependency on `slice/content`, the lock file and the 20 reads go out. The document's page shows each passage with its words, as machine work, and reads them anew every 45 seconds; the panel has only to lead there and say nothing untrue. In `madeShown`, for `propose_citable` alone, no passage is named: beneath stands the document by `named`, where it is known, else nothing; the figure stays. `madeShown` takes a third argument `about: string | null = null`; `turnShown` gives `askedAbout(asked)` (`null` where `asked` is), used only if `kindOf` says it is a document, else the run's `over` if that is one. `teamsShown` gives none. *Tradeoff:* the words of a passage are one press away. That one can't be set aside has no act anywhere and stays in the notice, which so stays open for that and for 6-7 and 6-18.

**4.3 6-7, 6-10, 6-18:** agreed.

**4.4 Weighs: 6-15, three places that the paper lacks.**
- `elsewhereShown` (conversation.ts:1033) says `asked-gone` too. The line of a turn whose question isn't known and whose device isn't `read` has neither the dot nor those words there.
- In `turnShown` the whole `message(...)` is left out then, or an empty bubble stands.
- `turnsOf` (:164) gives `false` also for work that ended after the device was read. That is `"unreadable"` in the new type (only `answer-device-unread`, as today), never `"waiting"`, or nothing would ever be said of it.
In `#readKept` `isUnreadable` is set beside `readAt` by the newest reading alone (`read > this.#newest`), also where `readAt` was `null` already, and `#hold` is called only where something changes. Every successful reading sets it `false`, the one without a store too. The old cases :408 and :482 change as the paper says.

**4.5 The notice's newest part (weight 2), which the paper lacks: a search that found no page.** In `searchedShown` (searched.ts:175): where `answers === null`, `words.length > 0`, `read.pages === 0`, `notRead.pages === 0` and neither `isMore` nor `isCut`, the first sentence is a new `screen.assistant.no-page-found`: **"What was searched for was found on no page that the assistant could look in."** Else as today. What was searched for, and what couldn't be, stands beneath already. Some 10 lines, and two rows in a small test (found none; the same with `isCut`, which keeps the old words). Look in searched.test.ts for an old case with no pages first.

New cases beside the paper's: a passage proposal with the document known, and a teammate's without; `elsewhereShown` while the device waits. The case "a passage with and without its words" goes out.

## 5. `nq3ftmqwz`: agreed, and one line more

Where `own.takesKey` is false, `screen.test-ai.key-told` with `limitsTold(KEYHOLDER_LIMITS)` (testing.ts:226) goes too: it speaks of a key that nobody will be asked for. `aboutOf` also reaches the typical costs in results.ts:43 and listed.ts:166; they are measured and typical, so that is right. Compare the two ends as written, not as given. `roundingPriority` is in lib `es2023`, which the package has.

## 6. `ngmd09t0a`

**6.1 The limit's words.** A limit may cover one kind of work, or bind each member by themselves, so "no room for more work" can be untrue. `limit`: **"A limit leaves no room for more of what it covers."** `loan_limit`: **"A limit on a loan leaves no room for more of what it covers."**

**6.2 Weighs: "You stopped it" would be untrue.** A run ends as `stopped` also when what it was asked is removed for good, by whoever does that (`slice/assistant` src/expunging.ts:172), and when a question with a standing run is closed (src/standing.ts:250). Today's "Its member stopped it" is untrue there as well. So the code's word alone changes, for everybody: **"It was stopped"**. `isOwn` and `you-stopped` go out. *Tradeoff:* a teammate isn't told that it was the member, who alone could press Stop.

**6.3** 6-17: agreed as drawn.

## 7. The cut

| Builder | What | Lines with cases | Suites due, once |
|---|---|---|---|
| 1. What is told | `intake/interpretation`, `app/plane` (compose.ts:2940, named.ts), `fleet/agent` | 210 | these three, and what `interpretation`'s contract reaches |
| 2. The panel | `ui/ai`, `edge/words` | 255 | these two |

Builder 1 starts once item 1418 is on main (compose hands `daysFound` to the new parameter). Builder 2 waits for nothing. `slice/assistant`, `slice/content` and `substrate/time` aren't opened. One commit for each notice.
Before the first run of `ui/ai`: search its tests for `isDeviceRead`, `searches-kept`, `myAi`, `with-key`, `withKey`, the words of the codes `limit`, `loan_limit` and `stopped`, `counts-`, and amounts of more than two places.

## 8. The paper's rulings

1 agreed. 2 agreed, by time's one rule: held dates that can't be told settle nothing (days-read.md). 3, 4, 5 agreed. 6 agreed, by Arch's answer 4; word it so: "An AI is given a published case as any reader on the web is, the ids of its questions too, and nothing is said of a question being limited or of a project kept from AI." 7, 8, 9 agreed. 10 agreed with the words of 6.1. New: 11. **Who stopped a run isn't said, since a removal or a closed question stops one too** (6.2). 12. **Of passages that it marked the panel leads to the document, and doesn't repeat them** (4.2).

## 9. For Arch

1. Folds: as the paper's 3.
2. To know, no question: the published answer that an AI gets has the project's id, as the signed text that everybody reads has it. Arch's answer 4 says "not the project": what is meant is taken to be nothing beyond the edition. If the id itself is to go, that would need an answer of its own for the AI, which then differs from the public one.
