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
- The words for two codes are in `edge/words`; `app/plane` and `tools/world-actions` hand determinations the handle of `slice/question-reading`; `substrate/organisations` has one sentence changed.

## How it was checked

`pnpm check` of `substrate/time`, `substrate/norms`, `substrate/norm-binding`, `slice/determinations` and `slice/success-records` passed with `main` merged in. `ci` runs the rest. The key lists are what the canon says.

Two blind readings: the first found nine faults (V1 to V7, A1, A2), the second seven. All were real, and all are mended but one, the pins of before this change, below. Those that the second showed by a run are now cases: whom an expunging is told to (norms); a part revised, a figure, a cause under a finding and a copy (determinations); a success in another's place; the day of an expunged paper; and an event moved after a document that also dated it went. That a gone adoption is told once was shown by a run with #940 merged in, which stands in no suite here. The mends of the second reading had no third.

Shown by reading alone, by no test: the consumer clearing a flag of which nobody is left to be told; a gone adoption counting towards the fall of a breach; the marks in a copy put back; a newer edition of a finding that whoever looks doesn't see; a cause told under another code to whoever sees one side of a conflict.

## Contract changes, and who must act

Nobody else must act; the dry run raises no contract notice.

- `substrate/norms`: `NormChanged` gains `expunged` and the deed `expunged` of a norm; `normChangesSeen` is new. `slice/determinations` is brought into step here. The other readers of `normsChangedAfter` go by the ids of norms or by declarations, and take an expunged one in like any other change.
- `substrate/norm-binding`: `bindingChangesSeen` is new.
- `substrate/time`: `eventAttestedOnce` and `eventMovesGone` are new.
- `substrate/organisations`: `officesReadFor` says that how an office is read is hidden from nobody.
- `slice/determinations`: `NormShown` gains `changed`, which no package makes up; `DeterminationsStart` gains `reading`, given here by both that start it; a moved day of the act is told as `event_moved` alone. `figureNow`, given what stood, answers as `pin` what this member's look settles; only `slice/success-records` asks for it, and is brought into step here.
- `slice/success-records`: `SuccessShown` says that another in its place settles what its member was told; a table is new.

## Technical decisions (as the text of a harvest map §6 item)

**What moved under a determination is told change by change, by the sight of each change** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243, for his item 891; none of it Bob's words). (1) Each package answers who may hear of a change it made: who may know of all that the telling gives away, the norm and what the change rested on; what is gone is judged by who could see it as it went. (2) The mark says that something about whether the rule applies was changed, never what, and stands though the change turned nothing. *Tradeoff:* a member may look and find nothing different. (3) *Reading* of `fgqh1e` and `a7tmjt`, as item 891 has it since: an act settles, by name, only what its member was told, whichever act and whatever moved; the rest stays for others. *Tradeoff:* a determination may stay marked for one member after another looked. (4) *Reading* of `e2accy`: all that goes with one document is one change towards a fall. A move of an event is part of it only where its owner says that the document's going set it off; where several moves at one instant can't be told apart, and where two documents went, each counts. A removal only leaves less known, and never puts a norm out of force. (5) *Reading* of `2fvj3r`: no day is kept that a document may state. *Tradeoff:* the day that the act had at the look isn't known once the act was moved, and then any change of whom the norm binds counts, though something bound it all the while: a look too many may be asked, never one too few. (6) An adoption recorded and withdrawn between two looks is told by itself; one that was gone by a look isn't told of after it. *The main tradeoff:* a determination keeps more at each look, and a read where nothing moved asks a little more for each norm; the cost wasn't measured.

## What is left open

- An adoption or an imposition whose document is gone is found by what the look pinned, until `substrate/norm-binding` tells of it in its feed (#940). This holds with #940 or without it: the two were merged as a trial (069cf3eaa), with no conflict, and the cases of how a determination stands passed. Whoever merges second has nothing to do.
- Pins and rows from before this change aren't read: no store is installed (item 637 (6)), so no migration is written.

No known fault. No question for Bob.

## Notices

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
- The texts of `slice/filings`, on which determinations doesn't rest: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
