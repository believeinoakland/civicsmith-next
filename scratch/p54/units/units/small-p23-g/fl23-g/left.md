# fl23-g: what is left (land worker 9c3d8d5f)

Pull request 935, a DRAFT, head a120f79a9 on claude/sm-23-g; main merged in once, no conflict. Not merged, no auto-merge.

## It waits for two faults, each in a package this unit doesn't change
1. `kernel/provenance`, `nzqt6b68z`: tell apart a home whose file gave way. Seen in the code: `bytesCheck` (src/checks.ts) asks for every REGISTER row of the document; `stillNamed` (src/expunge.ts) and `keepRemovals` (src/removals.ts) count such a home too. It must go on refusing a second home. Then `replaceFile` of `intake/capture` (src/giving-way.ts) has to tell provenance. The comment on `Redacted.madeBy` too.
2. `kernel/passages`, `nyvvgkc2t`: `whenExpunged` (src/expunged.ts) reads only `gated_deletion` cascades. `replaceFile` sets off `source_status` on the letter. Needed: the ground and member of the act followed (`replaceOriginal` has `follows`, the record tells it to nobody yet), and a way for its users (norms, judgments, time, contracts, calendar) to remove what was read out of the old file and not of the copy. That is a design, not a line.

## Mended by this worker (unchecked by a blind checker)
Commits after ddc0deb9e: `goes: "document" | "file"` on `forgetReviewed` and `forgetGathered`; `removePassage` asks both for every document; no running digest kept in a finished upload's row; sweeps reads `goes`. Tests added in the five packages' own cases, all passed; edge/words and app/plane passed after the merge.

## When the two are mended
Merge main, take the two faults out of the description and of docs/engineering/slices/port/owed/fl23-g.md, mark 935 ready, run `canon notices --below` again. Close: nesz30c95 nd40xjwgh npcgem4bx nrpkym3q3 (met); n66ak3ejb njc48gssz n46eb42qz (ask nothing). Passed by, untouched: n07h8sw8j, nskt0cra0. `n4fh9ga3g` stays for slice/action.
933 (w14-action-dates) shares only compose.ts and unmet-types.ts: it holds nobody.
