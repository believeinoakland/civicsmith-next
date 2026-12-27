# Second blind read of claude/sm-b3-y2

Ann sees everything, bo not what is limited to DUES. "Run" is by a throwaway case in `slice/determinations`, removed since. Written before pull request 941 and `flb2-y2.md` were read.

## 1. A norm's change by a hidden document is told to who can't see that document (run)
`packages/substrate/norms/src/changes-seen.ts:21-27`; the words of `normChangesSeen` in `packages/substrate/norms/contract.ts` ("of a norm's, whoever sees the norm").
- A policy's period rests on paper D; both are limited to DUES. The owner releases the policy (`releasePolicy`). `releaseNorm` opens the norm's bundle alone, so D stays hidden, and bo's reads leave the period out (`boundSeen`).
- Ann determines "compliant". Bo reads `undetermined`/`benchmark`, `changed: false`, nothing stirred.
- Ann expunges D and the round runs. Bo reads exactly the same, but now `changed: true` and `norm_reads_otherwise`. Only a hidden thing moved.
- Breaks `8vc2p7`, `m3nb22`, and `fgqh1e` ("whoever may see the change").
- Mend: for `did = 'expunged'`, answer `seen` only where the call sees, or saw as it went (`sees.document`), one of the documents in the row's `expunged`. With several documents in one row, one seen is enough. Say so in the contract. The row for `superseded` already has such a rule.

## 2. Revising a part of the harm clears what others were told under its flag (run)
`packages/slice/determinations/src/recording.ts`, `runRevise`: `clearFlag(eyes, tx, part.consequence, made.act)`.
- A part follows by question Q. Ann cites a paper limited to DUES on Q. Ann reads `flagged`, bo nothing.
- Bo revises the part, still naming Q. Ann then reads nothing. The new part keeps nothing of it, and the old part's flag is gone.
- `supersede` carries this over (`leftUnderFlag`), and `reevaluate` settles by name; this third act does neither. Breaks "a look settles only what that member was shown" (891 (3) as amended) and `a7tmjt`.
- Mend: in `runRevise` pin `leftUnderFlag(eyes, whole, part.consequence, names of the new part)` with `makeConsequence`.

## 3. A look settles a figure's move that the member was not told of (run); by reading also a finding's, an edition's and a piece's
`packages/slice/determinations/src/determining.ts`, `runReevaluate` (figure pins, `stoodNow`, `keptAnew`, `copiesAtLook`).
- A part is computed from a money fact limited to DUES; Ann withdraws the fact. Ann reads `figure_moved`, bo nothing. Bo looks. Ann reads nothing.
- By reading, the same for `finding_reopened` where bo sees the question and not the cause (`causesOn` in his call; the question's mark is pinned anew), `newer_edition` of a finding he doesn't see (`pinAnew`), and `piece_moved` by a copy he doesn't see (every compared copy is pinned).
- The contract of `reevaluate` says first "It settles what this member was told had stirred", and then keeps only norms and flags for others. The first sentence is not true.
- Mend: keep for each such pin the older one where the whole record was told that it moved and these eyes were not. Or, if that is left for later, say in the contract that these four are settled for all, and raise it.

## 4. The day an expunged document stated stays in determinations (run)
`packages/slice/determinations/src/moves.ts`, `said` and `through`, kept in `MOVED` by `gather`.
- Ann records that a norm was known through 2025-01-02, from paper P. A look or a round keeps `through NRF-... 2025-01-02`. P is expunged. Norms blanks its own `through`, saying that the day was read from the passage (`expunged.ts`, `without`). The row in `moved` stays for good, in clear, and nothing removes it.
- New in this change. Breaks `2fvj3r`, `2tmbhk`, `d5kpaf`.
- Mend: when `gather` takes in the withdrawal that names an expunged document, remove that record's `through` row. `knownMoved` then falls back to "any day" (`lastDay`), which may count one change more. To avoid that, keep only whether it reached the act's day.

## 5. Two changes are counted as one, and a determination that should fall stands (run)
`packages/slice/determinations/src/standing.ts:147-188`, `eachChange`, `movedBy`.
- A norm starts at event E and its end rests on paper D. D also attests E, but a testimony of the same day governs. "Compliant" is determined. D is expunged: E's day does not move, the norm changed once. Later E is openly moved from 2001 to 2002.
- Read: `live`. The control, where D doesn't attest E: `undetermined`, `norm_moved`. The code takes E's first move after the deletion for the removal, though the removal moved nothing of E.
- Breaks `e2accy` ("changed more than once since").
- Beside it (read, no wrong count found): "first" is `Math.min` over positions of the record's cascades, which are a keyed permutation (`hidePosition`), in no order, as the package's own CLAUDE.md says. It must go by `at`.
- Mend: merge only a move that the removal itself set off. Time tells of it when it takes the deletion in, so time would have to say which document a move went with; without that, count both.

## 6. A pin made before this change makes every read throw (run)
`packages/slice/determinations/src/changed.ts:200`, `pin.grounds`.
- Take `grounds` out of a norm's pin, as `main` writes it, and `readDetermination` throws `Cannot read properties of undefined (reading 'grounds')`. By reading, so do the list, every look at it and the consumer's round. `stood` is exported, so a copy put back has such pins too.
- By reading, an old cascade has no row of whom it is told to, so `clearSpent` clears such a flag with nobody told.
- The notice `nn1h913mj` (7) names this very fault of an earlier mend. Item 637 (6) says that no store is installed, which may make it acceptable; then it should be said.
- Mend: read a missing `grounds` as none (`{ grounds: [], steps: [] }`).

## Looked at and found right
- Open and hidden adoptions, incorporations and overrides, each by itself; moved and back; leftovers by name through a look and through `supersede`; `withheld` set by no move; the success record's `flagged`; `markOf` without `changed`; one `withdrawn` for each fact that went, told once by the mark on the document.
- `changed` and `norm_reads_otherwise` come only from the owners' answers; nothing compares two readings.
- `text_versions`, a plain digest of the held text, is nulled when its document goes. Item 925 is not on `main`, so its words were not checked.
- `DeterminationSeen` changes when only something hidden changes, and a look may be refused for it. The contract says so already on `main`; not counted.

# After reading the description of 941

Its tradeoffs and open points, judged by the contract:
- **(1), who may hear.** Fails for a norm that an expunging moved: finding 1.
- **(3), "a look settles only what its member was told; the rest stays for others".** Not so for figures, findings, editions and pieces (finding 3), nor where a part of the harm is revised (finding 2). Neither is said in the description.
- **(4), one document, one change.** The limit it states is "where the document gave the event no day". Finding 5 is wider: the document gave the event the same day and didn't govern it. It also goes against the principle stated in (5), "a look too many may be asked, never one too few": here one too few is asked. `e2accy` has no such exception.
- **"This branch keeps no more of its words".** Not so for the day a known-through record took from the document: finding 4.
- **No migration for old pins.** In line with item 637 (6), so finding 6 weighs little. It stands only while nothing is installed.
- **(2), (5), (6)** and the offices: they hold by the contract.
- **"From then on it is told by the feed alone, and nothing here has to change"** (once #940 joins). Fails: finding 7.

## 7. Once #940 joins, a gone adoption is told twice (read)
`packages/slice/determinations/src/changed.ts:83-96` (`goneOf`) and `:72` (`bindings` found by norm and body, whatever the fact).
- The document of an adoption is deleted. Before the consumer's round, bo reads `changed` (as `gone`) and looks, which settles it. The round then has norm-binding tell `withdrawn`, at a place after his look. It is found by the norm and the office, so `changed` stands again, for the same removal. It also counts again towards the fall.
- The window is short: from the deletion to the next firing. Until #940 joins nothing tells it, so it can't happen on this branch by itself.
- Mend: at a look, pin the names of the facts settled as `gone`, and pass over a later `withdrawn` of one of them.
