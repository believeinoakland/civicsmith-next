# slice/docket: each finding traced

By reading the code, the contracts, the canon entries and the questions and answers. Nothing was run but one line of node (finding 1.1's expression throws). 1.n = half1.md, 2.Sn / 2.Mn = half2.md. Paths are under packages/slice/docket/src unless named. "Contract" as a root: the contract as it stood on main has the gap; the builder built to it.

| # | Real? | Severity | Whose | Root | Worker, commit | Mend, size |
|---|---|---|---|---|---|---|
| 1.1 hyphen in a name | real | serious, right | new code | CODE | ground, 7fcf4480 | don't escape "-" in `namedIn`: 1 line |
| 1.2 words of a limited filing open with its copy | real | serious, right | new code; and the contract as the builder changed it, which doesn't say what becomes of the words | CODE (lead's design) | ground 7fcf4480 (reads), A adb8552d (restating) | give reason and note only to a call that may see that act's own document: about 15 lines, one contract sentence |
| 1.3 copy refused once the original is expunged | real | minor, right | new code | CODE | A, adb8552d | go by `arrivalsOf`'s `from` where `redactedFrom` is null: about 5 lines |
| 1.4 machine's mark lost by restating | real | minor, right (it takes a caller that sends `drafted: null`) | new code | CODE | A, adb8552d | keep the last mark in `restateFiling`, as `marked` does: about 10 lines |
| 1.5 `inPlaceOf` names an unseen filing; restating it is refused | real | minor, right (an id alone; the receipt itself was public) | new code | CODE | ground, 7fcf4480 | null where unseen; don't judge an unchanged link: about 6 lines |
| 1.6 expunged filing kept to the record can't be declined | a gap in the contract: `expungeFromDocket` says it can, `FilingSettled` says it can't | minor, right; nothing owed hangs on it | contract on main | Contract | - | one sentence of `expungeFromDocket` |
| 1.7 holder's earlier response can't be suggested | real | minor, right | new code | CODE | ground (`partyRefused`), B 08afce92 | refuse in a suggestion only a grant that never was: 3 lines |
| 1.8 a waiting withdrawal doesn't hold a response | real: the contract contradicts jp8djv | understated: serious if jp8djv stands as written, since the public reads the name and words of somebody who has withdrawn; narrow, as the document needs a stated giver who holds a secret | contract on main (`PlacingBar`: "whose withdrawal waits in the inbox, for anything but a response") | Contract; answer 02 repeated it | - | ask `withdrawalsWaiting` for a response too: 2 lines and the `PlacingBar` sentence. Decide against the canon first |
| 1.9 purge of one of a filing's two documents | real, but nothing reaches it today: only tests purge one bundle | minor, right | new code | CODE (lead's design) | ground, 7fcf4480 | needs a decision how a filing on two bundles is purged; small to middling |
| 2.S1 "still held" item and hidden projects | real, but NOT the harm described (below) | serious, right, for another reason | new code | ANSWER (06, and 02) | E 37091479 (`held`), D d74721eb (`stillOpen`) | filter `ownersOf` by the call's sight, leave the item out where none is left: about 5 lines |
| 2.S2 an order misses the same document under its other fingerprint | real, for what a sender or a member supplied and is on the docket as sent | serious, right | contracts and code on main: `slice/publication` finds a document by the fingerprint stated alone, and the docket's contract promised "wherever the published record has it" | Contract; answer 04 held the facts and didn't join them | - | as the order is prepared, find by `PLACED.document` and `editionsNaming` the document's other fingerprints and refuse or tell: 40 to 80 lines, a contract field or refusal. Middling |
| 2.S3 an order naming the carried copy leaves the editions' words | real | serious, right | new code, in `slice/publication` (4a843341), and its promise in `OrderedPart`, new too | CODE | cleaned copy | in `reachOf`, turn the copy's digest into each `captured_named`, then search for each: about 10 lines |
| 2.M1 why an address is left visible is lost | real, for a disclosure or an order with no filing | understated: serious by Bob's words ("something is lost") | new code | CODE (lead's design) | C 3ce8d6f0 | keep the answer with the placing, its words expungeable: one table, about 25 lines |
| 2.M2 copy awaiting its safety check told of at once | real | minor, right | new code | ANSWER (05) | E 37091479, d4205c11 | add `there_held` to `isUnread`: 1 word |
| 2.M3 order without its copy links to the archive's copy | real | minor; the nearest to serious of those left minor. The owner reads the address in the text before signing, but isn't told and can't leave it out | new code | CODE | C 3ce8d6f0, cleaned copy 7d289c01 | `archived: null` where not carried: 1 line, and `EntryCapture`'s "`null` where none is held" to be widened |
| 2.M4 any earlier day is taken | a gap in the contract: "on its own day", with no bound | minor, right; it takes the owner's own act or an old text kept | contract on main | Contract (seen: the lead's report states it as a decision) | C 3ce8d6f0 | no earlier than the last entry's day: 3 lines and a sentence |
| 2.M5 a photo whose address is covered by marks | real | minor, right (a way on: a redacted copy) | the contract as the builder changed it, and the code to it | CODE (lead's design) | ground, C, cleaned copy | admit `covered` where the photo copy has areas covered: about 5 lines and a sentence |
| 2.M6 same bytes under another document | a gap in the contract: `intake/capture`'s feed gives no digest | minor, right; the other document's holder is told by capture's own item | contract on main, `intake/capture`; reported by the builder as unmet | Contract; answer 02 said so rightly | - | the feed names the remaining holders: a change of `intake/capture`, middling |
| 2.M7 the queue drops what couldn't be looked for | real, against 8ghvb1: `DOCKET_ITEMS` has no code for it | minor, right | contract on main | Contract | E 37091479 | one item code and its words: about 20 lines, `edge/words` too |

## Counts
19 findings, all with something real behind them; none is false, one (2.S1) is wrong about what happens. Severity as I judge it: 7 serious (the 5, and 1.8 and 2.M1), 12 minor.
- The new code's: 13 (serious: 1.1, 1.2, 2.S1, 2.S3, 2.M1). Not the new code's: 6 (serious: 1.8, 2.S2; minor: 1.6, 2.M4, 2.M6, 2.M7).
- Roots of the 13: THE QUESTION 0, THE ANSWER 2 (2.S1, 2.M2), THE CODE 11. The 6 others: the contracts as they stood.

## The serious ones

**1.1.** `plain(name)` is escaped with "-" among the characters, and the expression has the flag `u`, under which `\-` outside a class throws. Every name with a hyphen, for filing, restating, taking up and suggesting. A slip: the ground worker needed no answer. Answer 05 says what to search, rightly ("search every string in `document` (whole) or `facts` (in part)"); the lead's design adds "on whole words". The refusal breaks a promised act, and the ways out record something false.

**1.2.** `seenOf` asks sight of the document in force alone, and `historyOf` and `pressureOf` give every act's words, though each row keeps its own document. fileToDocket's contract says of a filing on a limited document that it "is then seen by who may see the document"; the first document is still limited. The lead chose it: "Sight goes by the one in force; the resting reader names both" (design.md, 27). No provider could have told them; it is the docket's own matter. The way by a copy came from answer 06 ("let `restateFiling` accept a document whose `redactedFrom` is the filing's own ... my recommendation"), which didn't ask what becomes of the earlier words. The contract as changed is silent too.

**2.S1.** The addressees aren't filtered, as the checker says. But the member learns nothing: `kernel/notice` judges each page, and one item that names as its addressee "a project out of the caller's sight" makes the page `items_nonconforming`, "withheld whole" (packages/kernel/notice/src/judge.ts `projectInSight`, called by `addressee`; read.ts). All six kinds share one producer, so that member loses the whole page: what is owed, what waits, what stopped, for as long as the row stands. The checker didn't read the notice's code. Still serious: promised items aren't shown. It is the same fault that the finisher mended for a stopped placing (REPORT.md: "made all that member's docket items unreadable"), left here. Root: answer 06 gave the mapping as built: "`{ ownersOf }` -> one `{ to: "owners", project }` each". Answer 02 says of `holdersOf` "NO sight" and then only that "the item is seen only by who sees the document". Neither gives what `CAPTURE_ITEMS` says of the same type: "naming to each caller only the projects they see". Question 02 had asked it: "who is to be told of each (`holdersOf`)", and never to tell of what a member may not see.

**2.S2.** A response's entry states the plain digest; an edition that relies on the same response states a sealed one wherever its cleaned copy differs; `reachOf` matches the name given alone. It was so on main (the same query, the same two contracts), and the new form of the entry mends it for what the team itself adds (both then state the same seal). Question 04 said what must never happen: "an owner not told that something stays". Answer 04 has both halves ("Three different digests"; "A document published as a copy isn't found by its original's digest") but says them of deletions, and of an order only that a part goes by "the fingerprint; reaches other editions and cases". A better answer would have raised it as a gap; the fault is in the contracts.

**2.S3.** The branch widened the lookup of entries (`captured_named = m OR captured_sha256 = m`) and the promise, but the lookup of editions still runs on what was named. Named by the copy's digest, the edition is stamped as reached and its quoted passages stay. The worker for the cleaned copy had `reachOf` before them, and wrote only the entries' half; their test names each digest over entries alone, never beside an edition that relies on the document. Question 08 doesn't mention orders, but no answer was needed: this worker held `slice/publication` as well, against BUILDERS rule 1 ("holds its own package alone").

**1.8 (raised).** jp8djv: a waiting withdrawal "holds any publication that names the source". The contract on main excepts a response by name. `docs/engineering/slices/contracts/docket.md` (20) argues only that a response "needs no consent", not that a withdrawal may be passed over. Answer 02 was given jp8djv, and repeated the exception ("A response is exempt from both"); the reading of the contract against the canon missed it too.

**2.M1 (raised).** `printed` goes from what is asked into `told` and ends there; `Keeps`, `PLACED` and the entry have none of it. The report and `p9-docket.md` say "Until then only the members read the reason": true of a filing, false here. Answer 06 had foreseen it: "what an owner said in a disclosure or an order, kept with its placing, can't be expunged ... The reason for a visible address will be kept there too." The lead then decided "PLACED keeps no words" (design.md, 30), and the reason fell out.

## The lines behind the minor ones
- 1.3: answer 02 had said "`redactedFrom` is its original only where the call sees that".
- 1.4: answer 06, of taking up: "Never let `drafted: null` in `states` drop the mark." Section B did so; section A, restating, didn't.
- 1.5: design.md: "A filing on a document the call may not see isn't there." Applied to filings, not to the id inside another's statement.
- 1.7: design.md, Ground: "`partyRefused(state, ref, from, day?)` for a suggestion"; no day given means today.
- 1.9: design.md: "A filing on two documents (a redacted copy) has rows of two bundles", thought through for a hold alone.
- 2.M2: answer 05: "Telling on `there_unread` or `there_being_read` spends the one notice before anything was compared, so hold those back." It lists `there_held` and says nothing of it, though `slice/content` says "it is held out of use", which a copy awaiting its check is. Design 11 copied the two.
- 2.M3: answer 06: "`origin` and `archived` may show the whole original to anyone". Not taken up.
- 2.M4: answer 03 gave publication's bounds rightly; the report states the choice.
- 2.M5: answer 06: "a photo with an outcome isn't covered by the four values". Not taken up.
- 2.M7: question 05 forbade "nothing owed" said where nothing was looked for; the op says it, the item has no code.

## What the pattern says
- Asking instead of reading other packages held: no fault comes from a question, two from an answer.
- Six of the 13 (1.2, 1.3, 1.9, 2.S3, 2.M1, 2.M5) are in what was added to the contracts during the build: a copy in a document's place, what a document prints of a home, the cleaned copy. Three of the five serious ones are among them.
- Three (2.M1, 2.M3, 2.M5) were warned of in answer 06, and one more (1.4) half so; the warnings have no decision in design.md.
- By BUILDERS' own measure ("two blind checkers ... find no serious fault") the trial doesn't pass. Nothing here compares it with another way of building: no count for one was looked at.

## What a cheap change would have prevented
1. The lead writes a decision beside each line of an answer's "What should have been asked" and "gaps": likely 2.M1, 2.M3, 2.M5.
2. A change of a contract during a build is decided and read against the rest of the contract before its code, as rule 9 already says: perhaps 1.2, 2.M1, 2.M5. Not sure.
3. A fault mended at the join is looked for in its like: 2.S1 was the second of its kind in one file.
4. None for 1.1 and 2.S3: plain slips, which only a reader or a fitting test finds.
