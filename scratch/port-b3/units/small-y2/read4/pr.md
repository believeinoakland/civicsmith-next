A member who opens a determination now learns that a rule it names was changed since somebody last looked, though the judgment stands, and learns of each thing that moved only where they may know of it. Until now one hidden paper could decide what somebody who can't see it was told. What is owed: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-b3-y2/docs/engineering/slices/port/owed/flb2-y2.md); the design: [flb2-y-what-moved.md](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-b3-y2/docs/engineering/slices/port/owed/flb2-y-what-moved.md).

## What it does

- **Whom each change may be told to, asked of its owner.** `substrate/norms` (`normChangesSeen`) and `substrate/norm-binding` (`bindingChangesSeen`) answer, of each change in their feeds, whether a call may hear of it: only where it may know of the norm and of all that the change rested on.
- **What an expunged document took with it.** Norms tells once, from its consumer's run: a relation, an override or a known-through record as withdrawn; a norm whose period, copy or basis rested on the document as expunged. The change names the document (`NormChanged.expunged`), one change for each, and counts towards a determination's fall.
- **The mark beside the norm.** `NormShown.changed`, and `norm_reads_otherwise` among `stirred`, are found by going through the changes since the last look, never by comparing two readings. So a change that was undone is told too, and nothing hidden can hide a change or show one.
- **`event_moved` and `flagged`** are told event by event, as the owner of each allows. No move sets `withheld` any more. Why a determination fell is told to whoever sees the finding or the norm.
- **An act settles by name what its member was told, and nothing else.** So a look, another determination in its place, a revised part of the harm and a success in another's place; and so of a norm, a flag, a figure, what moved under a finding, a newer edition and a piece in a newer copy. The rest stays told to others.
- **No day that an expunged document stated stays** in what determinations pins or gathers: ids alone.
- `slice/success-records` asks the same owners for its `flagged`.
- `substrate/time` answers by which documents an event was attested, those gone among them (`eventAttestedOnce`), and by the going of which documents a move was set off (`eventMovesGone`).
- What moved under a finding is what `slice/reevaluation` answers the reader's own call, whether or not a feed told of it: a flag on another team's edition among it. A figure's standing is told by what was said of it that the reader sees (`standingsPlaced` of `substrate/money`, new). A piece is compared with every newer copy of its document, since the newest may be hidden from a reader; the newest that the reader sees now decides, in the order `intake/review` gives at the reading.
- `slice/reevaluation` answers a whole list in one reading (`causesOnEach`), and which causes stood as a finding was first named, whoever may be told of them (`causesStanding`). A side found wrong once more has another id for who sees one side alone too, though nobody closed the one before.
- The words for two codes are in `edge/words`; `app/plane` and `tools/world-actions` hand determinations the handles of `slice/question-reading` and `intake/review`; `substrate/organisations` has one sentence changed.

## How it was checked

`pnpm check` of `slice/determinations`, `slice/reevaluation` and `substrate/norms` passed after the last mends, with `main` (#952) merged in; that of `substrate/time`, `substrate/money`, `substrate/norm-binding` and `slice/success-records` before them. `ci` runs the rest. The key lists are what the canon says.

Four blind readings were made. The first found nine faults (V1 to V7, A1, A2), the second seven, the third four and one older than this branch, the fourth five, none of them a leak. All were real, and all are mended but one, the pins of before this change, below. Those that a reading showed by a run are now cases: whom an expunging is told to (norms); a part revised, a figure, a cause under a finding, a copy, a flag on another team's edition, two documents that go together, a copy that comes late, goes back or is expunged, a hidden copy beside an open one, and a side found wrong before and again (determinations); a success in another's place, also once its event was merged; the day of an expunged paper; and an event moved after a document that also dated it went. That a gone adoption is told once with #940 was shown by a run of its own, which stands in no suite here; its code is merged in now, and the suites pass with it.

**The fourth reading**, of the mends of the third: (1) an older copy that came late was taken for the newest; (2) a look settled a copy that others were told of by a hidden one beside it; (3) a side found wrong again wasn't told to who sees one side; (4) one found wrong before the determination was made was told as new; (5) the cost of a list was bounded by nothing that the contract says. **The mends of the fourth had no fifth.** They go by one table of every kind of cause: what names it, what it is compared with, what settles it, who is told. That a page ends early was shown by a throwaway run.

Shown by reading alone, by no test: the consumer clearing a flag of which nobody is left to be told; a gone adoption counting towards the fall of a breach; the marks in a copy put back; a newer edition of a finding that whoever looks doesn't see; a finding that rests on one that reads weaker still to whoever sees less; several cascades over one event at one instant.

## Contract changes, and who must act

Nobody else must act; the dry run raises no contract notice.

- `substrate/norms`: `NormChanged` gains `expunged` and the deed `expunged` of a norm; `normChangesSeen` is new. `slice/determinations` is brought into step here. The other readers of `normsChangedAfter` go by the ids of norms or by declarations, and take an expunged one in like any other change.
- `substrate/norm-binding`: `bindingChangesSeen` is new.
- `substrate/time`: `eventAttestedOnce` and `eventMovesGone` are new.
- `substrate/money`: `standingsPlaced` is new, and `StandingPlaced`.
- `slice/reevaluation`: `causesOnEach` and `causesStanding` are new; `causesOn` answers as it did.
- `substrate/organisations`: `officesReadFor` says that how an office is read is hidden from nobody.
- `slice/determinations`: a page of `determinations` ends before its limit where one more would have it rest on over 200 findings of ours that the call sees; `NormShown` gains `changed`, which no package makes up; `DeterminationsStart` gains `reading` and `reviewing`, given here by both that start it; a moved day of the act is told as `event_moved` alone. `figureNow`, given what stood, answers as `pin` what this member's look settles; only `slice/success-records` asks for it, and is brought into step here.
- `slice/success-records`: `SuccessShown` says that another in its place settles what its member was told; a table is new.

## Technical decisions (as the text of a harvest map §6 item)

**What moved under a determination is told change by change, by the sight of each change** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243, for his item 891; none of it Bob's words). (1) Each package answers who may hear of a change it made: who may know of all that the telling gives away, the norm and what the change rested on; what is gone is judged by who could see it as it went. (2) The mark says that something about whether the rule applies was changed, never what, and stands though the change turned nothing. *Tradeoff:* a member may look and find nothing different. (3) *Reading* of `fgqh1e` and `a7tmjt`, as item 891 has it since: an act settles, by name, only what its member was told, whichever act and whatever moved; the rest stays for others. *Tradeoff:* a determination may stay marked for one member after another looked. (4) *Reading* of `e2accy`: all that goes with one document is one change towards a fall. A move of an event is part of it only where its owner says that the document's going set it off; where several moves at one instant can't be told apart, each counts; and of the documents that went, each counts once. *Tradeoff:* two that gave an event the same day count as two where one run of the consumer tells of both, and as one where they go one after the other: a look too many may be asked, never one too few. A removal only leaves less known, and never puts a norm out of force. (5) *Reading* of `2fvj3r`: no day is kept that a document may state. *Tradeoff:* the day that the act had at the look isn't known once the act was moved, and then any change of whom the norm binds counts, though something bound it all the while: a look too many may be asked, never one too few. (6) An adoption recorded and withdrawn between two looks is told by itself; one that was gone by a look isn't told of after it. (7) What moved under a finding is asked of its owner in the reader's own call at each read, in one reading for a list, and told by the ids the owner gives. *Tradeoff:* some 15 ms for each question on the machine it was built on; a list of 100 determinations, each on a finding of its own, took 4.8 s, of which 1.5 s for this. So a page ends early once it rests on 200 findings. (8) Which copies of a document are newer, and which is the newest, is asked at each read and kept nowhere, and each copy is told of once. *Tradeoff:* where a source goes back to a copy that was told of and settled, nothing is told anew. *The main tradeoff:* a determination keeps more at each look, and a read where nothing moved asks a little more for each norm; that cost wasn't measured.

## What is left open

- An adoption or an imposition whose document is gone is found by what the look pinned until norm-binding's consumer tells of it in its feed (#940, merged in here), and by that feed from then on.
- Pins and rows from before this change aren't read: no store is installed (item 637 (6)), so no migration is written.

- In `slice/reevaluation`, not changed here: the id of `rests_on_weaker` counts the falls of a strength by the letter that the call reads (`fallNow`), so one fall may have two ids, and one id two falls, for readers who read otherwise (notice `nr5373ct1`). Here such a cause is settled for the one member alone where the whole record doesn't read it so. Until that is mended, such a reader is told of a fall that stood as the determination was made, until they look, and may not be told of a later one that has the number they settled. Neither was seen in a run: no reading found a way to such a letter.
- The contract of `substrate/norms` is at 99,900 bytes of 100,000. Five comments that another sentence of it repeats were taken out for that: at `NORM_ID` (the order of lists), `NormKind` (a contracts source is no kind), `RoleClaim` (a relation outside its ends is refused), `withdrawFact` (what is kept, and that nothing is edited) and `BesideHold` (who holds it). No promise went.

No fault is known in what is changed here but what comes of `nr5373ct1`, said above. No question for Bob.

## Notices

`nr5373ct1` on `slice/reevaluation` stays open: it is about the letter by which a fall is numbered, which nothing here touches.

**Met whole, to close with this pull request:** `nn1h913mj`, `njyba7fef`, `nxh1d8dm8`.

**Passed, and why** (item 533). On the packages changed here, each is on something this branch neither touches nor makes worse:

- `slice/determinations`: `nmv8bna9w` (which ending an escalation had): no ending is touched. `nb2wezbkq` (a kept text stays kept once a later edition is held): which texts are kept is unchanged. `n9xwqhfc7`, and `nnmyv6pjf` on `slice/success-records` (the published form of a finding against an office): no published form is touched.
- `substrate/norm-binding` `nm0cjpkhb` and `substrate/organisations` `nr991nqsq` (what is kept of an expunged document): this branch keeps no more of its words, and no day. The mends are in units of their own.
- `substrate/organisations` `n9451g4j7` (values in a proposed match) and `ndxj3sn5p` (telephone numbers): one sentence of another item is changed there.
- `substrate/time` `n2mvhpshq` (an office's own rule on when a request is received): no due date is touched.
- `app/plane` `nskt0cra0` (consumers not registered): the one line added here registers nothing.

On packages beneath that this branch doesn't change, each stays with its own job:

- What is kept of an expunged document: `nnkv475yw`, `nyf25jxyw`, `n0yvv2abf`, `n3j4w5ps3`, `nbpt7z43f`, `n8zddmx2v`, `npgyc4c6c`, `nh6ngtmtb`.
- A passage taken out of a document that stays, or of a letter sent: `nd40xjwgh`, `npcgem4bx`, `nesz30c95`, `nyvvgkc2t`, `nzqt6b68z`, `n4fh9ga3g`.
- A kept text's words given to the assistant: `n4v6swqf7`, `nmsnp2n9k`, `nec5t75vb`, `nzyzy66w2`, `n9mqv0s0c`, `ng824g28q`, `nbnvd8dr9`, `n07h8sw8j`, `nh2xfqeqs`, `ny5j1sk55`. What is new here gives no document's words.
- Telephone numbers (`vkn739`): `np0cg8nfd`, `n990hegzh`, `nvvxm9m1n`, `n04n9c37c`, `nqtfgkrv0`, `nja4j5qwd`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`, `nwa6p886w`, `n9kde17j9`, `neh36vsrc`, `n5bvm445r`, `n4v1a2xx0`, `ny0rka9bc`.
- A finding against an office as published: `nnp66pceb`, `njtd3tgv7`, `npry4jngr`, `nzpfy7hjd`, `n3fd68j9k`.
- Others: `n81025sf8` and `nnnrew9xp` (closed days in the profiles), `n45k6r0ge` (an archive carried with a case), `nkx9tt3h6` (occurrences of a duty), `n43xr942b` (a case document's access).
- Listed since the last reading: the key by which the marks of removed material are read, in a team's copy (`5871np`): `nfrv3a7h8`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`; and, each on an item of a package beneath that this branch doesn't change: `nxxtarr6c`, `nedtcxjvg` (`kernel/passages`), `nzxggwxxq` (`kernel/provenance`), `ndy655zg6` (`kernel/record-forms`), `nydta7erw` (`intake/capture`), `n9v8469zv` (`slice/case-checks`).
- The texts of `slice/filings`, on which determinations doesn't rest: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.

https://claude.ai/code/session_018BhcecCfEwXP3qA4Usms1a

---
_Generated by [Claude Code](https://claude.ai/code)_
