# br-6b2, C2 read blind by somebody else (29 December 2026, Port #30)
Read: 545d0f623, 9f2d98a9b, 382f8a8a9; src/copied.ts whole, then cut-rules, stated, moved, settling, judge, now, checks, notices, foreseen, compose. Mended in 5a813b5f9 (slice/case-checks unless said).

| Fault | How it goes wrong | Mend |
|---|---|---|
| A review copy outlives the limiting of a paper that was only judged | A copy says a rule was in force by an adoption; a member then limits that adoption to this project. The held case ends, the copy goes on being shown outside | `standsStill` falls where one of `judgedAlone` is limited |
| A paper held back from one rule wasn't asked about though another rested on it | A sold standard's text is held back from rule A (passages only) and holds rule B's words: it is in `heldBack` and `judgedAlone`, and `standsStill` passed over it, whatever became of its source | what is in `judgedAlone` is never passed over |
| Words of a removed paper stay | A rule without a list is given in its own words out of a paper the case doesn't carry; the paper is expunged. `expunged` was false, so under a litigation hold the case's text, with those words, was kept | pins `givenAlone`; `documents_gone` of one is `expunged` |
| A rule's words weren't marked as quoted | They read otherwise since, or stood in a text found to be sold since: the copy went on giving them | `ruleWords` notes its places as `asCarried` does; `free` counts them |
| What stands behind a judged paper wasn't watched | The letter an adoption came in is deleted for cause, or its source is withheld since: composing anew would hold the outcome back, the held case went out with it | an entry of `sources`, `file_use`, `documents_gone` or `evidence` that names what is behind one is `untold`, so the case is judged again |
| Rules were given where the documents may not be shown | A source's consent moves three times, or can't be told: chain and materials were emptied, the determinations with their quoted passages weren't | `withoutMaterial` empties `determinations` and `outcomes` too |
| The cut of an address failed while the chain was unread | One leg waits, so `facts.chain` is null; a cause shown by a finding on minutes nobody looked through kept its telephone number in a reader's copy | what can't be told to rest elsewhere is cut (chain, calculations, timeline unread) |
| A rule's words out of an e-mail held its envelope | The extracted text of a case has none, so `rule_words_differ` stood against the case for good | only what the document says is given |
| How quoted words read was marked at the end | They were read anew while the case was judged: the mark was of the new words, the copy had the old, and it stood | marked in the turn that quotes them (`Making.quote`); on main before C2 too |

Tests: settled (copies, `givenAlone`), cut-rules (the unread chain). Without a test of their own: what is behind a judged paper, the envelope, `withoutMaterial`, the instant of the mark, a paper in both lists.

## What the suite found
1. settled, first case: its paper was fetched from a public page, which nobody can limit (`public_not_limited`). The test's fault: now a paper left on the counter.
2. settled, the opened thinking: `conclude` refuses a claim that accuses since main was merged in. The test opens a dismissed question's reason instead. The branch for an accusing claim stays, for claims kept from before; no test reaches it.
3. slice/case-preparation, 10 cases and its typecheck: its world didn't fill `couldBring`, `settles` and the six new fields. Filled; the same in slice/case-signing's world.

## Seen and left
- A cause whose papers the case doesn't carry (`notCarried`) isn't cut while everything is read: section 14, 3's table names only papers that show it in the case.
- `too_long` of `checkAnswerWords` is told by nobody here; its contract says no honest case comes near.
- A text found to be sold between composing a copy and marking it is left out of `free` (a moment's window; as on main).
