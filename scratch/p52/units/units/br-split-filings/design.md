# The split of `slice/filings`, on paper

Asked by Arch #43 through Port #47. Read at `dc2e2ce7cc` (branch claude/br-split-filings): contract.ts 99,992 bytes, 604 KB of source, 370 KB of tests. Nothing was run, built or written in packages. Sizes of what exists are counted by script; sizes of what would be are estimates, marked ~. Landing 1396 may move some lines; what goes where doesn't change by that.

**Recommended: way A.** What the record gives for a letter goes into a package of its own beneath, `slice/filing-facts` (a working name). It keeps nothing: no table, no op, no transaction. `slice/filings` keeps the letters themselves, every op and every table. The contract comes down to ~82,500 bytes, beside one of ~42,000.

## 1. The facts, each with its one holder

"Facts" is `slice/filing-facts`, "filings" what stays. Every holder exists today under the name given; way A moves the first group and changes no answer.

| Fact | Holder (today's file) | After |
|---|---|---|
| What a call sees of an action and of what it names; that something is withheld | `Eyes` (sight.ts), over `actionOf`, `sightOf`, `gate` | facts |
| Whether a member may act on an action's texts | `actOnAction`, `placeRefused` (sight.ts) | facts |
| Whether everybody who reads the action's texts may see a thing | `openToReaders` (sight.ts) | facts |
| What an action, a determination or a finding cited is now; whether a call sees what is cited | rests.ts, `citeSeen` among it | facts |
| What Civicsmith states now of a norm, with what put a breach right; which statements the action carries; which norms a text names | `statedTo`, `carriedBy`, `isCleared`, `normsNamed` (statement.ts, first half) | facts |
| Whether something a member sees tells otherwise of a rule, or that its breach was put right | `toldOf`, `otherwiseOf` (told-otherwise.ts) | facts |
| Of which day a text says an act was | `actDay` (act-day.ts) | facts |
| What fills a blank, or why nothing does | `blanksGiven` (blanks.ts) | facts |
| How a sentence stands to what it cites | `checked` (evidence.ts, worked-out.ts) | facts |
| The points of an account; what is shown once | points.ts | facts |
| An exhibit's worth, and the venue's standard | `exhibitsSeen` (exhibits.ts), venue.ts, profile.ts | facts |
| What must be disclosed; the stake; the stamp | disclosures.ts | facts |
| Whether a text may be prepared for an action at all | `mayPrepare` (basis.ts) | facts |
| Whether a call sees a text, and may act on it | `textSeen`, `actOnText` (sight.ts) | filings |
| Whose words a text is, whether they are gone, its words filled | held.ts | filings |
| Whose words a passage is; which document is a letter of ours, or a copy | `whoseWords` (as-sent.ts), own-letters.ts | filings |
| Whether the team's own words accuse | accusing.ts | filings |
| Which statements a version places, and how each stands | `placedIn`, `standingOf` (statement.ts, second half) | filings |
| Which rules a version speaks of | `spokenOf` (told-otherwise.ts) | filings |
| What moved since a version or an approval | basis.ts | filings |
| Whether a text is sent; whether it can be revised | standing.ts | filings |
| Why a sentence is pointed out; what a member said of it | pointing.ts, sentences.ts | filings |
| What refuses an approval | `judge` (approving.ts) | filings |
| What is printed with a text | lines.ts | filings |
| What a removal takes, and under what hold | expunge.ts | filings |
| What is still to go from a letter sent | as-sent.ts, cutting.ts | filings |
| Who is reminded | items.ts | filings |

No fact has two holders after the cut. One crosses the line the wrong way today: filling the blank `act` asks whose words a passage is, which only the letters sent can tell. That stays the letters' fact: whoever asks for the blanks hands that one function in (section 4).

## 2. Three ways to cut

| | A. What the record gives, beneath | B. The small things, above | C. Approving and sending, above preparing |
|---|---|---|---|
| What leaves | 21 items, 13,848 bytes, ~3,000 of the head, ~600 of the start and imports | own words, hold notice, what a document is called: 6 items, 4,997 bytes | 25 items, 16,406 bytes, ~2,300 of the head |
| Contracts after | **~82,500 and ~42,000** | ~96,300 and ~9,000 | ~85,000 and ~28,000 |
| Who uses what leaves | `slice/counsel-packets` 10 items; `edge/words` 7 (types for its words); nobody else but filings | `app/plane` 2, `ui/action` 2 ops, `edge/words` 1 | `app/plane`, `ui/action`, `slice/plans` (tests), `edge/words` |
| What becomes contract that was inside | ~45 functions and one type of sight, used by filings alone | 5: the check of sentences, judging marks, showing cites, words that accuse | ~25: versions, marks, sentences as read, the basis, what is printed |
| What is asked upward | nothing; one function is handed in | nothing | "is it sent?" and "who approved it?", by slots, for every list, page and revision |
| Tables that move | none | none | 6 whole (`approval`, `sending`, `signature`, `taken`, `leaving`, `forgetting`); 8 more are of both sides (`act`, `said`, `words`, `emptied`, `removal`, `drawn`, `feed`, `mark_key`) |
| Transactions over the line | none | none | approving, recording as sent, and every expunging |
| Ops that change package | none | 3 | 6 |
| Verdict | **clean; room for ~17,000** | clean, but 3,700 of room: full again after two additions | not clean: rule 14 forbids it, since both sides would work out whether a text is sent |

**Why A is where the line is.** `src/given.ts` already draws it: "What the record gives for a text, as the rest of this package asks for it". The 11 files behind it read no row of this package (they ask it for three types and a few small helpers, and for the two things of section 4). And counsel packets, which are no letters, ask `slice/filings` today for five functions that have nothing to do with a letter.

**What A costs.** The ~45 functions are the price: a change to one of them is then a change of a contract, told to its users. They have two: filings, and for five of them counsel packets. In way C most of what crosses is state; here it is reading alone.

**Not among the three:** the letter once it was sent (as-sent.ts, cutting.ts, own-letters.ts: 139 KB of source, but under 2,000 bytes of contract). It doesn't help the contract. If the package is ever too large to be written in one go, that is its next cut.

## 3. Way A: what goes where

### Contract items to `slice/filing-facts` (21)

- **What the record gives:** `TextNotice`, `Exhibit`, `VenueStandard`, `PassageRemoved`, `BlankFilled`, `AccountPoint`, `FaceDisclosure`, `RuleOtherwise`.
- **A sentence and what it cites:** `TextCite`, `StatedAs`, `FaultShown`.
- **Whether a text is prepared:** `ActionOver`, `RiskUnstated`, `CounselDrafts`, `NothingToDocument`, `TextPrepareRefused`.
- **Functions that counsel packets use:** `exhibitsFor`, `disclosuresFor`, `stampFor`, `statementOutside`, `rulesToldOtherwise`.

New there: its handle `FilingFacts`, `FILING_FACTS_PACKAGE` (no table), `FilingFactsStart`, `startFilingFacts`, the sight of one call on one action (today's `Eyes`, without what reads a text), `readAnew`, and the ~45 functions of section 1's first group, at ~330 bytes each.

### Contract items that stay (83)

- **Binding:** all 16, `Filings` to `ActRefused`, and what is passed on of `slice/filing-templates`.
- **Before a text:** `GivenSeen`, `beforePreparing`.
- **Sentences:** `TextCiteAsked`, `ResolutionAsked`, `SentenceMark`, `SentenceUnknown`, `PointedOut`, `SentenceShown`.
- **The text:** `LanguageMalformed`, `TextAsked`, `TextStatedRefused`, `prepareText`, `TextSeen`, `TextMoved`, `TextSent`, `reviseText`, `FaceLine`, `OutgoingFile`, `FileLeft`, `Approval`, `Signatory`, `TextListed`, `StatementPlaced`, `OutgoingShown`, `readOutgoing`, `texts`.
- **Approving and sending:** every item of that section but `RuleOtherwise`: with `holdNotice`, `calledOutside`, `compareCopy`, `checkOwnWords` and `ownWordsChecker`.
- **Proposals, removal, items:** every item of those three sections.
- **For others:** `TextOfAction`, `textsOfAction`, `actionOfFiling`, `filingsExpungedUnderHold`, `stakeCopies`, `textsResting`, `lettersAsSent`, `briefingOf`, `wordsAccusing`.

`briefingOf` stays since it hands in whose words a passage is; `wordsAccusing` since it must know the letters sent. So counsel packets go on using both packages, as they must.

### The head's rules

| Rule | Goes |
|---|---|
| The day of an act; the norms a text names; what a member asked bears out no fact | facts, whole |
| Civicsmith's statement in a text | how it is worded, and that a breach is stated only with what put it right: facts. The table of how a placed one stands: filings |
| How a blank is filled | what the record fills by itself and for whom: facts. How a text keeps it: filings |
| What a text rests on, and must disclose | what is disclosed: facts. That no file is made from a list partly withheld: filings |
| What is so, and what is shown; what a refusal tells | filings, and one sentence each in facts |
| The other ten | filings |

### Source files

| File | Bytes | Goes |
|---|---|---|
| blanks.ts | 27,878 | facts; `givenSeen` and `briefingOf` stay (~2,300) |
| evidence.ts | 18,179 | facts |
| points.ts | 14,795 | facts |
| rests.ts | 10,075 | facts |
| worked-out.ts | 7,752 | facts |
| exhibits.ts | 7,071 | facts |
| disclosures.ts | 5,712 | facts |
| venue.ts, act-day.ts, profile.ts, view.ts | 11,659 | facts |
| statement.ts | 24,080 | 13,572 to facts; what a version places (10,482) stays |
| sight.ts | 12,836 | 8,474 to facts; what reads a text or a proposal (4,348) stays |
| told-otherwise.ts | 5,819 | 4,242 to facts; `spokenOf`, `rulesOtherwise` stay |
| basis.ts | 11,395 | `mayPrepare`, `actionOver` (1,549) to facts |
| given.ts | 3,862 | its types of blanks, points and notices to facts; those of the basis stay |
| the other 33, declare.ts to write.ts | | filings |

Source after: filings ~476 KB, facts ~141 KB (with its own start, state and a few makers of values, ~10 KB).

### Tables

All 29 stay in `slice/filings`, rows, names, export classes, purge and rebuild as they are: `act`, `said`, `words`, `outgoing`, `outgoing_version`, `fill`, `passage`, `outgoing_statement`, `mark`, `cite`, `covered`, `approval`, `sending`, `signature`, `removal`, `emptied`, `taken`, `mark_key`, `feed`, `drawn`, `leaving`, `forgetting`, `proposal`, `proposed`, `kept`, and the four by which expunged documents are followed.

**What that costs a store that holds data:** nothing, now or later. No row moves, no step of a migration is written, and a team's copy taken before the cut reads the same after it. Way C would be free only until the first installation; after that its six tables would have to be carried from one package to another in every team's store.

### Tests

- **Move to facts:** figure-unfound (whole); event-withdrawn (whole, both cases ask the inside alone); the second case of day-unfound and "a duty that an amount in sight sets aside ..." of sentences, together as one file. Each with its starter file, and a world of its own (~5 KB) that starts no filings.
- **Stay:** every other file. They act through the ops, and so go on testing both packages together. given.cases.ts takes `blanksGiven` and the sight from the new contract.
- **No new test is written.** What moves is already covered by those cases.

## 4. What crosses, and what it must never do

1. **Whose words a passage is** is handed in by filings, as an argument of `blanksGiven` and of what gives the passages: `(document, words) => whose they are, or why it can't be told`. Facts never guesses without it, and keeps it nowhere. It gives words back as words; the digest that tells them in a letter sent stays filings' (`write.ts`), so `cutting.ts` isn't asked from beneath.
2. **The sight is one object for one call and one action.** Whether something was withheld is kept on it once. Filings wraps it in a thin `Eyes` of its own (its state, and that sight), so that its ~17 files go on reading as now. Two flags for one call would let a file go out that lacks something without saying so: the wrapper passes the flag through and holds none.
3. **One moment.** Today an answer of another package is asked once, until something is waited for or a transaction begins or ends (`State.once`, `State.moved`). Facts keeps such answers too, so filings calls `readAnew` wherever it calls its own `moved`. Forgotten, an approval could be judged in its transaction by what was read before it: this is the one trap of the cut, and it has one place, `State.moved` itself.
4. **That a giver may not be named** is asked with the documents that a version places, which filings gives; facts knows no version.
5. Facts never asks who may see a text, never answers a shorter list without saying that something is withheld, and keeps nothing.

**What stays in one transaction:** all that is in one now. Preparing, revising, approving, recording as sent (with the action's own entry, `recordSentFor`), a partner's signature, and every expunging write in filings alone. Inside each, facts is asked again, at once, as today.

## 5. Who changes what

| Who | What | How |
|---|---|---|
| `slice/counsel-packets` | 10 items from the new name, in its contract, show.ts, stated.ts and accusing.ts; then the handle `facts` in its start, and in its five calls | imports by `move-imports.mjs`; handle by hand |
| `slice/filings` | `facts` in its start; 7 handles leave it, which facts alone needs (`effects`, `publication`, `reading`, `analysis`, `likeCases`, `obligations`, `stake`) | by hand |
| `app/plane` | starts facts before filings, adds it to the list of packages | by hand, ~15 lines |
| `edge/words` | codes/slice-filings.ts takes 7 types from the new name; one row in test/read.ts says that their words stand under `filings`. No word changes | by hand: it takes the contract whole (`import type * as`), which the script passes over |
| The test worlds of filings, counsel-packets, plans and plan-replies | start facts first | by hand, ~12 lines each |
| `ui/action`, `slice/plans`, `slice/assistant` | nothing: every op and every item they use stays | |

Checked by script over the manifests: no package beneath filings reaches filings, so no circle arises.

**Suites due** (by the rule in tools/build-cache/README.md; the tool has the last word): `slice/filing-facts`, `slice/filings`, `slice/counsel-packets`, `slice/plans` and `slice/plan-replies` (their tests start filings, whose start changes), `app/plane`, `edge/words`, `ui/action` (takes the contract whole). Each once, at the end.

**The canon needs** one package entry for `slice/filing-facts` and a clause in `kb1zwa` ("with their templates beneath"). `g137f4` names the check of each sentence as filings': it stays true, since filings makes it, by facts. That is a fold in the architecture role. The places that cite keys move with their code.

## 6. The steps, each of which leaves the program whole

1. **After 1396 is on main**, take main in. Flaws still open in the files that move are mended first, so that what moves only moves. The viewer shows five on this package. By the code, `neeqy4a3f` and `nvsfk24j6` look mended on this branch; `n0np4jq45` is, by its own text; `ng7d9h8cg` is the To-do of section 7. `nk597bfwe` (`keeps`, in files that move) wasn't judged here: whoever builds looks.
2. **The new name.** `slice/filing-facts` stands and only passes on 15 items of filings, with `Filings` as `FilingFacts`. `move-imports.mjs --write` moves counsel packets' imports. The row and the import in `edge/words`. Nothing else changes.
3. **The line, drawn inside filings.** Files that are of both sides are cut in two; whose words a passage is becomes an argument; the version becomes the documents it places. No contract changes. A reader sees small changes in known files.
4. **The move,** by `git mv`, so that a reader sees what changed and not 141 KB of new text. The contracts change places; facts gets its start; counsel packets, `app/plane` and the four worlds start it; the tests of section 3 move.
5. **Both CLAUDE.md files:** the table "one place answers each fact" divided as in section 1; `canon package-keys`.
6. **The owners' To-do** (section 7), on the same branch.
7. **Read whole, then the one list of suites,** once. Steps 2 to 6 are type-checked alone.

Step 6 stands before the suites because the To-do changes `FILINGS_ITEMS`, which the worlds of counsel-packets, plans and plan-replies use. Landed afterwards it would make those suites run a second time.

By the route a new package goes to a blind reader. Here no promise changes, so one reader who holds the old contract against the two new ones, item by item, is enough; the coordinator decides.

## 7. The owners' To-do

Arch decided it on 1 January, 11:47 UTC (`ng7d9h8cg`): for a cure, and the same for a rule told otherwise.

**Where:** in `slice/filings`, in a file of its own, `src/owners-told.ts`. It needs approvals, versions and sendings, which are filings' alone. What it tells is asked of facts (`rulesToldOtherwise`); `spokenOf` says which rules the letter speaks of. So it judges nothing anew: it says exactly what the letter's page says to that owner. It gets no table.

**When it stands.** All of these hold:
- the latest version of the text has an approval that stands, by whomever;
- it isn't recorded as sent, and its action goes on;
- the caller owns the action's project (`gate(...).acts.owns`);
- by the caller's own sight something is told of a rule that the version speaks of: that its breach was put right (`putRight`), or that it stood otherwise.

**What it says,** by one code for each of the two: that an approved letter speaks of a rule which the office has since put right, or of which a paper tells otherwise how it stood on that day; that not everybody in the project sees that paper; that the letter doesn't say so, and that whoever wrote it may not know. It leads to the letter. Below, "the cure" stands for both.

**What moves it:**

| Stands | Ends by |
|---|---|
| an item for each version, each rule told being an instance of it | the letter sent, a new version, no approval standing, the action ended; the cure ended, or opened to the project; the member no longer an owner |
| the same | an owner marks it done ("let it go"): it names no act of its own, so the general "done" resolves it, for every owner who has it |
| stands again | an approval of a next version; another rule put right that nobody marked; a sending taken back |

### Who learns what

| Who | Is told | Is not told |
|---|---|---|
| An owner who sees the cure | the To-do; on the letter's page the warning that stands there today | that another owner has it too, or hasn't |
| An owner who doesn't see it | nothing | that there is anything |
| The letter's writer, who doesn't see it | nothing: no refusal, no mark, no count, no change in their own reminder | that an owner was told |
| The writer, who sees it | today's warning before approving; the To-do only if they are an owner | |
| Another member who sees it and is no owner | today's warning, if they open the letter | that owners have a To-do |
| An administrator | as their sight and ownership have it | |
| Whoever gets the letter | what the letter says | that something wasn't said |

**What stays open by it,** to be known and not mended:
- If an owner then stops the letter, its writer learns that there is a reason. Nothing prevents that but the owner's tact; the item says so.
- A letter may be sent before an owner reads the item. It holds nothing up, since holding it up would tell the writer (`8vc2p7`).
- Where no owner sees the cure, nobody is sent. That can't be told to anybody without telling of the paper.
- An approved earlier version, with a newer one not approved, raises none, as it reminds nobody today.

**A reading of mine, technical.** No call can ask what *another* member sees: a context is the caller's own. So the To-do can't be limited to letters whose writer really lacks the cure. It goes for every such letter, and says "may not know". An owner who approved it themself after the warning gets it too, and marks it done; to leave them out would miss a cure linked after they approved.

A counsel packet has the same gap where somebody exports it. It is not part of this.

**Size:** contract ~1,000 bytes (the kind, its two codes, a sentence in the rule), which brings filings to ~83,500. Source ~130 lines. Words: one kind and two codes in `edge/words`. Screens: one line each in `ui/home` (home-areas.ts, acts.ts) and `ui/action` (actions-needs.ts). One file of cases: an owner who sees it, an owner who doesn't, the writer, a rule told otherwise, and its end. Suites it adds to section 5's list: `ui/home`.

## 8. What isn't known

- The ~45 functions were counted from today's imports between files. Step 3 may save a few or need a few more; facts has room for either.
- The estimates of ~82,500 and ~42,000 can be out by some 2,000 bytes; neither comes near a limit by that.
- The name `slice/filing-facts` follows `slice/case-facts`. Another is as good until step 2.
