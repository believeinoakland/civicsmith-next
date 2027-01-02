# P1, the case from the picture up: units (1 January 2027)
By reading alone, at claude/br-joint-1399 890d319658, its merge 6749078c30 known by its account. Nothing was run. "Lines" are guesses, tests included. Paths are under `packages/`.

## Head: for every builder
**Seven units, never more than four at once.**

| Unit | What | Packages (one unit at a time has each) | Starts from | Waits for | Lines |
|---|---|---|---|---|---|
| **U1**, first | The leaks | `slice/determinations`, `success-records`, `filing-facts`, and of `slice/case-checks` the contract and one line of `src/late.ts` | br-joint-1399 | nobody | 950 |
| **U2** | The docket | `slice/docket`, `docket-signing` | **br-1409** | nobody | 430 |
| **U3** | Descriptions in a PDF | `found/images`, `found/redaction`, `slice/renditions` | **br-1409** (renditions) | nobody | 650 |
| **U4** | The signed words | `slice/case-words`, `case-document`, `case-judging`, `tool/case-checker` | **br-1409** (case-judging, case-checker) | nobody | 380 |
| **U5** | Figures, rules, phrases | `slice/contradiction`, `contradiction-acts`, `export`, `norm-answers`, `found/jurisdictions` | **br-1409** (jurisdictions) | nobody, but a free place | 520 |
| **U6** | The case's checks | `slice/case-check-forms`, `case-checks` (`src`), and comments in `case-evidence`, `review-copies` | **br-1409** (case-checks, review-copies), with U1, U2, U4, U5 merged in | U1, U2, U4, U5 | 420 |
| **U7**, last | The screens | `ui/case`, `ui/published` | all before it | U3, U6 | 560 |

- **Order:** U1 to U4 begin at once; U5 takes the first place that is free; then U6; then U7. Simplest: merge claude/br-1409 into claude/br-joint-1399 before the first begins, and all start from one head.
- **`edge/words` is apart, a file to each:** U2 `words/items.ts` and `words/refusals.ts`; U4 `words/outside/screens.ts`; U6 `words/codes/slice-case-checks.ts`; U7 `words/screens.ts`, and there also the words that U3 hands over in `units/p1/words-u3.md`. Who adds a code enters it by the second list of BUILDERS.md; a sentence with a placeholder also goes into `test/say.test.ts` (several units: each adds lines at its own place).
- **Not opened:** `slice/import`, `registers`, `case-preparation`, `docket-documents`, `case-drafts` (page-wrong.md says why).
- Each new case stands in a file of its own. Hold each act against its op's refusals before the first run. No runs but by the coordinator's word.
- A mend that turns an older test's expected answer is written into the account with its reason.

## U1. The leaks (first, one unit)
**Notices:** `nak7qjn3r` (what is left of it: the last report; the one before it is settled by Arch and needs words only), `n39etd8ha`, `n2r9zd00w` (second report; the first is met), `nm1svmrq5` (its lower half), `n2a95kbv7`, `n7pnp0178`, `n5p8w0b1d`, `n90stz729`, `nre2ge7at`.

### The one place
There is one already for a call: `determinationSight(…).act` (`ActToCall`: `seen`, `unknown`, `gone`, `withdrawn`). It is missing that the **whole record's read**, by which cases and letters are judged, can be had without what only a paper out of somebody's sight still holds. So add to `slice/determinations`, and let all four ask it:

```ts
/** A determination by the whole record, to judge by and shown to nobody; but of an act of which `ctx` sees the event no more, or never saw it, as though nothing attested it. */
export const determinationJudged: (determinations, ctx, id, within?) => DeterminationHeld | null
```

- It is made as `determinationOf` is for the whole context, with one change: `isActSeen`, `isActTold` and `isWithdrawnFor` go by `ctx` and not by the whole. Give `Eyes` an optional `act: Eyes` that these three use (`eyes.act ?? eyes`). Everything else follows by what stands: `act.event` null, each norm `untold`, no cause, and the standing as `standingTold` has it, so a determination made since by who sees the hidden paper takes no place.
- It is cut where `act` for `ctx` is `gone` or `withdrawn`, or where `eventOf(time, ctx, eventNow(event))` isn't ok. An `unknown` event since joined to one that `ctx` sees is **not** cut (`joined-case.cases.ts`, and the contract of success-records, "An event that the call didn't know").
- **Mind:** `withdrawnAt` (spelling.ts:89) and `isActTold` (standing.ts:173) let every context of class `scheduler` pass. A project's own sight is of that class (`ownSight`), so they must ask `ctx === state.given.whole()` instead. Look who else passes such a context (breach-effects `curesLinked`) before changing it.

**Who passes which `ctx`:**

| Asker | `ctx` | Why |
|---|---|---|
| A case (`success-records`: all that it states, whoever prepares it) | `ownSight(state, the case's project)`, also for a determination of another project | The case stays the same for every owner, and what another project alone holds moves nothing in it |
| A letter (`filing-facts`) | the member's own | It is that member's letter |
| An edition (`rulesOver`, `over.ts`) | stays as 1399 built it, by `actFor` | settled |
| The docket | asks `over`, nothing else | |

### Who learns what
H: a paper out of the owner's sight that attests the act. P: the papers by which the act was known. "No H" is the world in which H doesn't exist. Places by type.

| Reader and what they knew | Place (type) | Before, with H | Before, no H | After, both |
|---|---|---|---|---|
| Owner who knew the act, P removed for good | `Read.unseen` of `DeterminationsForCases.read`, and the want `in_your_sight` | waits for somebody else | doesn't | doesn't wait |
| | `determinations`, `acts`, `outcomes`, `leftOut`, `against`, `otherwise` of the same | the rule worked out with H's event | as if nothing attested it | as if nothing attested it |
| | `shownNoMore`, `notGiven`, `undetermined` | silent, or "not of the case" once a later determination took the place | "nothing shows it any more" | "nothing shows it any more", or stated without event where a paper named for the act is held |
| | `offices` (whose act, a tie) | left out | there | as its own row says, the same in both |
| | `sees` (a sentence's cite, a prepared case) | no | yes | yes |
| | `movedAfter`: `moved`, `again`, `rules` | H removed or a later determination made: the held case is void | nothing | nothing; the act is kept as "not standing" and no mark of it is taken |
| | `whyOut` of an outcome | "breach no more" or other words | "shown no more" | the second |
| Owner who **never** knew the act | `unseen` | waits | stops waiting once H goes | waits, always, also once nothing attests it: it tells no more than the determination's own page, and never changes |
| | `over` (an edition) | can't be told | the same | unchanged |
| Owner who sees H and P is gone | the case | H's event | | the same case as every owner's. On the determination's own page, and in `over`, what they see (Arch) |
| Owner who withdrew the event | `sees`, `read` | says that something holds it still | not | by the same rule: not kept, and read as if nothing attested it |
| Writer or approver who knew the act, P gone | `text_withheld`, `OutgoingShown.withheld`, `SentenceChecked.whole` | withheld | checked | checked, against what is left without the act |
| | `Point[]` of an account, `smallCount` (`kept`, `few`) | H's cause counts as named now | as named once | as named once, in both |
| | `determinationFor` in `exhibits.ts`, `evidence.ts` `holdsOf`, `filings` `accusing.ts` | by H | | by `determinationJudged` |
| Writer who never knew it | the same | withheld | checked once H goes | withheld, always |
| Member on the determination's page | `causesSaid` | names acts that were withheld before | the same | named only if they might be told "not followed" until P went |
| | To-do to look again (`FELL`, `RESTATED`) | ends when somebody with H makes a later one | stands | stands, until somebody looks whom they are told of |
| | `isActTold` where P was withdrawn first and then removed | a later one is told | | not told |
| Owner, of an edition whose outcome is borne out again | a To-do | none | none | told, only where `over` answers them `stands` |
| Member, after a joining that they aren't told of | `success_records` asked by event; `seesEvent` | tells of the joining | | as before the joining |

**Each way a hidden paper shows by what is missing**, so look at each: a want that waits; a part that is left out; the reason given for that; the instant at which it changes; a held case that becomes void; an item that ends; a list's length; a refusal where another act is accepted; the same rule in a draft and not in the prepared case; a later determination that takes a place.

### Changes
**`slice/determinations`** (contract 99,973, 27 left; after it about 99,700). Shorten first: the comment of `ActToCall` with that of `determinationSight` (they say "gone" twice), and hold the three places that cite `5qbxm3` against what it says now (`n90stz729`; `comments.patch.md` has no words for this package). Then:
1. `determinationJudged`, 450 bytes.
2. `Rung: reversible` at `beginDetermination`, in the contract and at determining.ts:114 (`n5p8w0b1d`). `supersede`, `stateCause` and `reevaluate` stay.
3. `src/eyes.ts` `seesEvent` also asks `sees(event)` of the id kept (`n7pnp0178`). Look for the like in listing.ts, success-records, case-checks (tell U6) and breach-effects (tell P2). `runAsk`, comparing.ts: the event by the id that the asker knew.
4. `causesSaid`: for an act that is gone, only where `wasTold(…, "not_followed", went)` for a norm that the call sees. `went` is `wentAt`; where it is null, none.
5. `endNotes` at a later determination (acts.ts, `makeDetermination`): the notes stay, and the items leave them out by `standingTold` for each reader. A look at the same one ends them as now.
6. `wentAt`: for a paper whose attestation was withdrawn before it went, the withdrawal counts: `eventWithdrawn(time, ctx, event, true)`. If `substrate/time` no longer answers it once the paper is gone, **don't change `time`** (Port B's, B1): write it into `left.md`.

**`slice/success-records`** (55,274; after about 56,900).
1. `src/once.ts`: `heldFor(state, project, id)` by `determinationJudged`. Used in the place of `heldWhole` wherever a case is meant: for-cases.ts 224, 239, 566, 716, 914, 965, 984, 1005; earlier.ts 110; left-out.ts 55; stating.ts 92, 181; outcomes.ts 129, 157, 174; showed.ts 25; why-out.ts 95. It stays in rules-over.ts and over.ts, and in rests.ts 395 (what a reader outside may be shown: too much asked does no harm).
2. `onFindingsHeld`: the standing by the project's own sight, so that a later determination that the project isn't told of takes no place. `determinationsOnFindings` itself leaves out what another superseded: it has to go by the same (in `slice/determinations`, for-above.ts).
3. `isKeptOf` (stating.ts): in place of `isHeld(event) && seesAct !== true`, kept where `act` for the call is `unknown`; of `gone` and `withdrawn`, not. Where the sight is `null`, kept, as now.
4. `moved.ts` `standsNow`: an act that doesn't stand for the project is kept as that alone, without `one.mark` and `actGiven`, and no "same" act is taken of it.
5. `over.ts`, `rules-over.ts`: what is borne out is answered, and not by silence: `{ carried, is, says, determination, stands: true }`. Only where it is known: `isBorneOut`; a cure or harm that stands as the call reads it; a success whose evidence holds; an act whose event is `seen` and counts. Where `leftOpen` is null, or a cure can't be read, nothing, as now. `null` stays "can't be told".
6. `listRun`, `hasAbout` (successes.ts 160, 296, 312): both ids as the call knew them, `eventKnownAs` (`n2a95kbv7`). A withdrawn event keeps the id it had.
7. Contract: rule "whose sight a rule has" (the event's row), "what no paper shows any more", and, for Arch's word: where no present owner knew the act, each reads what they would read without the hidden paper, and who may see it is told on their own pages.

**`slice/filing-facts`** (58,656; after about 58,900).
1. rests.ts: `determinationFor` is `determinationJudged(…, sight.ctx, id)`. `isActWithdrawn` keeps its meaning and its many users in `slice/filings`.
2. points.ts:214: `withheld` where `act` is `unknown` or `withdrawn`, always; else `keeps(own read, determinationJudged)`.
3. evidence.ts `beneathDetermination`, 197 and 274: the cause and the norms from `determinationJudged`; what the whole record names beyond it goes to `before`, told of by nothing.
4. `nre2ge7at`: to the evidence of a determination are added the document's own words of each passage laid that stands (`answers[].laid`, `is: "stands"`, as `Quotable.determination` of filings does, without the norm's limit and without what a question asks), as far as `eyes.sees` its document. A passage that the call doesn't see isn't told beyond what `withheld` says already.

**`slice/case-checks`** (84,107; after about 84,400): only `over` of `DeterminationsForCases`, with the new `OutcomeStands`, and in `src/late.ts` one line that passes it over. U6 fills that in.

**Beneath it in another unit:** nothing. **Codes:** none that a screen meets; `OutcomeStands` is asked by case-checks alone.

**Cases**, two worlds each, compared whole (`deepEqual`, with H and without):
- success-records `gone-unseen.cases.ts`: an owner prepares after P went; with a later determination by who sees H; then H goes, and a held case stays held; an owner who never knew it waits before and after; a cure by a later act known so.
- filing-facts `gone-letter.cases.ts`: the same letter in both worlds; a small count beneath a cause; `laid-borne-out.cases.ts`: the true sum and the false.
- determinations `gone-since.cases.ts`: causes said, the To-do, withdrawn and then removed; `joined-gone.cases.ts` (`n7pnp0178`).
- success-records `borne-out-again.cases.ts`; `listed-joined.cases.ts`.

If it grows past 1,100 lines, `n2a95kbv7`, `n7pnp0178` and `nre2ge7at` are cut off into a unit after it, never the leaks.

## U2. The docket
**Notices:** `nm1svmrq5` (its upper half), `nw0pn2wtw` (the part beneath the screen).
**`slice/docket-signing`** (97,800 on br-1409; 2,200 left; after about 98,900). `LateDisclosure.stated.reads` gains `"borne_out"`; `DocketOwesCode` gains `outcome_borne_out`; what `prepareEntry` shows gains `before: { entry, contests } | null`. Shorten first the comment of `DocketOwesCode`, which tells each `outcome_*` twice, and of `contradiction` in `Owed`.
- A late disclosure that reads `borne_out` is one more way of the same thing (`of`). It is owed **only** while the docket's last standing word on that thing is another way: in `othersOf`, after `answeredOn`. So it ends by itself once that entry is taken back, an entry that says so stands, a newer edition is the newest, or the outcome is open again. Not owed where nobody said anything. For an act (`act_withdrawn`, which has no `of`) `of` is its key's stem.
- An owner answers it as any disclosure, or takes the entry back. The item names the entry.
- `before`: when an owner signs an entry for a filing that an earlier, taken back entry listed, which that was and whether it said "contesting". Shown only if it differs.

**`slice/docket`** (87,118; after about 87,300): a new refusal `edition_names_nobody` beside `not_named_in_case`, where the edition uses no name.
**Words (U2's files):** item: "Edition {edition} says in public: “{says}” An entry on its docket says otherwise, and your team's record bears that out again. Take the entry back with a reason, or add an entry that says so." Refusal: "This edition names nobody." / "File it as from somebody else. An owner can say whom it is from."
**Cases:** docket-signing `borne-out-owed.cases.ts` (each way it ends, and an owner who can't be told reads nothing), `listed-otherwise.cases.ts`; docket `names-nobody.cases.ts`.

## U3. Descriptions in a PDF
**Notice:** `n9kwmdb60`, its second report alone; the first and third are met (`cleanDocument`, `findUnseen`).
A PDF's copy keeps none of `Alt`, `ActualText`, `E`, `TU`. A member may let single ones stand. One that nobody looked at goes, as now.
- **`found/images`** (37,604; about 38,700): `describedIn(bytes, options)` lists each: its key (digest of page, kind and words), `page`, `of` (picture, words, abbreviation, field), `words`. `CleanOptions.keeps?: ReadonlySet<key>`.
- **`found/redaction`** (49,582; about 49,900): the same `keeps` in its options, by the same key. Never one over an area or passage that is covered, whatever was said.
- **`slice/renditions`** (80,422 on br-1409; about 82,200): a table of what a member let stand, by document and key, with by and when; an op `let_descriptions_stand` (rung reversible; refuses one that holds an address, telephone number or email address by `detailFinder`, and any key that isn't listed); the list for the member who looks through the document. The name of a copy's making (`CLEAN`, copies.ts:49) gets a digest of the kept keys where there are any, so an older copy no longer stands. A document whose source is unnamed keeps none: its words may name who gave it.
- **Beside it:** a description quotes the document, so it goes with an expunging of it, and is locked as the document is. The table needs its export class and its place in the readings.
**Cases:** images `described.test.ts`; redaction `described-covered.test.ts`; renditions `descriptions-stand.cases.ts`.
**Mind:** images' and redaction's suites that name CHECK_HOST are left to ci.

## U4. The signed words
**Notices:** `npgaz2y28`, `nt9q6bh59`, and the signed half of `n8ac9xgrx`.

| Key (`slice/case-words`) | Before | After |
|---|---|---|
| `rule.undated` | It gives no day of its own. | No day of its own was pointed at. |
| `rule.copy_taken` | It gives no day of its own; its copy was taken on {day}. | No day of its own was pointed at; its copy was taken on {day}. |
| `against.had_to_follow` | Against {office}. What it had to do, by {cited_as}: {words} | Against: {office}. What it had to do, by {cited_as}: {words} |
| `against.compared_with` | Against {office}, compared with {cited_as}, and not as something it had to do: {words} | Against: {office}. Compared with {cited_as}, and not as something it had to do: {words} |
| `label.place_page_alone`, new | (the sentence of `rule.read_at` had `label.place_page` and the area) | page {number} |
| `rule.exact_place`, new, a line beneath such a sentence, only where there is an area or a run | | To check it, look at {place} |
| `contradiction.not_in_text_beneath`, new | (nothing) | This amount was read from another figure, and that one was not found in the words cited for it. It is what a member of the team entered, and not the source's own words. |

`label.place_page` and `label.place_area` stay as they are and fill `{place}`: nothing that a checker needs is lost. Each passage listed with its content address is unchanged. **Days in the signed text stay as they are held** (2026-09-03): a signed text is the same in every language, and the walk's complaint was of the public page, which U7 mends. `screen.published.*` in `outside/screens.ts` 1250, 1387, 1388, 1400, 1401, 1430, 1436, 1437, 1443 and the line after change with it.
- **`case-words`** (29,571; about 29,800): three keys.
- **`case-document`** (83,155; about 83,500): `CarriedSide.beneathNotInText?: true`, never beside `notInText`, and only left out, never `false`, so that every document read until now stays well formed; document-shape.ts:886. Nothing else: two offices of one name change no signed word, since `s4een1` says now that they read alike in public and nothing there says so.
- **`case-judging`** (96,218 on br-1409; about 96,300): `CheckFault.said` is also there for `claim_not_shown` and `words_not_shown`. `refused` of `unshownOf` (src/untold.ts) keeps the words beside the text, and checks.ts:1386 and 1389 give the first. Covered words stay untold, as for a sentence.
- **`tool/case-checker`**: its copy of the words, and the specification.

**What becomes of a case already drafted:** a draft holds its parts and no text of these, so the next drawing and preparing use the new words, and nothing is lost. A case **prepared and held** holds its text: `readCaseDocument` makes the page again from the data and compares (page.ts:102), so an old text is no longer read, and can't be signed. Its owner prepares it again. Signed cases: none, so the format stays `civicsmith-case/1`. The contract says that a changed word is a new format; that begins with the first signed case, as with 1396 to 1398. **If a team has published by the time this lands, stop: then it is a new format.** Review copies drawn before read the old words until they are drawn anew.
**Cases:** case-document `words-of-places.test.ts` (with and without an area; undated; beneath); case-judging `claim-word.test.ts`. Older: case-document rules.test.ts 325 to 368 compare by key and hold.

## U5. Figures, rules, phrases
**Notices:** `n8ac9xgrx`, `nvxzztmsy`, `nhac29emv`, `napz5fc8f`, `ns17s3gag`, `n83s5dtva`. `export` and the two on contradictions are Port's for P1 (Arch).
- **`slice/contradiction`** (99,994, 6 left). First the patch of `napz5fc8f` (`comments.patch.md`, 75 bytes more), then shorten the comment of `SideShown`; 250 bytes are needed for `beneathNotInText?: true`. After: 99,990 at most. If it doesn't fit, shorten, don't split. src/shown.ts `sideDisclosed`: from `beneath.amount === false` where `inText` isn't false.
  With it, if it is a few lines: `askHoldOf` with its ground in src/expunge.ts (contradiction's part of `nsnxvxy2k`). Not checked whether its screen then puts the question. If it doesn't, leave it to P2 with the other six.
- **`slice/contradiction-acts`** (68,904; about 69,300): `Pair` gains `yearUnfound?: readonly ("a" | "b")[]`: a side whose year or day wasn't found, its own or the one beneath. They stay paired.
- **`slice/export`** (92,642; about 92,900): `beneath` beside `inText`, by the same `inTextOf`, left out where there is none; the export's own description names it.
- **`slice/norm-answers`** (96,313; comment only): an event behind a rule counts by the papers by which it was known as the thing was recorded (`knownBy(time, whole, the kept id, that instant)`), and all of these must count. **Tradeoff decided:** not by these alone. If the day that the whole record gives differs from the day by what counts in the project, the day isn't known, as now: else a hidden paper's day would be used. One function in list.ts in place of `eventDocuments` at 268, 291, 304, 379, 752, 978, 981, 1023, 1084; where no instant is kept, `null`, before any joining alone. Hand the function's rule to U6.
- **`found/jurisdictions`** (93,897 on br-1409; unchanged): "should never", "should not", "must not", "ought to" after a body, as `position`, in the profiles' phrasings (`profiles/oakland-alameda-templates.ts`, and wherever `combine.ts` takes them from). "The team asks ... to vote" told as a fact is in `slice/filings` `src/sentences.ts`: **P2's**; say it in the notice and don't close it.
**Cases:** contradiction `beneath-side.cases.ts`; contradiction-acts `year-unfound.cases.ts`; export `beneath.test.ts`; norm-answers `joined-behind.cases.ts` (joined with a limited paper: binds still; the limited one gives another day: undetermined); jurisdictions `positions.test.ts`.

## U6. The case's checks
**Notices:** `nbn2tmtjf` (first part; the second came with 1399, so it closes here), `ny1y39v5v`, `nm1svmrq5` (joins U1 and U2), `n4w7cdn0m`, `nf9ghac3k`; `ndfph1hqe` and `n1sxj0yc2` only to close.
- **`slice/case-check-forms`** (92,416; about 92,900): one notice, `{ notice: "office_alike"; determination; }`: an office that the case judges, without a published number in the case, has another of its name in the registry. Entities are hidden from nobody, so it tells of no paper. No fault and no want: it holds nothing back.
- **`slice/case-checks`** (`src` alone): bound.ts `ofEvent` by U5's rule; conflicts.ts `enteredOnly` passes `beneathNotInText` on; the new notice; late.ts makes of `stands` a disclosure `outcome_over <carried> borne_out` with `of` and `reads: "borne_out"`.
- A side that an edition or a prepared case keeps stays as it was.
- **Comments** of `case-evidence` (97,595) and `review-copies` (85,399 on br-1409): not in `comments.patch.md`, as far as a search by key shows. Hold the cited places against `5qbxm3` as it reads now and change only what is untrue; if nothing is, close the two with the line that meets them and leave both packages closed.
**Words:** "Your team's record has another office of this name, and the case gives no published number of this one. Readers can't tell the two apart. Record its number, with the document that gives it." `over-why` needs no new one.
**Cases:** case-checks `joined-behind-bound.cases.ts`, `office-alike.cases.ts`, `borne-out-told.cases.ts`.

## U7. The screens
**Notices:** `n8kzxc041` (A-9 and A-10 alone; the rest is met), `nw0pn2wtw`, `nv7hw1rr3`, and the screens of U2 to U6. No contract.
- **A-9**, case-citing.ts: a calculation by its question, its id beside it, as its own page is headed; a search by what was asked, and where no words are kept or they are withheld, that is said, with the question it was made for. A calculation that the reader doesn't see stays as its id. If an op is asked of a package that the screen didn't ask before: third list of BUILDERS.md.
- **A-10**, rules-told.ts: where papers stand in the way (`not_publishable` with `cannotGo`), the way is each paper's page; `toMatter` only for `held`, `unread`, a cure.
- **Docket:** why is asked at the field (docket-stating.ts 470, 496; docket-filing.ts 424); "Ask them, or say who it was ..." only before it is listed; the history has the entry that took the listing back, with the way to it; `before` of U2; a refused reason stays in its field: first find the cause, which nobody has read.
- **`outcome_borne_out`** in docket-owed.ts: not with the words of `overSaid`; its own, and the way to take the entry back.
- **The side's second sentence** in case-tensions.ts, parts.ts, review-file.ts and ui/published about.ts; the doubt about a year beside a pair, where `ui/case` shows pairs. Other screens show pairs too (`ui/document`, `home`, `projects`): if one does, add it here, it has no other unit.
- **Descriptions:** in the look through a document, each with its page and a box to let it stand; `screen.case.cleaned-without` says which went.
- **`ui/published`:** days as the page writes others (rules.ts 223, 226 and where `{day}` is filled from data), the place alone with the exact place beneath, as in the signed text; `materialTitle` (cites.ts:59): an instant by `moment`, a day by `day`, standing inside the title, so no more `slice(0, 10)`.
**Cases:** ui/case `cite-told.test.ts`, `way-to-paper.test.ts`, `docket-small.test.ts`, `borne-out.test.ts`; ui/published `days-told.test.ts`.

## To close without building
`n8ykmx9zm` (0163dd556a, 0f8b8184b2: `act` of `ImportChange` and `RowMoved`, used at went.ts:72 to 84). `nm2620ms1` (37f9db53d0: a save answers the check of its one composition). What is left is one composition at each opening; see the decisions. `ny1y39v5v`'s second report (`numbersFrom`).

## What becomes due (by reading; the cache decides)
A contract's change makes due what declares the package. Counts from `package.json`, tests' worlds not counted.

| Changed contract | Packages that declare it |
|---|---|
| `slice/case-document` | 22, and all that the tests' worlds build on |
| `slice/determinations` | 19 |
| `slice/success-records` | 18 |
| `slice/renditions`, `slice/review-copies` | 20, 17 |
| `slice/case-checks`, `slice/case-judging`, `slice/docket-signing` | 14, 13, 13 |
| `slice/contradiction`, `contradiction-acts` | 12, 7 |
| `found/images`, `found/redaction` | 8, 13 |
| `slice/case-check-forms`, `filing-facts`, `docket`, `export`, `case-words` | 6, 6, 8, 5, 4 |
| `found/jurisdictions`, by 1409's new items | 104 declare it: **the widest by far.** With 1409 in the same landing it is paid once; if the record goes by whole contracts, nearly every suite is due |
| `norm-answers`, `case-evidence`, `case-drafts` | comments |

Together some 55 to 65 packages without `found/jurisdictions`, the long ones among them: `case-checks`, `filings`, `plans`, `ui/case`, `app/plane`. **So one list for P1 and 1409, and none before it.**

## Decided here (technical)
1. **A case goes by its own project's sight of the act, a letter by its member's.** A case by the preparing owner's sight would differ from owner to owner, and could state a breach without what cured it.
2. **Who never knew an act goes on waiting, also once nothing attests it.** Else the end of the waiting would tell them that a paper went. *Tradeoff:* where no present owner knew it, the rule has to be taken out of the case; the determination's own page says already that something of it is withheld.
3. **Who sees the hidden paper gets the same case.** They read more on the act's own page.
4. **"Borne out again" is one more way of a thing that the docket tells already.** Nothing new is kept, and it ends by rules that stand.
5. **No check is kept for an opening of a draft** (`nm2620ms1`): one kept would have to follow every feed and each owner's sight, to spare a time that nobody measured. A measurement is Bob's to ask for; none is proposed.
6. **The two offices: the owners are told, the public text isn't changed** (`s4een1`, the newer, governs).
7. **Signed days stay as held; the exact place moves to a line of its own.**
8. **An event behind a rule counts by its first papers, but never with a hidden paper's day.**

**No question for Bob:** nothing here is his intent alone, so there is no question.md.

**Not verified:** whether `substrate/time` tells a withdrawal of a paper since removed; what each of outcomes.ts' refusals by `outcomeStands` answers in the two worlds (slice/breach-effects reads by its own whole record, and may need `n1xy9wm8w`'s unit if it differs: U1 writes that down, and doesn't open it); the cause of the lost reason on the docket; which screens beside `ui/case` show pairs; whether older cases expect a determination whose act only a limited paper attests to be stated with H's event (I read `act-told`, `joined-case`, `for-cases` and `outcome-removed`, and saw none).
