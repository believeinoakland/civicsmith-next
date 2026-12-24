# What compacted builders changed in contracts, read against the canon

24 December 2026, by a worker of Port #10 (BUILDERS.md, rule 9). Met in the pull requests of their units: 1 (389), 5 (390), 7 (the analysis), 8 (the older files); 6 was rejected in 390, since `5d3t3q` settles that a sweep's past addresses stay. **Open: 2, 3 and 4,** for whoever writes `slice/following` anew.

Merges 2201bedb, 34eda6b9, bad4bed4, 94fc4377 (analysis only), each item as it stands on origin/main at a840f759. Line numbers are of that commit. Read from the contracts, canon and rulings alone; no code was opened and nothing was run.

Eight findings: following 3, operations 2, norms 1, analysis 1, formats 1. "Serious" is as the task defines it.

## 1. `substrate/norms`, `releaseNorm` (contract.ts:1124-1127). Serious: somebody told something false
- **Says:** "It stays released unless what it was drawn from is limited afterward (`normsResting`)." Until bad4bed4 it said "never undone".
- **Canon, `jppjc8`:** "An owner of that project may release it to the team, with a reason; a release is never undone."
- **It also contradicts its own contract.** `normsResting` (1473-1483) says a norm "never goes with a document" and is told as resting on it whenever it is seen outside the projects. By `72kdx3` the limit is then refused. So the exception can never happen, and a reader is led to think that limiting the material takes the policy back.
- **Should say:** "... as the act of an owner of one of its projects; never undone. What it was drawn from can't be limited afterward while the norm is seen outside those projects (`normsResting`)."
- **The like:** `substrate/policies` contract.ts:334-335 repeats the sentence. It came later, by ruling 467 (c), a session's under delegation, which itself says "no act takes a release back". Both should be mended together, and 467 (c) corrected.

## 2. `slice/following`, `expungeFollowWords` (816-848), `FollowWordsItem` (801-806). Serious: a promised act that can't work; what may not be held is kept
- **Says:** "What it says now stays: what may be corrected of that is first corrected by `changeFollow` ... The address and the identifier it reads ... are not reached here."
- **No other act reaches them.** `changeFollow` (662-691) says "another address is another follow" and refuses `other_subject`; `stopFollow` keeps the follow. The identifier is up to 100 characters that a member typed, shown to whoever sees the follow and found by search (`FOLLOW_TEAM_TEXT`).
- **Canon, `9vk4q9`:** expunging is the exception "for material that may not be held", on four grounds, a court order among them. **`2tmbhk`:** it "removes the expunged rows from live state and from history". **`etn4a5`:** "Silent retention is never the answer." `5d3t3q` keeps the rows of the log of looks; it says nothing of a follow. Ruling 410 (b) says only that what an act says now "is changed first", which can't be done here.
- **Should say:** an expunging of a follow may name its address and identifier too. The follow then ends, and its present version, its earlier ones and what following's own readings keep of them go, leaving the tombstone. What `slice/looks` keeps is that package's to answer.

## 3. `slice/following`, `followWordsExpungedUnderHold` (852-873). Serious: a promised act that can't work
- **Says:** the feed is for the package "which alone can tell the hold's placer and the administrators", and gives "in which project (`null` for none, or for an item flagged)".
- **But** `expungeFollowWords` asks for a hold "on the item flagged", which may be one project's question, action or follow. With `null`, and "never of what", nothing says whose hold it was. `slice/action`'s `RemovedUnderHold` carries only that project, so it can tell every placer in the team or none.
- **Canon, `5qbxm3`:** "whoever placed the hold and the administrators are told"; only what "belongs to no document, project, action or case" counts as under any hold.
- **Should say:** `project` is the flagged item's own project where it has one, and `null` only for an item of none. If an item can be held in another way (a document, an action), the feed gives what identifies that hold, still not the words.

## 4. `slice/following`, `SecondLook` (1577-1587)
- **Says:** "their note, empty once that is expunged", with no other mark.
- **Canon, `2fvj3r`:** a tombstone "states the fact and authority of removal". **`d5kpaf`** (why): "The fact and authority of a removal must stay visible even though the material is gone."
- **The gap:** a note can't be blank when written (`note_malformed`), so an empty one can be worked out, but neither that it was removed for good nor on what ground is said. The histories of a follow and of an act do say it (`words_expunged`).
- **Should say:** the note is `null` once expunged, with the ground beside it.

## 5. `slice/operations`, `FetchingPaused` (1591-1594), read by `fetchingPauses`. Serious, mildly: somebody told something false
- **Says:** "why, `null` for no reason, or once it is expunged."
- **Canon:** `2fvj3r` and `d5kpaf`, as in 4. A pause has no history with a `words_expunged` entry, so an expunged reason reads exactly as an administrator who gave none.
- **Should say:** `null` for no reason; an expunged one is said to be expunged, with its ground.

## 6. `slice/operations`, `expungeStandingWords` (1528-1562). Weaker than 2
- **Says:** "What the system did stays, its looks and runs with the addresses they asked, which `slice/looks` keeps as well."
- **Canon:** `9vk4q9`, `2tmbhk`, `etn4a5`, as in 2. `5d3t3q` protects a row of the log of looks. It doesn't cover the runs operations keeps itself, whose addresses can hold the very term that was expunged from the sweep.
- **Should say:** the runs stay, with when, how many and what came of them; an address of a run that holds what is expunged goes with it. The looks stay by `5d3t3q`.

## 7. `substrate/analysis`, `CalculationStale` and `calculationForCase` (1135-1147). Serious: a promised act that can't work
- **Says:** a calculation is refused to a case, `calculation_stale`, when "an input ... no longer reads as it was computed over". This holds for every calculation, relied on or not, disclosed or not.
- **Canon, `v9cwcd`:** "Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such. This check belongs to publication." **`r2pxqg`:** when an input changes the calculation is marked stale and "stored results do not change". **`fp4kz9`:** the case file holds "its inputs, its results".
- **What it breaks:** `slice/case-document` (`AnyCalculation.recomputed: "differs"`, `disclosed`) promises the publisher's disclosure of one that did not agree. One that differs because an input changed never reaches it. "As built" is the only ground found (`docs/engineering/slices/below/substrate-port.md`, decision 9); no ruling was found.
- **Should say:** it answers a stale calculation too, with its stored results, that it is stale and which inputs moved, and the inputs as computed over where they are still held, said to be missing where they aren't. Whether that stops the case is publication's to judge. If the old rows really can't be had, that is a question to settle in the canon first.

## 8. `found/formats`, `openDocument` (893-897), the first Word for the Macintosh. Serious, for a rare file: hidden words read as shown
- **Says:** "whether the first Macintosh Word hid a word is not told."
- **Canon, `vkfdk1`:** "What was hidden is ... text formatted as hidden: each is read, and is said to be hidden." **`8ghvb1`:** "Undetermined is a first-class answer, and is stated with its reason."
- **It also contradicts its own contract:** `Unread` is "one thing not read, stated and never left out silently", and `hidden-words-kept` is the code for hidden words in the text. Here only the contract says it; whoever reads the document is told nothing.
- **Should say:** such a file states, in `unread`, that hidden words could not be told from shown ones.

# Looked at and not counted
- **`slice/assistant`, `attendRun`:** "no rung, on the ground of machinery". `fxwaxk` has "machinery" for "the way a decided act lands" and "an observation" for an act that "records what was observed"; this one "records that they are there". "An observation" fits better, but the canon doesn't plainly rule machinery out.
- **`slice/ai-accounts`, `Unattended`, `not_judged`:** `k9bwdy` lists three reasons for "not clear", and this is a fourth. Ruling 378 made it, so the canon lags and the contract stands.
- **`ATTENDED_MINUTES`, 3:** ruling 387 (d).
- **`found/formats`, a lone sheet named `Sheet1`:** ruling 368 (3) (c).
- **An http copy from a member's browser is C at most; the 32 MiB case page; `edition_claimed`; a case given as files; earlier versions expunged whole:** ruling 410, and nothing in the canon against them.
- **The readers of what rests on a document** (record, time, money, organisations, obligations, publication): agree with `72kdx3`, `m6svhy`, `p80hn5` and rulings 410 and 434. `normsResting` itself is right; only `releaseNorm` is wrong.
- **Nothing found** in the changes to found/redaction, fleet/agent, fleet/provider-programs, slice/ai-accounts, slice/assistant, kernel/record, kernel/provenance, intake/fetch, intake/capture, slice/bias, slice/public-read, slice/publication, substrate/money, obligations, organisations, time.
- **Skipped as changed again since:** ai-accounts `ListMalformed`, `AccountUses` and the refusals of `credential`; the assistant's `no_ai_offered`; time's `eventsOutside`; analysis's `DocumentNotInUse`.
