# Left by the builder of b18-packets

## To run (by the last reader, once)
- `pnpm check packages/slice/counsel-packets` (free-words.test.ts passed by `pnpm once` after the third reader's mend (d9502293f3), its four cases; words.cases.ts and packets.cases.ts were walked by hand, not run)
- `pnpm check packages/slice/assistant` (own-reason.test.ts passed; telling.cases.ts changed, not run)
- `pnpm check packages/app/plane` (one row of src/tools.ts; `startCounselPackets` takes the scheduler; types pass)

## Not built: nzwg3fyp6 (slice/counsel-packets, src/stood.ts `partsOfNorm`)
It needs, from joint 39 on main: `endOn` of `substrate/norms`, called as `endOn(norms, ctx, { norm, path: null, date, uncounted: new Set() })`, for `ended` and for a new part "moved". Then:
- the part is there only where something moved: `...(moved === null ? [] : [partOf("moved", moved, by)])`, or every older packet reads as moved;
- `by`: the document that the relation cites, the norm at its other end and the documents of its event, `null` where it can't be read;
- `path: null` also answers for a part that was renumbered and for a move that only may have come: both count;
- a packet about a law with no stated start that had ended before reads as moved once: say it in the pull request;
- cases in test/moved-law.test.ts, as section 8, case 6 of paper.md; look which world starts substrate/law, and whether pnpm-lock.yaml changes.

## For whoever joins
app/plane src/tools.ts (the row of `proposeTheory`, and its import) and docs/engineering/slices/port/owed/b16-why.md ("slice/counsel-packets" struck from "Owes") conflict with joint 39, joint 40 and the br-words branches: add these lines alone. None of those branches touches either package.

## Judge first
- shortened.md, its third part: it goes past finding 6 of paper-read.md, into some ten comments outside the head and the seam, since those two alone came to about 101,000 bytes with every claim kept.
- src/remove.ts `removeAis`: an act that leaves an AI's words under a hold answers `expunged: true` (ruling 3 of pr.md). The consumer of src/leaving.ts removes them after. Read: see read-1.md and read-2.md.
