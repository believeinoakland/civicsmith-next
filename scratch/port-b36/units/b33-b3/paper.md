# The rest of B3's AI part: the paper

Drawn 1 January 2027 from main, d9ccbf56e (1398, 1406, 1407, 1415 are in it). Read only: no code changed, no test run, no AI asked. One `node` line showed how `Intl.NumberFormat` writes seven amounts. Anthropic's page on prefix checks was read anew. Nothing of claude/arch45-answering, tools/answering-trial or the store was opened.

| Notice | On main | Mend | Lines, cases in them |
|---|---|---|---|
| `n69k9gkve` a paper's own day | stands | `interpretation` (contract), `time` (contract), `app/plane` | 215 |
| `n0tbg9zbq` a refused run | 2 met; 1 met for a listed AI with `binds`, **stands for a team's own AI** | `fleet/agent` messages.ts | 45 |
| `n30maq06q` a published case refused | stands, and wider than told | `app/plane` named.ts | 25 |
| `ndv3ngsqk` the panel | 1st report met; 6-7 half met; 6-4, 6-8, 6-10, 6-15 stand; 6-18 waits for `ui/shell` | `ui/ai`, `edge/words` | 245 |
| `nq3ftmqwz` a test's cost | stands, both halves | `ui/ai` | 45 |
| `ngmd09t0a` words on one's AI | stands, all three | `ui/ai`, `edge/words` | 55 |
| `n4v5zecds` | not in these packages (`ui/projects`) | B2 | 0 |
| `n8ee3bdwk` | **met** | none: close it | 0 |
| `ngg1kns3a` | none of it in these packages | B2 | 0 |

No word told to an AI changes. Nothing passes a check of an answer that fails today.

---

## 1. `n69k9gkve`: the day that a paper's reader found

**What is so.** `daysStated` (`substrate/time` src/dated-facts.ts:543) tells only dates that time holds. `interpretation` gives time one only once a part was cited or asked for (src/drawing.ts:251, `owed`). The run takes its days from `app/plane` src/compose.ts:2937 alone. So a paper that nobody cited has no day, and `withoutDay` counts it.

**Two things that the notice doesn't say:**
1. **A policy's day gains nothing.** Its reader finds the day on which it takes *effect*; `daysStated` leaves that kind out on purpose (`OWN`, dated-facts.ts:490). Told are a meeting's (agenda, minutes) and the day a staff report bears.
2. **`null` of `daysStated` means two things:** no date held, or two that differ (or one that its passage doesn't give). `app/plane` can't tell them apart, and no read of time that waits for nothing does. If it filled every `null`, it would tell a day where members' dates contradict each other. So time has to take the found day in and judge both by its one rule.

### `intake/interpretation`
New `src/own-day.ts`. `valueOf` comes out of `ownDates` (drawing.ts:233-239), which then uses it too, so that there is one rule. `OWN_DATE` is exported from drawing.ts.
```ts
/** As far into a paper as a day found is looked for: its readers find one in the first 80 lines, or in the head of a report. */
const HEAD = 20_000;
const MOST = 200;
export const daysFound: typeof C.daysFound = (interpreting, ctx, documents) => {
  if (documents.length > MOST) throw new TypeError("interpretation: too many documents asked of at once");
  const state = State.of(interpreting);
  const matchers = matchersOf(state.given.view());
  const keptIn = keptAt(state, ctx);
  return documents.map((document) => {
    const text = textStands(state, ctx, document);
    if (!matchers.ok || !text.ok || text.value.stands !== "read" || keptIn(document) !== null) return null;
    const found = foundHeld(state, document);
    const own = found === null || found.why !== null ? undefined : OWN_DATE[found.type ?? ""];
    if (own === undefined || own.kind === "effective") return null;
    const { dates } = matchers.matchers;
    const day = valueOf(own.said(factsHeld(state, document)).date, dates);
    return day !== null && dates(headOf(state, ctx, document)).some(({ date }) => date === day) ? { kind: own.kind, day } : null;
  });
};
```
`headOf` walks `unitsAt(state, ctx, document, WHOLE)`, stops once the units hold `HEAD` characters, and joins them by `TextGiven`.

The look into the text is needed: `longDate` (`found/recognisers` src/content/dates.ts:27) turns "February 31, 2051" into 3 March, a day that the paper doesn't give. Drawing is safe from that by the same look (drawing.ts:243).

`OWN_DATE`'s `kind` is typed `DatedFactKind`; narrow it with `satisfies`, never with a cast.

**Contract** (99,996 of 100,000 bytes). New, about 850 bytes:
```ts
/** Takes the handle, a context and at most 200 documents, more being a defect that throws, and returns of each, in
 *  order, the day that the reader of its kind found: a meeting's, of an agenda or minutes, or the one a staff report
 *  bears. `null` where it found none, the head of the text doesn't give it, the text isn't read or may not all be told
 *  to the call. It is the day a cited part's dates are drawn by; this draws and keeps nothing. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const daysFound: (
  interpreting: Interpreting,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly ({ readonly kind: "meeting" | "issued"; readonly day: string } | null)[] = daysFoundImpl;
```
(The cites of `5w9vtw` and `8ghvb1` stand in src/own-day.ts.) **Room first, about 1,050 bytes,** each sentence said elsewhere in the same contract:

| What goes | Bytes | Where it stands still |
|---|---|---|
| `startInterpretation`: "Each takes a claim before it begins ... writes what completes it last." | 131 | the cites `c4p7nt`, `18rb1g` under it |
| the same: "No order holds between a part and a reading again ... (`landKind`)." | 166 | `InterpretedPart`, third paragraph |
| `interpretCited`: "A call made for a member who is away ... and throws." | 87 | the head of the file, lines 18-21 |
| `InterpretStands`: ", and until its first reading has ended ... read again" | 109 | `InterpretedPart`, third paragraph |
| `interpretPart`: "Of a document still being read for the first time ... ends." | 104 | the same |
| `statesOfData`: "More documents than one ... by `statesOfDocuments`." | 71 | `statesOfDocuments` itself |
| `compareCaptures`: "Where nothing is certain it reports the difference ..." | 82 | the cite `5etp4n` under it |
| `contentOf`: "None of it is a finding: a register is a reading." | 54 | the cite `0tsxa5` under it |
| `Named`, second paragraph, from "Where the text doesn't tell cells" to "no word in a name." (552) | about 250 | shortened to: "Where the text doesn't tell cells or columns apart, as on a PDF's page or a slide, it is any heading shortly above, and then only for seven digits or more that read as nothing else, as a date, an amount, a docket's number or a key does, or "Permit 1354679"; on a page only a line of headings names them (`telephoneHeadings`, `found/jurisdictions`)." |

The eight were counted by program (804 bytes), each found once. None is a rule that a caller lacks afterwards.

### `substrate/time`
`daysStated` gets a fourth, optional parameter, so every caller of today stays as it is:
```ts
  found?: readonly ({ readonly kind: DatedFactKind; readonly day: string } | null)[],
```
> `found`: of each document, in the same order, the day that a reader found in it and nobody had drawn, which is kept nowhere. It counts as one more date of the document, and not at all where time holds any date of these kinds for it that can't be told: one gone stale, or that its passage wasn't found to give.

```ts
  const drawn = found === undefined ? new Set<string>() : datedAtAll(state, ctx, documents, kinds); // any row of the kinds, stale ones too
  return documents.map((document, n) => {
    const held = (stated.get(document) ?? []).map(({ kind, value }) => ({ kind, day: dayNamed(value) }));
    const one = state.sees(ctx, document) ? (found?.[n] ?? null) : null;
    const all = one === null || (held.length === 0 && drawn.has(document)) ? held : [...held, one];
    // from here as today, over `day`
```
So "none where the two differ", and "a meeting's only where the paper states none of its own", fall out of the one rule. About 400 bytes; the contract stands at 98,306 after item 1418, and keeps some 1,300.

### `app/plane`
compose.ts:2937: `paperDays: (ctx, papers) => daysStated(time, ctx, papers, daysFound(interpreting, ctx, papers))`. Hold the order of making: `interpreting` is made at 1469, before this. A search gives 28 papers at most.

`slice/assistant`: no code. One clause in the comment of `AssistantStart.paperDays` (contract.ts:416): "and the day that a paper's reader found where none was drawn".

**MARKED, for a second reading: who may learn of what.** The day is asked in the run's own sight, of papers that the run has read already. `textStands` answers a document out of use, or out of sight, with nothing. A text kept inside the team gives no day to an AI (`keptAt`), which is stricter than today: a *drawn* day of such a paper is told. That stays as it is, and time tells it. Look also whether `keptFrom` answers `null` for a member who is away.

**Old cases made untrue:** none found. own-day.cases.ts calls `daysStated` with three arguments; `paper-days.cases.ts` puts in days of its own.

**New cases.** `interpretation` test/workers/own-day.cases.ts: (1) agenda, minutes, staff report, policy and a paper of no kind, nobody having cited any: the day and kind of the first three, else `null`; afterwards nothing is drawn (`datedFactsFor` is empty). (2) "February 31, 2051" gives `null`. (3) a reading still under way, a paper out of sight, one kept inside the team asked by an AI: `null`. `time`, its own small file: (4) found alone; found equal; found that differs; two held that differ, and found; held stale, and found; held not in its words, and found; a meeting's found beside an issued one held; a paper out of sight. Eight rows in a table like `ROWS`.

---

## 2. `n0tbg9zbq`: a run that Anthropic refuses

The page (`build-with-claude/preserved-thinking/prefix-checks`, read today): Opus 5.6 and Sonnet 5.6, among others, answer 400 where `system`, `tools`, an earlier message, **or a text before a thinking block in its own message** changed; other recent models may. So the notice's inference is right.

- **Part 2 (`max_uses`) is met.** A listed AI with `binds` and adaptive thinking has such thinking dropped by the provider (messages.ts:69-75). A team's own AI is never offered the search: its settings say `search: { known: false }` (`slice/ai-catalog` src/catalog.ts:99), so `searchIn` gives `none`, and its tools don't change within a step.
- **Part 1 stands for a team's own AI,** and for a listed one without `binds`. messages.ts:241 drops a text of nothing. In `[thinking, "", thinking, tool_use]` the second thinking then has another text before it, and the next call is refused.

**Mend,** in `readMessage`, for every AI of this form: what was thought after a text that isn't sent back isn't sent back either. The page allows leaving out the newest thinking, never one in between, and "once a block is out, keep it out"; here it is out of `kept` for good.
```ts
  const isNothing = (block: Fields): boolean => block.type === "text" && text(block.text).trim() === "";
  const isThought = ({ type }: Fields): boolean => type === "thinking" || type === "redacted_thinking";
  // What was thought after a text of nothing is bound to that text, which the provider wouldn't take back.
  const from = blocks.findIndex(isNothing);
  const sendable = untilSaid(
    blocks.filter((block, at) => !isNothing(block) && !(from >= 0 && at > from && isThought(block))).map(...),
```
No setting, no contract change, `ai-catalog` untouched. The adapter's `version` stays 1: nothing that a list names changes.

*Tradeoff:* the model loses what it thought after the empty text in that one answer. An older model with thinking switched on, whose answer *began* with an empty text, could be refused for a call without its thinking. No plan of our list switches thinking on so today.

**Old cases:** adapters.test.ts:847 and :859 stay true (nothing is thought behind the empty text there). **New case,** beside :847: `[thought, empty, thought2, use]` with `tool_use` keeps `[thought, use]`; `[thought, use]` keeps both; `[empty, thought, hello]` keeps `[hello]`. Tried on no AI (item 1135).

---

## 3. `n30maq06q`: a published case that a run can't read

**What is so.** `namedInPublic` (`app/plane` src/named.ts:119) drops whose work a thing is, and keeps the thing. `mayStillHave` (`slice/assistant` src/read.ts:381) asks the record of each thing held, and a question limited to a project other than the run's fails `isWithin`. `reads` (src/using.ts:178) then answers `subject_absent`.

- **Can a published case carry such a question?** Its answer names each finding's question by its id (`FindingOpening.question`, `slice/public-read` contract.ts:826). A question asked in a member's own private project, or raised by a run over a hidden one, is limited to it until an act of its own opens it (`slice/inquiry` contract.ts:10-14, :358, :521). I found no place in `slice/publication` or `slice/case-checks` that looks at a question's limit, by search and not by reading the whole.
- **Wider than told:** the same holds for `list_cases`, where one such case would take the whole page with it, and for a question removed since.

**Mend:** `return { documents, things: [], work: [] };` and its comment: "what is published is anybody's, whatever it names". Documents stay named: what an AI was given of one goes once it is removed for good, and it is judged as before.

**The id stays in the answer.** The notice says it shouldn't. But it is in the published page that anybody reads, and is what `read_published_finding` is asked by. Asked of the record, it answers the run as absent.

**MARKED, for a second reading.** An AI may then read a published case whose question is limited to a project *kept away from AI*. Today `isWithin` stops that by chance, and only where the question is limited: a case of a project kept from AI whose question is the team's is given already (`work: []`, named.test.ts:77). Question 2 for Arch. Also: a teammate who sees what the run read is no longer held back by such a question (`seeing`), which is right of what is public.

**Old case:** named.test.ts:77 stays true. **New case** beside it, with a held question of its own in `KNOWN`: published, it names nothing; of the record, it does.

---

## 4. `ndv3ngsqk`: the panel

**First report: met.** `PAGELESS` (`ui/ai` src/conversation.ts:693) says of each kind what page decides it, or that none does; "until a member takes it up there" is gone (`proposed-says`: "What becomes of each is for a member to decide.").

**6-4 stands.** edge/words screens.ts:265 is untrue: no search by words is in the log (`app/plane` src/tools.ts:386). "Show where it looked" then says "Nothing here".
- `screen.assistant.searches-kept` becomes: **"Where it looks for one person, body or place by name is kept in your team's log of searches. What it looks for by words isn't kept."** (asking.ts:463, before a run.)
- The button (conversation.ts, `lookedShown`) stands only where `did.looks > 0`.
- An empty log says, in place of the shell's "Nothing here": new `screen.assistant.looks-by-words`, **"It looked by words or read on, and that isn't kept here. It worked over:"** and `overNamed(shown.over, at)`. How many searches and pages stands above it already (`countsShown`).

**6-7 is half met.** Since 1415 the page stands beside the link ("Page 3"), and the quote on its card. The link still opens the document at its head. The notice's way isn't there: the address's `within` is a project or a question (`ui/document` contract.ts:13), and a place has none. That needs `ui/document` and a third part of an address in `ui/shell`, whose contract has 27 bytes left. It waits with `nbnk2xxtf` for the shell's next change.

**6-8 stands, its first half.** What is proposed by `propose_citable` is a passage's *address*, no id of the record, so `named` falls back to "something your team holds". Mend:
- `panel.ts` asks `read_content` (new in `ops.ts`; `ui/ai` gets the dependency `slice/content`, a link in pnpm-lock) for at most 20 of a turn's passages, each in the reader's own sight, by `each`. The document is known where the work was over it, or was asked to read it (`askedAbout`).
- `madeShown` draws for that act one row a passage: its words (`written`, 200 characters, then "…"), its document by name with the link, and `said("screen.project.a-passage")` where the words can't be told. More than 20: how many more.
- For a teammate's work, whose document isn't told: the count alone, no link and no "something your team holds".
- The document's page reads its marked passages anew every 45 seconds already (`ui/document` src/document.ts:84). That one can't be **set aside** has no act in `slice/content` at all. It stays in the notice.

**MARKED:** each passage is asked of in the reader's own sight. A refusal and a passage that is gone read alike.

**6-10 stands.** panel.ts:147 asks `myAi` once. Mend: `each(refreshed(look(OPS.myAi, { project })), ...)`, as `runs` beneath it. The same at `setters` (panel.ts:174), so that both stay one ask. *Tradeoff:* it can lag by 45 seconds. Asking at the very end of a run needs something of the shell that it doesn't have.

**6-15 stands.** conversation.ts:337 says "isn't kept here any more" while the device hasn't been read. `Held` gets `isUnreadable: boolean`: false at first, true where `kept.all()` gave `null` (keeper.ts:336), false again once read. `Turn.isDeviceRead: boolean` becomes `device: "read" | "waiting" | "unreadable"`. Of a turn whose question isn't known: `waiting` says neither line, `unreadable` only `answer-device-unread`, `read` as today. Nothing says any more that what was asked is gone where nobody could look.

**6-18 waits:** nothing brings a panel to the head of an answer but the shell (`given.ts`, `settle`).

**Old cases made untrue:** keeper.test.ts:408 becomes `["answer-device-unread"]`; :482 becomes `[]`. Search `isDeviceRead`, `searches-kept` and `myAi` in ui/ai/test before the first run. **New cases** in test/panel-says.test.ts: an empty log; no look, no button; a passage with and without its words; a teammate's; a device waiting, unreadable and read.

---

## 5. `nq3ftmqwz`: what a test would cost

- `moneySpan` and, through it, `estimateShown` (parts.ts:279, :426) write to 12 places. They are estimates, shown after "about" or as a typical cost. New `aboutOf` beside `moneyOf`: `{ style: "currency", currency, maximumSignificantDigits: 2, roundingPriority: "morePrecision" }`. Tried in Node: 1.178044 is "$1.18", 21.774226 "$21.77", 0.00342 "$0.0034", 0 "$0.00", 1234.5 "$1,234.50", 178.2 yen "¥178". Two ends that come out alike are written once. What was spent, limits and prices keep `moneyOf` to the last digit.
- The key: the field stands exactly where the AI was saved as one that takes none (testing.ts:225). It goes, with `mayTakeKey` and the two words `with-key` and `with-key-needed`; `withKey` is `own.takesKey`. *Tradeoff:* who saved "No" wrongly has to add the AI anew. "This can't be changed later" says so already.

Old cases: search ui/ai/test for `withKey` and for amounts of more than two places. New: one table of amounts, and a test begun without that field.

## 6. `ngmd09t0a`: words on one's own AI

- **6-14.** `isReached` (`slice/ai-use` src/limits.ts:177) counts the room kept for calls whose cost isn't stated, so a limit at 97% is told as reached. Codes/slice-ai-use.ts:65: **"A limit leaves no room for more work."** And `loan_limit`: **"A limit on a loan leaves no room for more work."** Both are true at 100% too. `alert` stays.
- **6-16.** `endShown(end, isOwn)`: in `turnShown`, whose turns are the reader's own, `stopped` reads new `screen.assistant.you-stopped`: **"You stopped it."** `teamsShown` keeps "Its member stopped it".
- **6-17.** limits.ts:305: the field "Whose use counts" stands unless the account is a member's own and lent to nobody (`account.owner.kind === "member" && account.lentTo.length === 0`). There `counts` is `"everyone"`. `limit-same` and the table stay.

Old cases: search for the two codes' words and for `limit-counts-needed`. New: the three, in the same small file.

---

## 7. What isn't here

- **`n8ee3bdwk` is met.** The entry now says that what goes because a document was goes the way the document went, an AI's words among it. `slice/assistant` does: src/forgetting.ts:267 and :258 ask with `{ ground, follows: document }`, for a run, a find, the web's part and what was proposed alike. The comments at contract.ts:980, expunging.ts:5 and forgetting.ts:75 speak of a member's own act, and of what nobody took; both are still true. Nothing to write: close it with B3.
- **`n4v5zecds` and `ngg1kns3a`** have no line in these packages (`personsNamed` and `askChosen` occur in none). **For B2:** the project's page already asks for its open proposed steps (`ui/projects` src/project-seen.ts:307), and the words of `steps-says` agree with it. So the second report of `n4v5zecds` (6-5) looks met. I read no further.

## 8. The cut

| Builder | What | Lines | Suites due, once, by the last reader |
|---|---|---|---|
| **1. What is told** | §1 to §3: `interpretation`, `time`, `fleet/agent`, `app/plane`, one clause in `slice/assistant` | 285 | `intake/interpretation`, `substrate/time`, `fleet/agent`, `app/plane`; and what the two contracts reach |
| **2. The panel** | §4 to §6: `ui/ai`, `edge/words` | 345 | `ui/ai`, `edge/words` |

They share no file, so they can go side by side. Order within 1: the room in the contract, `daysFound`, `time`, `compose`; §2 and §3 are commits of their own. Reader: one blind for 1, with the three marked places; one for 2.

**What opening `time` costs.** 113 packages stand on `substrate/time` and 89 on `intake/interpretation` (counted from package.json, tests' dependencies too). So `time` adds 24: `substrate/` calendar, law, norms, norm-binding, obligations, money and the like. Item 1418 has `time` open now. **If that landing's suites haven't run yet, put time's part there: some 25 lines and 45 of cases, with no user until B3.** Then B3 doesn't open `time` again. That is the coordinator's to weigh; the parameter is optional, so nothing breaks either way.

**edge/words** gains two keys, changes three and loses two.

## 9. What I decided, as rulings

1. **A paper that nobody cited is told by the day that its reader found, where the paper's head gives that day; nothing of it is kept.** *Tradeoff:* a day that a machine found stands beside a sentence with no member having looked at it, as a drawn one does already.
2. **Where that day and one that the record holds differ, none is told, a member's own date included.** *Tradeoff:* a right date of a member's can go unsaid because the reader misread.
3. **The day on which a policy takes effect isn't told as its day.** *Tradeoff:* a policy stays without one in an answer.
4. **A day of a text kept inside the team is told to no AI by this way.** *Tradeoff:* a drawn one of the same text still is.
5. **What an AI thought after a text of nothing isn't sent back to it.** *Tradeoff:* it loses that thought.
6. **What the team published is given to any run whole, the ids of its questions too.** *Tradeoff:* an AI learns that a limited question has an id, which anybody can read on the web.
7. **An estimate is written to two places, or to two figures that count below a cent; what was spent, to the last digit given.** *Tradeoff:* the bounds are rounded to the nearest, so the upper one can lie half a cent too low.
8. **Nothing is said of what a device keeps until it was read; and nothing is said to be gone where it couldn't be.** *Tradeoff:* a turn stands for a moment without its question.
9. **The panel reads anew every 45 seconds which account serves.** *Tradeoff:* "No account can do this now" can stand that long after it stopped being so.
10. **A limit is told as leaving no room, not as reached.** *Tradeoff:* at exactly 100% it says less than it could.

## 10. For Arch

1. **No word told to an AI changes, but more papers have a day in their title lines** ("(meeting of 14 March 2051; page 1)", in the words of today), and fewer are counted as having none. Keys of the next trial that rest on a paper without a day may be off. I didn't look. `answer_from_record` needs no new VERSION for it: what it is handed changes, not the job.
2. **May an AI read a case that the team has published, where its question is limited to a project kept away from AI (`hjk254`)?** Recommended: yes, since anybody can read it, and a published case of such a project whose question is the team's is given today. If no, §3 keeps the thing where its project is kept from AI, 6 lines more.
3. **Folds, if agreed:** `f49wsh`, one clause: a day that a paper's reader found may be told beside what an answer quotes, and is kept nowhere. `ej0xnp` and `8bzc9n`, if they say anything of papers without a day.
4. **For Bob by way of Arch: nothing.** No part lets an answer pass that fails today.
