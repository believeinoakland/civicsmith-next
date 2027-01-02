# Part 7 of S, read by its first reader (2 January 2027)

Branch claude/sm-b34-content, read at 463cb9737d; two commits of mine: **ce2795bd3** (code, one case), **e745573d2** (a contract sentence, the owed page). **content, office-acts, sweeps and app/plane: SOUND.** The landing isn't, until the lines under "Filings" and "The four mends" are in: part 7's own change of test readers to `"gone"` hides both.

## The table, by the code (is a passage in a document's list, a search, a count, a position?)
"Blind" = the run had read something kept from them.

| The passage | The run's member, and who sees all | Blind | System | Another AI |
|---|---|---|---|---|
| Made by a member, or by an AI before the change (no row) | yes | yes | yes | yes |
| Marked or cited by one run since | yes | no | yes | by its own sight |
| Marked by two runs | yes | yes, if all that one of them had read is told them | yes | alike |
| By a run of which nothing is known | no | no | yes | no |
| By a run, then a member marks, cites or attests | yes, still labeled the AI's | yes | yes | yes |
| By a member, then a run | yes, the member's; no row is kept | yes | yes | yes |
| Member used it, then withdrew the leg or attestation | yes, for good | yes | yes | yes |
| A paper the run had read is expunged | yes | yes, if they could see it as it went ("gone") | yes | alike |
| A paper the run had read is purged | its member yes, others no | no | yes | no |
| Its own document expunged or purged | gone, rows with it | gone | gone | gone |
| A copy put back or taken over | as the run is known there: `answer` never travels, `rests` only in a complete copy; else no, its own member included | no | yes | no |

Whoever has the address opens it in every row. A passage hidden from everybody in the copy comes back with the first member who marks its place.

## Findings (weight 1 to 5)
1. **(3, mended, ce2795bd3) A passage of an earlier reading, cited by a member, stayed hidden.** `judge.ts` `targetAsked` (also determinations, breach-effects, norm-answers, project-journal) asks `cite` for the place as it reads *now* and keeps the address named. After a new reading these are two pieces: the new one was made the member's, the one cited stayed a run's proposal, missing from lists, searches (`cited: yes` too), counts and narrower parts. Now a member's use of a place takes up every piece of that place. New case in fenced.cases.ts.
2. **(4, decided, not built) Filings:** below.
3. **(3, for Arch or Port) case-drafts' flags read as clean, the same pattern as filings.** An AI's open flag on a sentence of a case (`is: "flags"`) is asked for by `case-checks` notices.ts:42 `flagsOf` before publishing. Before S a blind owner was told the sentence without why; now `openDraftings` leaves it out and no notice comes. Rare until T (a project's owners see what its runs read), but a purge does it in S. Arch's answer 7 left this to T; decision (b) for filings would treat it alike: case-drafts free-words.ts:60, last argument `held.theirs ? AS_THEIRS : held.proposal.is === "flags" ? UNTOLD : null` (`UNTOLD` as below). Flags are never taken up (`takeUpRun` refuses them), so it opens nothing else. I did not build it.
4. **(2, for the owners) Named, not cited.** A member who names a passage in what a step found (steps finds.ts:404 `isHeld`) or in a hypothesis (understanding named.ts:80) leaves it a proposal. Blind readers open it from there and don't find it in lists or counts. Nothing published or concluded rests on it. Mend in steps: after `readContent` answers, for a member's session, `await cite(contents, ctx, document, place)`. In understanding `name` waits for nothing, so the act must cite before it; not one line.
5. **(2, accepted) Someone blind can find out that some AI marked a place**: by marking it (the answer says `madeBy: "assistant"`), or by working out its address. Neither tells whose run, when or why, nor that more was read. pr-7.md ruling 5 says the first.
6. **(1, mended) `MadeBy`'s text** said that when a piece was made is told nowhere; an export holds it for a proposal.
7. **(1, as designed)** "No passage of it is marked yet." (`screen.document.passages-none`, `mark-first`, `screen.matter.no-passage-marked`) is shown to a blind member where only an AI marked one. To say otherwise would tell it.

## Can a passage that the record uses go missing where it matters?
No, by the callers. All that publishes, discloses, judges or exports reads by address (`contentNamed`, `earnedBy`, `readContent`, `survivesIn`), which the fence doesn't touch. Only these list: `contentOfDocument` (pages of document, matter, question; the assistant), `contentWhere` (find's two lanes, citing parts.ts, norm-answers found.ts). norm-answers asks as the system and takes attested ones alone. A suggested account that is taken up goes through `judgeLeg` as `cited`, which cites: pr-7.md left that open, corrected.

**Races:** none. Whether a use is kept is asked and written with nothing awaited between (`made`, `cited`, `attestText`). A refused act may leave a passage the team's that nothing cites: as with a mark.

## Counts of passages (Arch's (a))
| Where | Follows? |
|---|---|
| content itself | gives no count; `next` is there only if another told one follows (`pageOf`, `contentWhere`) |
| find `countMatches`, `countValues`, lanes, held sets, narrowing by `content:` | yes: all through `contentWhere` |
| citing `narrowerParts` (at most 50, `truncated`) | yes: one left out takes no place |
| pages of document, matter, question | count only what they were given |
| app/plane tools | no count of passages |
| a run's page (proposals) | assistant's own rule, part 5 |
| `staleAfter` (feed) | counts all, for consumers alone; told to nobody |
| export manifest | rows of `piece` and `proposed`, whole: exports admit administrators alone. An administrator can so learn of one they are blind to, with the run's id. As for other tables of proposals that are exported; leaving the rows out would tell the passage to everybody in the copy |

**Inference:** two members comparing numbers can tell that some AI marked a place after reading something one of them may not see. No screen sets two members' numbers side by side, and none says that something is left out. One member's own count rises when a teammate first uses a passage, as with any mark.

## Places that cite `2x4bv8` and `jgrw4q`
86 in code and contracts beside tests. I read whole those that speak of passages; of the rest I searched the text above each cite for passage, piece, marked and count, and read what came.
- **True with the clause, changed here or by the writer:** content contract.ts `MadeBy`, `contentOfDocument`, `cite`; reads.ts `contentOfDocument`; making.ts `made`; tables.ts `PIECE`; passages.cases.ts (a member marks before the other lists).
- **True as they stand:** project-journal contract.ts (selection by reference); ties contract.ts `EndMentions` and question-reading contract.ts ("nobody is told who marked a passage"); find contract.ts and find-in.ts, kernel/dimension `RecordedAt` (records that cite a passage); time dated-facts.ts, searched.ts; renditions (marks on photos); citing (accounts); interpretation (why a part was interpreted).
- **Of something else** (captures, files, looks, questions, pursuits, registers, a case's credits): acquisition, capture, fetch, gathering, aspirations, case-evidence, follow-readings, inquiry, operations, projects, question-keeping, register-imports, register-list, registers, understanding, ui/question accounts.ts, edge/words refusals.ts. Untouched by the clause.
- None is left untrue.

## Filings (left-7.md 1): diagnosis right, and worse than it says
Besides the silent approval: a blind member who writes the next version loses the resolution for everybody. `marksJudged` (sentences.ts:209-214) keeps the reasons that `pointedIn` gives now, and adds only those hidden by the run's *project*. One hidden by `proposalsTold` is in neither, so the sentence is open again for all who see it.

**One change mends all of it**, eyes.ts `sayingTo`:
```ts
/** One that a member resolves, and nobody takes up: told to whoever may see the text, without why where that is kept. */
const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };
    const says = told(one, { proposal: asJson(one.says) }, UNTOLD);   // was: told(one, { proposal: asJson(one.says) })
```
(imports: `type Uptake` of kernel-work, `type JsonValue` of kernel-grammar.) With `taken` not `null`, `proposalsTold` never answers `null` for a proposal here; the `why` is emptied as before S.
- **`aside`:** filings has none (a proposal there is never set aside), and `taken` is of a sentence, not of a proposal. So this constant stands for both.
- **`pointedIn`:** no line changes; it gives `for`, `by` and a `phrase` of nothing. That is also how a machine that gave no reason reads, so nothing says that one is kept.
- **`whyTold`:** no line changes. Emptied `why` gives `false`; for words that went, `told(one, ANY_WHY)` gives `null` in place of an emptied one, `false` both ways.
- **`reasonKey`:** no change. Of a proposal it is `[for, proposal]`, without the phrase, so a resolution made before the change, or by somebody told the reason, covers for everybody; `seenNow` is the same for both.
- **`covers`** (`sentencesRead`): no change; right once `pointedIn` is.
- **`openFilingsProposals`** lists it again too, without why: the page shows it at its sentence anyway.
- **What a blind member's resolution records:** what it does for anybody: `{ for, by: { proposal }, phrase: null }` and their own words why it stands. Not that they weren't told the reason: `covered` is read by all who see the text, and would tell it.
- **Stays hidden, and blocks nobody:** one of a run over a project the reader may not see (`isToldOf`, `5cnh6y`), or one that would tell of a source (`eyes.tells`). As before S. Arch's "whoever may see the text" taken literally would open the first: I read it as not meant. *The coordinator confirms that with Arch.*
- Contract.ts:1129-1134 is untrue now and true again with it. Test reader: `test/workers/runs.ts` back to `runs.seesAll(caller)`, which then proves it.

## The four mends (left-7.md 2 and 3): diagnosis right in each
`const UNTOLD: Uptake<JsonValue> = { uptake: "own_words", content: null };` in each, as in sweeps.
- **steps** free-words.ts:73: `const how = howTaken(one);` and `const taken = one.made === null || seesNamed(eyes, one.made) || how === null ? how : UNTOLD;`
- **action-dates** proposals.ts:311 (`madeTo`, last line): `? made : UNTOLD`. `made` is `null` only while nobody took it up.
- **register-imports** assisted.ts:344: `tellsNow(held, isOwn ? held.how : UNTOLD)`; free-words.ts:40: `how?: Uptake<JsonValue> | null`. While open, `how` is `null` both times and `isOwn` true, so an open one isn't touched.
- **determinations** free-words.ts:97: third argument `kept.taken === null ? null : UNTOLD`.
Each only brings back a line of what was set aside, bare. Kinds whose words *are* the proposal (a step's `work`) still answer nothing, as before S. The readers of steps (world.ts), action-dates, determinations and register-imports (runs.ts) go back to `false` with them.

## The other callers that the table calls sound
Read each `tellingTo`: interpretation, money, norm-binding, organisations, obligations, following and docket-inbox hand a `taken` that is never `null` once taken up, its content gone or not. citing, guides, understanding, wizard-scripts, counsel-packets, plan-replies and analysis-proposals may hand `null` or an edit without content, but what they judge is always of the kind that takes the whole, so `null` came before S too. question-keeping excepts the system. case-drafts: an account taken up edited was `null` before; its flags are finding 3. Parts 5 and 6 weren't read again.

## Ran
content `test/fenced.test.ts`, once, green (4 cases, one new). Types of content green. No needless run. "To run" in left-7.md holds; filings', steps', action-dates', determinations' and register-imports' suites run after the mends.

## Another reader?
Not for content: my change is some 20 lines, for the coordinator's eye. Whoever builds filings and the four needs one to look at those lines.
