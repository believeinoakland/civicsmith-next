# P2: the never-run files read for the traps that P1's first runs met (Port #54's reader, 2 January 2027)
By reading alone at claude/br-p2-joint 40e253ee96, held against claude/br-p1-u7 f934de7f06 and later be8936ecb6. NO TEST WAS RUN. One file was taken out, in one commit, pushed (below).
**Found in the second pass: slice/held-copies `shapes` would have failed.** It asserts that the package has an op for the assistant (`provided.length`, tools/workers-test/shapes.ts), and every op of held-copies is for a member's own session alone. Taken out in the commit after 40e253ee96 (the other packages with such ops alone have no such file either); its line is out of lists.md and never-run.md. The typecheck of the package with its tests passes.
**No other case was found that will fail once P1's head is in. One fails without it (success-records withdrawn).** How far each was followed stands in the last column, and it differs.

## P1's head and P2
- P2 has P1 only up to 977ebaacb9. Seven commits with code came since: 7f91b678a7, d0bb2007b1, 14581373c6, 104cb4ee3a, 9840a19fbf, f934de7f06, be8936ecb6; and two of documents alone (8b87c42c13, and main by c3cf519394). They merge without a conflict (`git merge-tree`, 563d46b624). One file is changed by both: success-records test/workers/withdrawn.cases.ts, in different lines.
- **Not merged by me:** P1 is in the middle of its list. It has to be in before P2's first run, as planned.

| P1's commit | On P2 |
|---|---|
| be8936ecb6 withdrawn: [first, replaced] before [second, gone] | P2 holds the OLD order at 40e253ee96, so that file fails until P1 is merged. No other new or changed case of P2 that I read lists a determination whose place another took |
| 9840a19fbf onceInCall under the scheduler's class | P2 makes one new copy of a sight: `openSight` of breach-effects src/undoing.ts, of the scheduler's class. It goes to substrate/organisations and substrate/entities, neither of which asks `onceInCall`. P2's `isUndoingBefore` is given success-records' `ownSight`, a copy P1 had. order-told and outcomes-over are to run only with this commit in |
| 14581373c6, f934de7f06 determinations (typeof null; no time after a purge) | P2 changes no line there and copies neither pattern: the one `typeof x === "object"` that P2 adds in src asks `!== null` too. No new case of P2 purges the record |
| d0bb2007b1 norm-answers | P2's letters attest the letter's event, not the judged act's, so no rule of theirs turns by it |
| 104cb4ee3a "signed" laid nowhere | P2's made-up papers in these cases are letters and registers of the cancelling; the judged acts are testimonies |
| 7f91b678a7 ui/matter plan-laying | P2 doesn't change that file |

## The two points "not proven by reading" are proven now
- **Where `detailFinder` cuts "412 Elm Street"** (filings details-asked): found/jurisdictions test/details.test.ts has the same words and number on the same view (test-port-ellery) with just these cuts, in the order they stand; contacts-in-name.test.ts has the names and the page's address in like forms.
- **The capture family's locked rows** (held-copies goes-in): capture src/forgetting.ts removes document and arrival rows in the one commit; `given` is 1 for a paper brought as given and 0 for a fetched page (filing.ts:260, 305, 348); a locked file stays (captured-files src/clear.ts:29-33). So one giver unknown, and arrivals of the fetched page alone.

## File by file
"Act by act": each act and expected value against src. "With its readers": I read the case and what it rests on, and lean on the earlier reader for the acts beneath. "Changed lines": those alone. "Not by me": only its earlier reader has traced it.
Traps: 1 an answer holding what went; 2 typeof null; 3 a guard beneath; 4 no time; 5 a made-up paper; 6 order.

| File | Traps looked at, and why it holds | Followed |
|---|---|---|
| found/lawyer-file opens | 1: each text counted once on the page; sizes: a file of 5 MB cuts at one full page, so four pages; 6: days in order, the untold last | act by act. The published vectors of the cryptography are taken as they stand: the two of PBKDF2, X25519 and HKDF are the RFCs' as I know them, the one of GCM I can't confirm by reading |
| intake/withholding asked-of-own | 3: the judge is asked once for each call, with the document and its ground; what follows asks at a later firing | act by act |
| slice/following asked-of-own | 1: "clerk" stands in one table after the taking up; 3: a member's own words ask no second time | act by act |
| slice/case-checks outcome-over | 6: one line each time | changed lines |
| slice/breach-effects named-by-nothing | 3: openSight; 6: attestations taken by id, the first where there is one alone; the names asked for last: the office, then its holder | line by line against undoing.ts, curing.ts |
| slice/breach-effects joined-own, line-told, withdrawn-removed | 1: new attestations found by a set of the ids before; 5 | line by line against undoing.ts; what substrate/time does as events join, with its readers |
| slice/breach-effects undoing | the whole answer has three fields, as `undoingOf` gives | changed lines |
| slice/success-records order-told | 3: ownSight, needs 9840a19fbf; each day for ann, bo, the project and the whole record set side by side | line by line against cures.ts, above.ts, over.ts, cures-beside.ts; which date governs, with its readers |
| slice/success-records outcomes-over | 6: one line | changed lines |
| slice/success-records withdrawn | 6: **fails until P1's be8936ecb6 is in** | changed lines |
| slice/success-records withdrawn-holds, withdrawn-since | 6: the cure's line before the harm's, as before | changed lines |
| slice/litigation-holds locks | times: the word on the project is heard one minute, on the note ten | changed lines |
| slice/filing-facts figures | each table through `areFigures` by hand | act by act |
| slice/filing-facts lists-people | | with its readers |
| slice/held-copies shapes | **would have failed; taken out** | act by act |
| slice/held-copies two-members | 6: takings newest first, by the order written; codes sorted | act by act |
| slice/held-copies goes-in | 1: what went is looked for in what is given, and isn't there; 6: removals in the order made | act by act, the store's locks too |
| slice/held-copies fingerprint | 6: downloads in the order written | act by act |
| slice/held-copies sources-told, told-later | 1: bo's items also hold what every member is told (only two administer); it names none of the secrets, and `toldOwn` takes "own_" alone | act by act |
| slice/held-copies cleared-knock | 1: a content row copied twice in one commit comes once; 6: undated rows last; times: cleared at seven days exactly | act by act |
| slice/held-copies team-told | 6: the newest first | act by act |
| slice/held-copies own-file | 3: after a release locked copies go by a later firing, so "is over" is what breaks it off | act by act |
| slice/held-copies own-detail | 1: the one row of `detail`; who recorded it is no reader by that | act by act |
| slice/held-copies reason-removed | 3: refused to bo before the ground | with its readers |
| slice/filings details-asked | 6: in the order of the words, then of the exhibits | act by act |
| slice/filings exhibit-list, lists-nobody, table-of-figures | 6: approvals in the order given; no time or id orders anything | act by act |
| slice/filings read-once | whole answers have `details` and `lists` | with its readers |
| slice/filings name-left-out, told-otherwise, texts, stays, cover-apart, cure-beside, date-unfound, moved-and-spared, people-counts, quoted, sentences, typed-blanks, withdrawn-alike | `approving` is never null there: each asks a member in a session, of the latest version of a letter not sent; told-otherwise asks of a sent one and awaits null. A sentence that only asks ("Please ...", "We ask ...") is told as `own_doing` now: no older case holds one as fact, or its missing citation as a fault, and what is missing of it is asked about as before | changed lines, and every sentence in them that asks |
| slice/filings asks-only | each sentence through `asksOnly` | act by act |
| slice/counsel-packets small-in-words, owners-told | 3: the table of versions may be changed; an older version's file ends nothing | line by line against small.ts, owners-told.ts, show.ts; what `countsSaid` counts, with its readers |
| slice/plans matters | the two new fields of `approve_text` | changed lines |
| edge/words say | the new words against each pattern that the cases forbid, and each placeholder against its list | act by act for what P2 adds |
| edge/words bound | each new code of a contract: whose it is, its words, `SAME_CONDITION` (detail_unknown, sentence_small_count, hold_released, text_malformed, not_an_administrator, part_lock_malformed), the types listed | by the contracts' text; what the compiler itself finds in the ops isn't followed |
| app/plane lawyers-file (pieces), file-refused | three pieces went before the fingerprint is kept | act by act |
| app/plane names-in-text | each row through `hasOneOf`: "Dept." and "Comm'r" are in no list of abbreviations, "Mr." is | act by act, by hand; what the date matcher itself cuts turns no row |
| app/plane program | the two new fields; the two kinds of file | changed lines |
| app/plane lawyers-file-given | 6: downloads in the order written; a range past a file's end is cut, not refused (kernel/store files.ts) | with its readers |
| ui/action details-asked, hold-taking, own-file, packet-to-do | keys as `keysIn` gathers them (what is beneath a press isn't drawn, and its ops aren't acts), in the order drawn | act by act against text-asked, hold-taking, hold-own-file, lawyers-file, actions-needs |
| ui/matter waits-outside, way-to-timeline, withdrawn-head | the withdrawal stands at four places; a refusal by `not_after` leads nowhere | against the changed src; the helpers of given.ts and drawn.ts are taken as their readers had them |
| ui/action names-left-out, letter-owed, asked-again, rule-otherwise, send, cover-file, file-names, hold-says | `approving` comes with the letter now, and the three new fields stand in every made-up approval | changed lines |
| ui/action action, ui/document document | each op by its own name: the two packages are among those looked through | changed lines; the names as read-m-2 held them |
| ui/document way-to-hold | | read; **not traced by me** |

## Older cases that hold a whole answer
| What P2 adds | Where looked | Found |
|---|---|---|
| `approveText`: `details`, `listsNobody` | every call in packages/, tools/ | all have them |
| `beforeApproving` gone, `readOutgoing` gives `approving` | the same | no call is left; whole answers in filings have `details` and `lists` |
| an approval's `unnamed`, `listsNobody`; `calledOutside` without `leftOut` | deepEqual on approvals in filings, plans, packets, app/plane, ui/action | none holds one whole |
| `hold_unknown` now names what it was asked over | every test with that code in the changed packages | each compares the code alone; the two that hold a whole refusal are slice/case-drafts', which P2 doesn't change |
| `undoingOf` without `shownIn` | every use | undoing alone, changed |
| new item kinds | | edge/words say has the placeholders. That ui/home's and app/plane's own older cases hold no list of kinds was searched for by two names only |
ui/home: no older case lists the kinds of an area whole. ui/shell: bearing alone holds what `say_it_bears` is sent, and has the new id. dist/bundler: `release` takes the files of a release from the release itself, so the new page is in both lists; the licence's text in `lawyers-page` holds.

## Left
1. P1's head into P2's branch once P1 is on main, before the first run.
2. Not proven by reading: the GCM vector in found/lawyer-file opens; what the compiler finds for edge/words bound; the acts beneath that rest on earlier readers, as the last column says.
