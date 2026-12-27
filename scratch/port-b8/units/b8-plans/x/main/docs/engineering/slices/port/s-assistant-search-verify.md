# The assistant's search, judged answers and the kernel's two changes: blind verification

23 December 2026, `git diff origin/main...HEAD` at 51486f0e. Read against the canon entries cited, ARCH7-ASSISTANT.md, the dependencies' contracts and the four standards groups. No test of a package was run. One probe, of `slice/looks`' readers (V1).

The two kernel changes hold: `RefusedWhy`'s new fields reach every answer that refuses (call, door, dry run, `needs`, one item of a set) and nothing under another name does; `CITES` is registered with the canon's meaning, is refused to anyone else, and is written in two scopes. No package's code registers `cites` any more. No defect found in `slice/standing` or in the two folds. `slice/assistant`, `fleet/agent` and `slice/standing` have no code, so what is found there is in what the contracts promise.

## V1 (defect)

**Where:** packages/slice/assistant/contract.ts:1080, 1084-1099; packages/fleet/agent/contract.ts:155-160

**What:** What is kept of an AI's own search cannot be written to the log of looks, where the contract says it stands. (a) `SearchedBy.engine` and `OwnSearch.engine` hold the engine by the name its provider gives it, free text such as "Google Search"; a look's detail takes only codes. (b) `words` may be `null` where the provider does not say them; a described subject must have words. (c) Nothing bounds an AI's or `searchWeb`'s words at the log's 2,000 characters. In each case the look is refused `look_malformed`, so the one thing that is to stay of a search (words, engine, time, outcome) is lost, and `runProgress.searches` ("as its log keeps them") cannot tell the member which engine it was.

**Evidence:** Probe of slice/looks' own readers: isCode('Google Search') and isCode('Bing') are false, isCode('google_search') is true; subjectOf({kind:'described',words}) is null for words null, blank and 2,001 characters long. slice/looks contract.ts:250, 280, 331-342. Neither the notes nor OWED.md asks slice/looks for anything.

**Breaks:** e0k0v5 (the member is told which engine was used); ARCH7-ASSISTANT B (words, engine, time and outcome stay); d7c9f2; slice/looks' LookDetail and DescribedSubject

## V2 (defect)

**Where:** packages/fleet/agent/contract.ts:441-444 against 281-301, 351-357, 366-371

**What:** The results of an AI's own search outlive the run, and the promise about them contradicts itself. `takeUp` says that the results of a search are dropped when the stretch ends and are never given to the main program; yet `CallTold.searched` carries them there, in `told` and again in `toldLater`. `toldLater` is by definition for a call that ended after its stretch did, or whose payer became known later, so the worker must store the results past the stretch to tell them, and the main program receives them for a run that is over. Nothing says that `toldLater` carries the words, engine and outcome alone, or that the receiver drops the results.

**Evidence:** Read together: `Halt` ("drops all it has of it but what its calls took, which it still tells"), `CallTold` ("the searches ... told whatever became of the call"), whose type includes `OwnSearch.results`.

**Breaks:** Bob, 22 December 2026 ("Civicsmith doesn't need to store search results"), ARCH7-ASSISTANT B (they last only while the run is working); 7z23py

## V3 (gap)

**Where:** packages/slice/assistant/contract.ts:353-359, 1086

**What:** Nothing deletes a search's results when the run stops working. `WebSearched` promises that they are held only while it works, but the one consumer that clears deletes what a run found a day after it ended, or, where a hold covers its project, only once a device takes it. The other deletions (`answerTaken`, `expungeFromAssistant`) are a member's acts. The code could keep every result for a day, or for as long as a hold stands, and meet the consumer's text.

**Evidence:** `assistant-forgetting`: "what a run was asked, found and answered that no device took, a day after it ended ... keeps its copy until a device takes it". Results are part of what was found; no exception is stated there, in the header (lines 12-18) or in CLAUDE.md rule 11.

**Breaks:** Bob's ruling as in ARCH7-ASSISTANT B; the promise at line 1086; e0k0v5

## V4 (gap)

**Where:** packages/slice/assistant/contract.ts:966-984, 982, 985-997

**What:** A verdict on a standing question's reading does not work. Such a run gives many answers, each with a mark of its own (`AnswerMark`: "which of its answers this is"), but `AnswerJudged` holds the run alone, and says that this is all that is kept, and `judgeAnswer` says that the later verdict holds. So the verdict on a second reading replaces the first's, or is counted twice when the first is said again; nothing kept can tell which. Besides, `answer_absent` is given where the run "has not ended", and a run between readings has not, so its answers cannot be judged at all until the last day.

**Evidence:** `RunState` has `between_readings`; `runProgress` answers one reading after another, each with a mark. The mark, or which reading it was, is no word of the answer and could be kept.

**Breaks:** vm8xj2 (accuracy measured; each wrong answer traced); the contract's own `AnswerMark` and `runProgress`

## V5 (gap)

**Where:** packages/slice/assistant/contract.ts:141-144, 999-1002; packages/slice/assistant/CLAUDE.md:53

**What:** "Which runs they were, and whose, is told to nobody" is not so. The export classes send every verdict out, and a verdict is a row with `run` and `by`. A conversation is seen by its member alone, so the export tells its readers who judged which private run. The doc comment on `ASSISTANT_READINGS`, which says what is exported, names neither the verdicts nor the search settings.

**Evidence:** CLAUDE.md:53: "verdicts on answers are exported"; `AnswerJudged` has `run`, `by`, `at`.

**Breaks:** the promise of `answersJudged`; xh1y8s; m3nb22

## V6 (gap)

**Where:** packages/slice/assistant/contract.ts:1015-1023; packages/slice/assistant/CLAUDE.md:48, 51

**What:** Expunging a run leaves the words of its searches. `expungeFromAssistant` promises to remove "its words for good: what was asked, found and answered"; the words of the run's searches, written from the question and from what it read, stay in the log of looks and in `runProgress.searches`, and the member is not told. `WebSearched.words` is "`null` where ... expunged", but nothing says by what act: it is `slice/looks`' `expungeWords`, look by look. The same holds of a document expunged (`startAssistant`: "every word read in the document or said of it"). CLAUDE.md rule 11, "No row, log or item holds the words elsewhere", now contradicts rule 14, by which the log keeps a search's words.

**Evidence:** slice/looks contract.ts:955-1010 removes a look's words only by its own op; the assistant's contract names no call of it and does not send the member there.

**Breaks:** 9vk4q9, d5kpaf, 2tmbhk; the contract's own promise

## V7 (gap)

**Where:** packages/slice/assistant/contract.ts:1084-1099, 1154-1168, 1170-1188

**What:** A refused search does not say all it knows. An engine answers when it may be asked again and what is wrong with the browser (line 262-272), the reason `kernel/ops` was given `askAgain` and `browser`; but neither `searchWeb` nor `readWebPage` promises to pass them on, as `openRunLogin` does, and `WebSearched`, which is all the member is shown of the search, has no place for either. The member learns "refused" and not that it can be asked again in ten minutes.

**Evidence:** `openRunLogin` line 866-868 says it; the two web ops are silent; the type fence in test/contract-types.ts fixes `WebSearched` at six fields without it.

**Breaks:** 4bcd76 (the assistant explains the refusal to the member); e0k0v5 (a refusal is said); fetch-browser-port.md, "To decide 2"

## V8 (gap)

**Where:** packages/slice/assistant/contract.ts:1090-1092, 1386-1389 against 1157-1158; packages/slice/assistant/CLAUDE.md:51

**What:** A refusal of an AI's own search is not treated as any other's. The contract says that no other engine is tried in place of one that refused, and that the member is offered another; where the refusal is an AI's own search, the system's engine takes over from the next step with no act of the member's, which sends the words to a second company. The notes state the choice (29), beside its opposite (30), and CLAUDE.md rule 14 states only the opposite.

**Evidence:** "offered the system's in its place" is said of the AI, not of the member; `others` is then a list the member could still choose from while the switch is already made.

**Breaks:** e0k0v5 ("that is said and another is offered"); 4bcd76; ARCH7-ASSISTANT B

## V9 (gap)

**Where:** packages/slice/assistant/contract.ts:985-997

**What:** `judgeAnswer` does not say what is answered where `right` is true and `because` is given, or `right` is false and `because` is `null`. The type admits both. A wrong answer with no cause kept is counted wrong in `right` and under no cause in `wrong`, so the figures of `answersJudged` disagree.

**Evidence:** `because: WrongBecause | null` beside `right: boolean`; the comment says only "where it was not, the kind of what was wrong".

**Breaks:** vm8xj2 (each wrong answer traced to its cause); xh1y8s

## V10 (standard)

**Where:** packages/slice/assistant/contract.ts:252-254, 262-272

**What:** `WebEngine.search` refuses with "what is wrong with the team's browser where that is why", yet no engine can use that browser: it is reached by the hosting platform's search or a service's key, and the same comment says that no search site's page is fetched. It is left from fetching a results page, which ARCH7 rules out, and invites an engine built so.

**Evidence:** `reached: Exclude<EngineReached, "ai_own">` leaves `hosting_account` and `service_key` alone.

**Breaks:** ARCH7-ASSISTANT B (nothing fetches Google's results page); 253mer

## V11 (standard)

**Where:** docs/engineering/slices/contracts/assistant.md:41; docs/engineering/slices/contracts/contract-assistant-port.md:106

**What:** Two texts brought up to date still say that a document expunged is taken out of "every run and judged answer". A judged answer now holds no words, so nothing can be taken out of it. The second is the text the coordinator is to record in harvest map §6.

**Evidence:** Point 17 of the same notes, and `startAssistant` (corrected to "an answer no device has taken").

**Breaks:** ARCH7-ASSISTANT A1; the task's "their notes with them"

## V12 (standard)

**Where:** packages/kernel/record/contract.ts:122-126

**What:** The comment on `createRecord` was not wrapped again after the insertion: line 124 is 180 characters, where the prose around it keeps to 120. In packages/fleet/agent/contract.ts:259-260 the comment on `Leave` breaks in mid-line likewise.

**Evidence:** awk 'length>120': the other long lines there are nearly all citations, which cannot be broken.

**Breaks:** vg78jc (one format)
