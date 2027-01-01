# Second blind check of `slice/case-signing`, at 208a4dd9b

By reading alone, against the contract, the canon and later rulings; nothing was run. Paths are under `packages/slice/`. "965" and "966" are pull requests (rulings 948 and the one of pull request 965), not harvest items 965 and 966.

## Serious

**1. A thing judged to tell of a source, and cleared again over something else, is published by a case prepared before.** `case-signing/src/thinking.ts:47-59` (`movedSince`).
It asks only whether the *last* judgment of a thing says `tells`. The last judgment need not clear the thing for this case, nor for the words this case holds. Each way needs a case C1 with `opens: "public"`, prepared while thing T was cleared, so that T stands in its text:
 - *Over another case.* An owner judges that T tells (it tells of S1, which C1 withholds). Later T is cleared over C2, which withholds S2 alone. `judge` covers S2 only, since the judgment before was `tells`; so `standsAs` calls T `not_judged` for C1, "kept back as one that tells". `movedSince` sees `tells = 0` as the last, and C1 is signed and published with T in it.
 - *By a new wording.* Question Q is judged to tell at version 1, which C1 quotes; it is reworded; version 2 is cleared. The last judgment is `tells = 0`, of another version. C1 publishes version 1. Rewording voids nothing: `case-checks/src/moved.ts` heeds the question feed only for questions of the case's own chain.
 - The same in an ordinary order: T judged to tell, then cleared over C1's own case, while the project has published an edition that withholds another source: T is `not_judged` for everybody and still goes out.
Neither `recheck` nor `lastLook` looks at the thinking, so nothing else stops it, and it can't be taken back.
Breaks `98qhc1`, `50fjkk`; the contract at `judgeThinking` ("one prepared before a thing was judged to tell is not published"), at `ThinkingJudgedSince`, and in the rule "what was judged of a thing". `state.ts` says `thinking.ts` has one answer (`standsAs`); this asks past it (BUILDERS 12).
Refusing wherever any judgment since `prepared.at` says `tells`, whatever came after, keeps the contract's words; it costs one more preparing. The package's own test (`beside.cases.ts`, "Judged to tell and then not to") walks to this very state and never holds a case prepared before against it.

## Medium

**2. What only an owner can put right is told as "can't be told", without what it is.** `case-signing/src/faults.ts:102-108` (`ofPrepared`, `not_held`), `acts.ts:59-60, 96-101`.
Where all that stands against a case is a refusal of the published record whose `FORESEEN_VOIDS` is `null` (`file_being_destroyed`, `numbers_unsure`), `heldStateOf` reads `undetermined`, and `recheck` refuses `not_held` with the faults beside it. `heldCase` refuses first; and where `recheck` does, `ofPrepared` drops its `faults` and `wants`. So `whatToSign` answers `not_held`, state `undetermined`, and points to `settlePrepared`, which can settle neither.
Breaks the contract at `ToSign` ("What the published record would refuse is among the faults … as is a case whose numbers an owner must settle first") and the rule "what a refusal tells" ("every check that fails and everything wanted"); `k69p2v`. Nothing wrong is published. `numbers_unsure` is mostly out of reach, since no prepared text comes back with a copy; `file_being_destroyed` is not.

**3. An id written like the record's, of a kind the record doesn't hold, can never be judged.** `case-signing/src/thinking.ts:65, 71-79` (`OF_RECORD`, `judgeable`).
Any `KIND-YYYY-…` goes to `heldAndVisible`; what the record doesn't know is `null`, so `judgeThinking` records nothing and answers `not_judged`, and `tellsOfSource` is `true` for good. The contract says that only of "an id of a kind that the record holds"; any other "is taken like any other". Met today: a project's id (`PROJ-…`), a kind of `kernel/authority`'s with no row kind registered, which `action-keeping/src/eyes.ts:113` asks of. In a project opened to the team, another project that an action names stays withheld whatever an owner judges, and the owner isn't told why.
Errs to the safe side; breaks `hcfewr` and the rule "what was judged of a thing".

## Small

**4. A check that could not be made is told as one that failed.** `case-signing/src/faults.ts:69-85` (`codesOf`). Where something else did fail, faults with `unmade: true` go into `failed` and into the facts `check` beside it. The signer, and `signings` for good, read for instance `source_not_consented` where nobody could ask. `8ghvb1`; the contract's "which checks failed".

**5. One signing that throws holds up all the others.** `case-signing/src/consumer.ts:91-98`. `tend` isn't kept apart: a throw in `follow` or `dropFiles` ends the run before its row in `owing` moves on, and the oldest `again` goes first, so each firing meets it first. Behind it no stop is written, no file dropped, nothing that follows publishing done. Nothing can be published by it, since every road asks again. `case-preparation/src/consumer.ts` keeps each apart for this. `p5p0rd`, `n8zqgv`. Only a defect beneath sets it off.

## Looked at, and found to hold

- *Order.* Recorded before the first byte; each file's row before its put. After `readyEdition` nothing waits up to `publishEdition`, `showStake` and the note. A halt at each of these is found again by the published record and `owing`.
- *Twice at once.* The number is compared in the turn that records; one claim a signing, refused to the same actor too; a claim outlived costs work and publishes nothing twice. A drop beside a new signing of the same file ends as `file_not_carried` and is carried anew.
- *Facts that move between the check and publishing.* `lastLook` asks in the last turn every feed, the marks, `foresee`, `evidenceStill`: consent, a withdrawal, copies and covers, a deletion, the preparer's sight and ownership. Ownership is asked here once more, the key in `readyEdition`.
- *A sold standard (pull request 965).* `lastLook` takes in `textsMark` and `bearsOnText`, so a standard declared, a text read, a member's word or a docket entry of the case since then voids it (`standard_changed`), up to the last turn. This package uses neither `unfreeAmong` nor `travels` itself, and `filesOwed` leaves out what goes as passages alone. The new want `sold_text_check` passes through as any other.
- *After a stop.* The text's digest, signatures, marks and references go in one commit; a file's digest stays only until it is dropped. The digest of the signatures sent stays, as the contract says, and can't be tested without them. Marks are keyed; the key goes for administrators, by 936.
- *Sight.* Outsiders and administrators who haven't joined are answered alike; `signings`, items and stops are masked as the contract says; held references are in no answer. A thing hidden from the owner is told by one constant stamp.
- *The hour.* The days agree with `hour_told`.

## What no test tries

Finding 1's two orders; an edition of the project published that withholds another source, or a judgment, *in the last turn* itself, after `readyEdition`; a sold standard declared, or a home address or telephone number's cover changed, while files are carried; `file_being_destroyed` before signing and while publishing; `not_judged` signatures; an expunging while a signing is live; two devices with different signatures for one `SigningRef`; a claim outlived by its holder; the limits of 2 GiB, 5,000 files and 45,000 requests; more than 20 signings, 200 files to drop or 100 links in a firing; a consumer whose first signing throws; an empty file; `linkPublished` refused; a parent (not a sibling) linked; the same file in two projects' live signings; a project id judged.

## The account, the unit's page and the first check, read after the above

*First check's findings.* V2 (a deletion's entry), V3 (entities), V4 (an upload begun as its signing stops), V5 (`state` told as held) and V6 (asked again before a drop) are mended in the code as it stands. V1 (words of `want`) is said to be mended on the unit's page; only its place in `edge/words` was glanced at, not checked.

*Tradeoffs and open points, by the contract:*
- **"An id of the record's form under which the record holds nothing … stays back; no package of a project's names one today": the ground is false.** `action-keeping/src/letters.ts:41` names a project, by `eyes.ts:113`. So the tradeoff lets a promise fail (rule 7): finding 3. That the record tells no package its kinds is the cause to settle.
- **"'tells_of_none' adds up over cases only while the words are the same version"** is right in `judge` and `standsAs`, and is what `movedSince` leaves aside: finding 1.
- "A press answers as another one's signing stands wherever a refusal comes after a wait": holds.
- 10 minutes of carrying, a claim of 15; the store asked again at most twice; one more password: within the contract, which names the limits.
- A thing judged at its bundle's version, so judged again when only cited to: errs to the safe side; holds.
- The day of an unnamed source told later than need be: safe side; holds.
- A held reference linked to the first edition; one to a divided question never linked as things stand: the contract promises a link only once that question is published; holds.
- An asking that sleeps while its draft is set aside: the contract says so now; holds.
- A file's plain digest kept until the store gave it up: needed to drop it, and bounded by the stop; one held for another live signing waits 24 hours at most. Holds with `qx9bnd`, whose bearing is on what stays.
- The digest of the signatures sent, kept for good: over signatures nobody outside has once cleared; the contract says so. Holds.
- A void that no act wrote is stopped within the hour: the contract says so; nothing is carried or published meanwhile.
- A sold text and `sold_text_check`: the page's account of `recheck` and `lastLook` agrees with the code after pull request 965.

*Facts from memory:* none used.
