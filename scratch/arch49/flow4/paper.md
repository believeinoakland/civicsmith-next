# Pieces 4a, 4b and 4c, "the stronger AI": on paper
2 January 2027, a worker of Arch #49. Governed by `ai-flow.md`, items 1433, 1374, 1378, 1423, 1429, and `arch-answers.md` of pieces 2 and 3. Code read: origin/claude/arch48-ai (e22e2ae5ec, item 1426) and origin/claude/sm-b35-s (S; drawn at 43f1b0c2, read again at 531c4d79a6), which merge without a conflict in text. Read blind once: `paper-read.md`; its plain corrections stand here. Nothing was run, built or asked of an AI. An asterisk marks a guess. Examples are invented. Files without a folder are in `packages/slice/assistant/src`.

**In short.** *Before the stronger AI is asked, the first answer is written down as a finished one*, with "no stronger AI looked, it didn't answer" already in it. Whatever then goes wrong only has to end the run. No new wait, table, migration or function of `slice/ai-use`.
## 1. What stands, and where ai-flow.md is out of date
**Given by 1426 and S:** a question's run is one loop of messages, each a new step with an account chosen anew (`orders` in `desk.ts`). `Exchange.stage` goes `first`, `words`, `search`, `more` (`words` and `search` also ahead of the first). The result is written after each whole reply, and shown only once the run is over (`progresses`).

| ai-flow.md | The code |
|---|---|
| §4: asked anew before each call whether the AI may still have the pages | Built: `leave` enters with `asksAi` |
| §4: a second name kept, since `keepChosen` writes over the first | Each call's AI is kept already, in `CALLED.ai` and in the cost that the member sees (`RunOwn.cost`). So `keepChosen` isn't called for the stronger one, and no name is added |
| §4: its calls "kept apart" in later estimates | Left out. Its whole question is the same message as a full question to that AI, so it is a fair sample |
| §4: a limit of one minute for the words, inside the five | Left out: one limit for all. *Tradeoff:* words that hang take the whole look with them |
| §4: "the stronger model is named for the pair that was tried", a list in the code | The repository has no id of either AI: the AI list comes signed from outside. Ruling 3 |
| §2: "a part is open, or no line answers" | A third case isn't named: the first AI's replies stayed faulty, so that *nobody* can tell how far they answer (`answers: null`). Asked then too (Arch, 1) |
| §2: pages in order "named, those of the last two searches, the rest" | The second look alone may fill a message, and what the stronger AI's own words find would never fit. Ruling 6 turns two of them round |
| §2, first: the stronger AI's words search what is left | After the second look nothing is known to be left: `looksFurther` writes `left: null`. So the words would never be asked for where they are most wanted. §4, point 3 |
| §4: a call without an answer isn't made again | The worker makes a step's call up to three times more, also after one that was sent and broke off, which may have been paid (`#cutOff`, `#failed` in `stretch.ts`). Ruling 4 |
| §4: a cut reply is never asked again | Then 16,000 tokens (`MOST_WRITTEN`) are too few for an AI that thinks. Ruling 7 |
## 2. Rulings (technical, a session's, for Bob to overturn)
1. **The first answer is written down as finished before the look begins.**
2. **One way out.** In `comes` (`entering.ts`), a run whose stronger AI is at it turns *every* wait, refusal and bound into the end `finished`, with the reason put into the result. Only what bars the run itself (`barred`: kept from AI, left project) ends or holds it as ever. `choosesAgain` and `hasNoRoom` go to `comes` at once. *Tradeoff:* a limit that frees in a minute isn't waited for.
3. **Which AI is stronger is given at start:** `AssistantStart.stronger`, pairs, none where it isn't given, as `looksTested` is in `app/plane` today. `slice/ai-use` learns only to serve one AI on one account (`UseAsked.only`).
4. **Once.** What was given out is written in the transaction that gives the step out (`orders`). A later step for the same message finds it there and ends the look. And *one call for the step:* `leave` gives no second one for `ask_whole` or `ask_lines` (`callsIn` has another id of that step, the statement's `:opening` aside), and ends the look with `no_answer`. The words, a short call, keep the worker's tries. *Tradeoff:* a stop between writing and calling, or a provider busy for a moment, loses the look; else forty times the price could be paid four times.
5. **Nothing new is told to the AI:** the whole question is `answerFromRecord` with `before: null`, the words are `otherWords`.
6. **The message:** first the pages on which a line was named, each with the one before and after it if they were read; then what the stronger AI's words brought, at most 32,000 characters; then the second look's pages; then the first message's in their order, until 96,000 and 36 papers, each paper once with all its pages. Of these only the second group is read anew. *Tradeoff:* some pages that the first AI had don't fit. They count as read all the same.
7. **It may write 32,000 tokens** (`MORE_WRITTEN`), since it isn't asked again. Only what it writes is paid. **Where the account's room leaves it less than 16,000 to write, it isn't asked** (`little_left`, in `leave`, by what `fits` answers): `fits` cuts what may be written down to what is left, so that the reading would be paid for a reply that has to break off.
8. **Its first reply is its last.** It is joined only if the exchange ended by it, it says how far it answers, it wasn't cut, and our check holds none of its lines back. *Tradeoff:* one wrong line number loses a dear answer.
9. **Lines that only the first AI named, and that clash with nothing, go into `namedAtFirst`,** the list and fold that are there. So pieces 2 and 3 need no new rule for them. The fold's title changes.
10. **Another amount clashes only where the part asks for money, another day only where it asks for a time** (`ABOUT_MONEY`, `ABOUT_TIME` in `also-beside.ts`, to be exported). Where the part's own words ask for neither, as "to Vale" of "how much was paid to Ridge and to Vale", the whole question's count. Else every line with a date would clash. *Tradeoff:* a question without those words has such a line in the fold.
11. **A part that only the first AI told apart stays as it left it,** its lines too.
12. **The member isn't told whose limit it was,** only that too little was left on the account.
13. **Small question: only groups of exactly two lines,** three pairs at most, 12,000 characters.
## 3. Types
**`slice/ai-use`** (66,309 bytes, +450):
```ts
// UseAsked
  /** Only this AI on this account, and nothing else: whatever keeps these from serving refuses. It moves to no other. */
  readonly only?: { readonly account: AiAccountId; readonly ai: AiId };
```
`decide` with `only` doesn't go `along` the accounts: `state.accounts.forWork(account, work)`, `null` is `no_account`; `judge`, told which AI, picks that one or none (`no_ai_offered`) and never the one that the member prefers; then `told` for the recipient. Nobody is asked about the payer, who paid the step before; `movedFrom` is `null`. `estimate` goes by `decide` too.

**`slice/assistant`** contract (94,258 bytes once S and 1426 are one):
```ts
// AssistantStart
  /** AIs that did better than another at a question asked as a job: `ai` looks once more where `than` left something open. */
  readonly stronger?: readonly { readonly ai: AiId; readonly than: AiId }[];
// RunQuoted
  /** What it takes in all if a stronger AI has to read it too; `null` where none would be asked, not known where nobody can tell. */
  readonly most: Estimate | null;
```
`runProgress`: "While a stronger AI looks once more at an answer, `result` has that answer already, without a `mark`: no device keeps it yet." No new field: a result beside a state that isn't `ended` says it. `ask` changes in nothing; 4c reads the settled pairs that piece 1 puts there.
**Size:** the rows of §5, a rule of six lines and the above are about 2,000 bytes*; piece 1 about 700*. Left under 100,000: about 3,000*. **Nothing is split off.**

**Inside `slice/assistant`** (new `stronger.ts`; `words.ts` gets the kind `looking`, which holds no words, so that `lostSome` and both expunging lists leave it, and the forgetting of an answer takes it):
```ts
export type Looking = { readonly is: "whole" | "lines"; readonly only: NonNullable<UseAsked["only"]>;
  readonly until: Instant; readonly given: "words" | "question" | "lines" | null };
// Exchange: four stages more, `ask_words`, `look_on`, `ask_whole`, `ask_lines`; and
  /** The account and AI that answered last. Written with each reply, from `work.asks`. */
  readonly by?: { readonly account: AiAccountId; readonly ai: AiId };
  /** From the moment a stronger AI looks: the first answer and every page it went by; what the second look brought; what is unread. */
  readonly stood?: { readonly came: AnswerFromRecord; readonly papers: readonly RecordPaper[];
    readonly second: readonly string[]; readonly left: Left | null };
```
**`found/ai-jobs`** (49,883 bytes, +1,900*; 4c +1,100*):
```ts
// AnswerFromRecord.parts[n]
    /** Where a stronger AI calls it whole: the sentences by which it does. Any other may go and it stays whole. */
    readonly wholeOn?: readonly number[];
// AnswerFromRecord
  /** What two AIs said (`joined`), by places in `sentences`. `onlyFirst`: those that answer and that only the first named, with why each
   *  stands: it gives another "amount" or "day" than `others`, the first AI "said" that they differ or that it "replaces" them, the
   *  stronger one named "none" for that part, or `null`: nobody can tell that it doesn't clash. `onlyStronger`: those that only the other named. `oneSays`: groups, by place
   *  in `differ`, that one marks though the other names two of them. `isDisputed`: one calls a part whole that
   *  the other calls open, and both go by the same sentences or the stronger is the one that calls it open. */
  readonly two?: {
    readonly onlyFirst: readonly { readonly at: number; readonly why: "amount" | "day" | "said" | "replaces" | "none" | null;
      readonly others: readonly number[] }[];
    readonly onlyStronger: readonly number[]; readonly oneSays: readonly number[]; readonly isDisputed: boolean;
  };
/** Two answers to one question as one. No AI is asked. */
export const joined: (input: { readonly question: string; readonly papers: readonly RecordPaper[];
  readonly first: AnswerFromRecord; readonly stronger: AnswerFromRecord }) => AnswerFromRecord; // canon:kpwtmx
```
**`slice/answer-check`, `AnswerSearched`** (38,222 bytes, +1,300*), one optional field, and `wholeOn?` on piece 3's `parts`:
```ts
  readonly stronger?:
    | { readonly did: "not"; readonly why: "none_there" | "little_left" | "no_answer" | "unusable" | "question_spent" | "stopped" }
    | ({ readonly did: "read" } & NonNullable<AnswerFromRecord["two"]>)           // by places in `sentences` here
    | { readonly did: "compared"; readonly pairs: readonly { readonly set: number;    // place in `differ`
        readonly says: "changes" | "same" | "apart"; readonly newer?: number }[] };
```
`SearchedLeft` gets `onlyFirst?: readonly number[]`, places alone: else such a line would stand there as a plain answer. Nothing else of `stronger` is left for whoever may see less. Their fold gets a title of its own (§8), since "before the AI had seen all the pages" isn't true of a joined answer.
## 4. The run
1. **When** (`overNow` in `stronger.ts`, called at the three places where a run now answers "done": `exchanged`, `prepares`, `looksFurther`). It goes by the answer that *stands*: where a second message came to nothing that can be told (`isIdle`), that is `first.came`. *Whole:* `answers` is "some", "none" or `null`, some page was read, our check held nothing back. *Lines:* "all", and a group of two in `differ` with `differBy` `null`, not settled by the member. Else done as today. If a `Looking` stands already, the run began anew: with `given` "question" or "lines" it is done with `unusable`; else nothing dear was asked, and a new look begins in its place.
   - No pair names the AI that answered: if that AI is itself an `ai` of a pair, or the list is empty, nothing is said; else `none_there`.
   - Left of the run fewer than 2 calls (1 for the lines), 2 minutes, 80,000 tokens* (20,000) or 500,000 bytes*, or `work.short`: `question_spent`.
2. **Beginning,** one transaction: the result with `stronger: {did: "not", why: "no_answer"}`; `Looking` with `until` = now + 5 minutes (1 for the lines), never past the run's minutes; `Exchange` with `stood`, `state: null`, `sent: null` and `cuts: 0`: else a cut reply of the first AI would have the stronger one asked with less effort (`askedOtherwise`).
3. **Stages.** *For this `looksFurther` keeps, at stage `more`, what is left in place of `null`:* `Further` gets a `left` with the unread pages and their titles, the keys of all that were read, `copies`, `named` and `ends` (20 lines*; nothing else asks for `left` at that stage). `ask_words` only where `left` isn't `null` and the run may look (`mayLookOn`); any reply leads on, an empty one too. `look_on`: `searchedFurther` with those words, room 32,000, no first answer and nothing to read on by (`pagesBeside` is then passed over: it would spend up to eight looks on pages that it drops); then the message of ruling 6 is laid (pure, new `message-again.ts`), its papers' days told (`daysWith`). `ask_whole`. Or `ask_lines` alone.
4. **Giving out** (`orders`), for a step that wasn't given out yet: if `given` names this stage already, `comes` with `no_answer`; but for the words it leads on to `look_on` without any, as an empty reply does. Bounds spent: `comes`. `chooses`: with `Looking` one call of `accounts.choose` with `only` and with `reads` by the message's own size, and no `becomes`. `asks.writes` is `MORE_WRITTEN` for the whole question. Then `hold` is kept, `given` written, `keepChosen` not called.
5. **A reply** (`exchanged`): of `ask_whole`, `take`, then ruling 8, then `joined`, then `resultOf` over both answers' papers with `stronger: {did: "read", ...}`, done. Not sound: done with `unusable`; the result that stands isn't touched otherwise. `told` with "declined": for `ask_words` it goes on, else `comes` with `unusable`.
6. **`next`** with no answer after trouble: `choosesAgain`, which goes to `comes`: `no_answer`.

**How a refusal is told** (`comes`): `limit_reached`, `free_amount_used`, `room_taken`, `no_credit`, no room for the call: `little_left`. `provider_down`, trouble, time: `no_answer`. Too long, form refused, declined, unreadable: `unusable`. A bound: `question_spent`. All else: `none_there`.
## 5. States and alarms (rows for the contract's table)
| From | By | To |
|---|---|---|
| working | an answer stands, and a stronger AI is to look once more | working, with the next message; that answer is shown meanwhile |
| working, a stronger AI looks | its time is over, or anything by which a run else waits or ends, but what bars the run | ended `finished`, with what stands |
| working, a stronger AI looks | `stopRun` | ended `stopped`, with what stands |
| working, a stronger AI looks | what its AI was given may be read no more | working, the step begun again from the search, by the first AI; the stronger one isn't asked again if the question had gone out to it |

- **Alarm:** `dueAt` (`tending.ts`) takes the earlier of what it has and `Looking.until`, for a run at work or waiting *whose exchange is at one of the four stages* (by `json_extract`, so that the papers aren't read). `tends`: past it, `over` with `finished`.
- **A late reply** is counted (`told`, `toldLater`) and changes nothing. Built.
- **Stop:** `stopped` calls `ends` in place of `move` while a stronger AI looks, with `why: "stopped"` in the result. Before that nothing is shown, as today.
- **The bearer's hour, a silent worker:** the step begins again, and point 4 ends the look.
- **A paper limited or expunged meanwhile:** `lostSome` and the two expunging paths drop the exchange and begin anew, as today. `until` no longer holds, since the stage is `first`. The answer on the screen goes until the new one is there. If the whole question had gone out, the reason told is then `unusable`, as for a bad reply, so that it tells nobody of a hidden paper; its words are true whether or not a reply had come.
- **A new release** meanwhile, so that the reply is to another message: `unusable`.
## 6. The joining, `found/ai-jobs/src/joined.ts`
Pure. F is the first answer, S the stronger one, which is sound. Every sentence goes by its words on one line (`byWords`, `Sentences`, moved out of `from-record.ts` into `by-words.ts`); copies are united.

**Parts matched:** (1) one part on each side: they match, unless the words of both are known and don't overlap (the one may have told apart only "how much", the other only "when"). F's only part, if its words aren't known, matches all of S's. (2) Else two match where their words overlap in the question, by those alone that no other part of the same side has and that stand there once, if there are any ("how much was paid" is in both of "... to Ridge" and "... to Vale"): both are copied from it, so each has its places there (shared words don't do: "how much was paid" and "when was it paid" share two). (3) An F part that matches none stays by itself: its lines and its whole or open as F has them, without `wholeOn`. So S leaving a part out closes nothing. An S part with several F parts is "whole by F" only if all are. An F part with several S parts is held against the lines of all, and a line that clashes stands in the part with which it does.

**For each S part, with the lines of its F parts** (c, d and e only for lines that S names nowhere):

| | Case | Lines | Whole |
|---|---|---|---|
| a | both name a line | stands | by S's word; `wholeOn` = S's lines |
| b | only S names it | stands; `onlyStronger` | as a |
| c | only F, no clash | `namedAtFirst` | as a |
| d | only F, a clash (below) | stands in this part, `onlyFirst` with why | as a: whole stays, since it doesn't rest on d |
| e | S names no line for the part, F has some | F's stand, why "none" | open; `isDisputed` if F had it whole |
| f | S names F's line beneath another | stands beneath it, in no part | as a |
| g | S whole, F open | as a to d | whole; if S names no line for it that F hadn't named for it, `isDisputed` too: nothing was found, only judged otherwise |
| h | S open, F whole | as a to d | open, `isDisputed` |
| i | both open, or neither has a line | as a to d | open |

**One line, two parts:** a line that S names in another part, or beneath a line, stands there alone; in this part it isn't counted for F.

**A clash of F's line l with S's lines in the same part:** F had one of them as `replaced` under l: "replaces" (S may have missed that the old fee was changed, and that change may have no amount in it). Else, F had l and one of them in one group of `differ`: "said". Else, if the part (or the question, where the part's words ask for neither or aren't known) asks for money: both have amounts, and one of l's is `areTwo` with every one of theirs: "amount"; l has an amount and none of theirs has one: `null`, it stands, since S may have called whole what gives no amount; l or one of theirs has an amount that isn't read whole: `null`, it stands. *`amountsOf` is `null` for every line with "some", "several" or "about" in it, so it counts only where the line has a sign or word of money.* The same for days (`hasUnreadDay`), if it asks for a time. `others` are the lines compared.

**Then:**
- **`with`:** F's and S's entries one after the other, each cut to lines that answer now; `replaced` stays as each has it, and falls by piece 2's rule where the old line answers. Whose word it is isn't told apart: "The AI says ..." is true of both. What stood only beneath lines that went into the fold goes there too.
- **`differ`:** F's and S's groups, cut to lines that answer, through `groupsOf` and `provenOf`. A group goes where S put one of two beneath the other. One that only one AI gave, though the other has two of its lines in `parts`, is in `oneSays`, unless `differBy` proves it.
- **Order:** S's parts, F's own behind; within a part S's papers, then F's; but a line of case d right behind the first of its `others`, or it could be in the fold past eight sentences. Then what is beneath, then `namedAtFirst`.
- `answers`, `notAnswered`, `isOpenUntold` from the parts as ever; `differBy`, `twoAmounts`, `heads`, `counted` by piece 2's `reckoned` over what stands. `twoAmounts` is silent on a pair in `onlyFirst`. `mayBeMore` is the question's.
- **S says "none" everywhere:** each of F's parts is case e, however they match, and S's own fall away. F "none" too: "none".
- **Two lines that F marked as differing, and S names a third alone:** both go into the fold unless they clash with the third, as with a second reply today (`takenAlong`).
- **One sentence in two papers** is one line with both places, whichever AI named which.
- `faults` and `open` are S's.
- **F's `answers` is `null`:** its parts may be there twice; they are first made one by their words. None of them counts as whole, so that one without a partner is open, and nothing is disputed.

**What piece 3 takes from it:** in `adjusted`, a part with `wholeOn` stays whole while each of *those* stands, whatever else was left out. Without `wholeOn`, its rule as it is.

**Withheld:** the joining works on what the run may have; then `asShown` maps every list by `placesOf`, as `standing` does; an entry of `onlyFirst` whose `others` are gone keeps its place with `why: null`. Whoever may see less gets `SearchedLeft` (§3).
## 7. The small question (4c)
`twoLines(handed, {pairs})` in `found/ai-jobs/src/two-lines.ts`, one message, one element for each pair, words in `for-arch.md`, `VERSION` "1". A is the line that stands first in the papers. What isn't 1 to 6 is 6. Nothing but labels changes.

| Reply | In the result | At the lines |
|---|---|---|
| 1, 6, none | no entry | the label as it is |
| 2, 3 | "changes", `newer` | the label stays (Arch, 2), with "A stronger AI says that sentence 4 changes this." behind it at the older, the other at the newer |
| 4, 5 | "same", "apart" | the label stays, with "A stronger AI says that it doesn't." behind it (Arch, 2) |

## 8. Sentences (`screen.assistant.`)
| Key | English | Stands |
|---|---|---|
| `looking-again` | Not finished: a stronger AI is looking at this. | above a result whose run hasn't ended; till then none of the sentences below: `no_answer` is in that result already, and isn't true yet |
| `not-looked-none` | No stronger AI looked at this: there is none on this account that may be asked. | `did: "not"`; this and the next five never where the answer is "all" |
| `not-looked-little` | No stronger AI looked at this: too little was left on the account for it. | `little_left` |
| `not-looked-silent` | No stronger AI looked at this: it couldn't be reached or didn't answer in time. | `no_answer` |
| `not-looked-unusable` | No stronger AI helped with this: it gave no answer that could be used. | `unusable` |
| `not-looked-spent` | No stronger AI looked at this: the question had used up most of what one may take. | `question_spent` |
| `not-looked-stopped` | No stronger AI finished with this: you stopped it. | `stopped` |
| `stronger-all` | A stronger AI found a sentence for each part. It may have missed one. | "all", every part with `wholeOn`; else the built sentence. The papers hardly read (piece 1) are named here too, as under an open answer |
| `stronger-open` | A stronger AI read the papers too, and this stays open. | "some" or "none" after a joining |
| `stronger-disputed` | The two AIs don't agree whether this is all of it. | `isDisputed`, behind whichever of the two above stands |
| `stronger-new` | Sentences here that only a stronger AI picked: {count} | above them, where some are and not all; and `picked-stronger`, "Picked by a stronger AI", as the head of each one's menu |
| `only-first` | Only the first AI picked this. | each of `onlyFirst`; then, by why: |
| `only-first-amount`, `-day` | It gives another amount than sentence {number}. / It gives another day than sentence {number}. | one of `others`, the first; the program's word |
| `only-first-said` | That AI says that sentence {number} gives this differently. | "said", and only where no label of `differ` tells it already |
| `only-first-replaces` | That AI says that this changes sentence {number}. | "replaces" |
| `beside-first` | Read sentence {number} with this. Only the first AI picked it. | at each of `others`: else whoever reads the stronger one's sentence learns of no clash |
| `only-first-none` | Only the first AI takes this for an answer. A stronger one didn't. | in place of `only-first`, "none" |
| `first-only` | Sentences that only the first AI picked: {count} | the fold's title, after a joining; for whoever may see less `first-alone`, "Sentences picked at first alone: {count}" |
| `one-says` | One of the two AIs says that sentence {number} gives this differently. | `oneSays`, in place of "The AI says" |
| `changes-this`, `changes-that` | A stronger AI says that sentence {number} changes this. / A stronger AI says that this changes sentence {number}. | 4c, 2 and 3 |
| `says-not` | A stronger AI says that it doesn't. | 4c, 4 and 5 |
| `estimate-most` | If a stronger AI has to read it too, up to {most} in all. | the quote, `most` known |
| `estimate-most-unknown` | A stronger AI may have to read it too. What that takes isn't known yet. | `most` is there and not known |

None says "checked". `saidWithNext` (what goes along with the next question) keeps the labels of `onlyFirst` before their lines, and the fold's new title before those in it. New codes: see `edge/words/test/unmet-types.ts`.

**Estimate:** in `offered` (`quote.ts`) a second `estimate` over the first's steps and one more, `{asked: {...first, only}, times: 2}`. `high` is then that of `most`, so that `shown_changed` holds for the whole.
## 9. Tests
- **found/ai-jobs, `joined.test.ts`:** each of rows a to i; a clash by amount, by day, by F's mark, by F's `replaced`, by an amount where S's lines have none, and by one not read whole; none by a rounded one, by "some" without money, nor by another day in a question on money; S whole on F's own lines is disputed; parts matched by overlap, one that has two partners, one that has none; over all of these, no sentence of either answer is missing; `wholeOn` names S's lines alone. **`two-lines.test.ts`:** 1 to 6, rubbish as 6, the cut at 12,000, the pin.
- **slice/ai-use:** with `only`, refused at a limit though another account would serve; an AI not on the account's list; a recipient not told.
- **slice/assistant,** worker cases with a played AI: open, shown without a mark, then joined with one; each reason of §4 leaves the first answer; five minutes pass, and the late reply costs and changes nothing; a stop right after giving out makes no second call, nor does one that broke off; too little room to write asks nobody; after a second look the words are asked for and search what is left; `stopRun` during the look; a paper limited during it brings the first AI again, and the stronger one only if its question hadn't gone out; everything fitted one message, so no words; the order of the message.
- **slice/answer-check:** whoever sees less keeps `onlyFirst` and nothing else. **ui/ai:** unfinished: the line, no menu, nothing kept; each reason; labels and fold. **Piece 3's `adjusted.test.ts`:** one case with `wholeOn`.

**Suites due, once, by the last reader:** those four, ui/ai and edge/words.
## 10. Order and size (guesses, code + tests)
| | What | Lines |
|---|---|---|
| 0 | types of 4a and 4b, one commit, this being read blind; 4c's with them | 90 |
| 1 | `joined`, `by-words.ts`; needs piece 2's `reckoned`. May go beside 2 (found/ai-jobs) | 230 + 170 |
| 2 | 4a: `only`; `stronger.ts`, `comes`, `orders`, `tends`, `stopped`, `progresses`, quote (slice/ai-use, slice/assistant) | 280 + 160 |
| 3 | 4b: `message-again.ts`, `look_on`, `exchanged`, the lists by places (slice/assistant, slice/answer-check) | 190 + 80 |
| 4 | the screen, after piece 3's (ui/ai, edge/words) | 130 + 60 |
| 5 | 4c (all but slice/ai-use) | 190 + 90 |

About 1,650 in all (the page: 1,500). 4a has no use without 4b, so they land together. Two builders: 1 and 4, and 2 and 3.
## 11. What can be left out
- **4c, without harm to his aim (1433).** It changes labels on two lines that are both in view, and finds no wrong answer. But it is part of what he chose ("also"), so to drop it is his. It is built last (Arch, 3).
- **The stronger AI's own words** aren't in his words, only in reading 2. Keep them: else it reads mostly the same pages for forty times the price, and a missing page was the commonest cause of an open part.
## 12. Weakest points, and what was guessed
1. **A confident wrong "whole" closes a part that was rightly open** and puts the first AI's line into a fold. If that line clashes in words alone, only the fold's count tells. This can make an answer worse, against Bob's aim. What the program can do cheaply is in §6 ("replaces"; an amount where theirs give none; `isDisputed` where S found nothing new; the papers hardly read). What is left: S names a new line, wrongly, and calls it whole. The trial must count it.
2. Five minutes may be too short for 32,000 tokens of thinking*. Then the dearest call is paid and lost.
3. Parts that overlap by a word and mean two things are matched, and a line of one may go into the fold.
4. `comes` has a second meaning at this stage.
*Guessed:* what is starred; that `reckoned` takes sentences, titles, `parts`, `with` and `differ`, as its reading says; that piece 1 puts the settled pairs into `ask`; that `forWork` refuses what `mayPay` would for the account that served a step before.
