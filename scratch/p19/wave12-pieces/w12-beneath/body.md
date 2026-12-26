`watchInvestigation` of `slice/operations` now keeps the watch of a source that the caller may not see. Such a source keeps the watch that stands for it, gets none where none does, and is answered `document_unknown` either way, as an id that isn't held is. Before this, a member who sees less stopped the watch of a source that the investigation still names. A source named no longer has its watch stopped as before, seen or not. It is the one promise that `slice/projects` needs beneath it for `nbp0kcj25` (C8), in wave 12 of the splits (harvest map §6 items 525, 528, 529 and 674).

- Code: `src/watching.ts` (`fitAddress`, `keyWithoutSight`) and `src/resting.ts` (`named`).
- What is owed: [`w12-beneath.md`](docs/engineering/slices/port/owed/w12-beneath.md).

## How it was checked

- One new case in `test/workers/resting.cases.ts`, with a caller kept away from another project; it fails with the old source.
- `pnpm check packages/slice/operations` passed whole with the code as it is here. One paragraph of comment was re-wrapped and slightly reworded after it.
- A check by somebody else raised two points: what a kept watch can still show, which the contract now says and `q82mhe2b5` asks; and the flaw `nhwrm78za`, below.
- `origin/main` merged in without a conflict. Main had changed nothing in `slice/operations`, so no package was run again; `ci` runs the rest. `canon package-keys --check` passes.

## Contract changes, and who must act

Nobody: the merge raises no contract notice.

- `slice/operations` `watchInvestigation`: its comment alone, two paragraphs on a source the caller may not see. `slice/projects`, for which it is said, has no code yet, and its paper counts on this.
- `slice/operations` `InvestigationSource`: its comment alone; `document_unknown` never says whether a watch stands. `edge/words`, `ui/document` and `ui/intake` read the codes, which are the same.

## Technical decisions, as the text of a harvest map §6 item

**What becomes of an investigation's source that the member may not see** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; a reading marked, and none of it Bob's words). In `slice/operations`' `watchInvestigation`, for `nbp0kcj25`. (1) Such a source keeps the watch it has, gets none where it has none, and is answered `document_unknown` either way. *Tradeoff:* the caller isn't told that a source out of their sight goes unwatched, only that it is unknown. (2) *Reading* of `8gg67j` and `m3nb22`: where the project's one watch of the address is judged against another document, which the member does see, they see it go on, and can tell that something withheld is still named there. *Tradeoff:* that inference, in a rare case; stopping the watch would let who sees less end another's watching. Asked of Bob as `q82mhe2b5`. (3) A source limited to projects this is none of keeps no watch, whoever calls, so what stands doesn't depend on the caller, and no watch left standing tells of something confidential to another project. (4) One judgment of an address (public, not closed, not limited away) serves with sight and without. *Tradeoff:* one more read for each source out of sight. (5) What a kept watch tells is as for any: `watches`, its looks and its items go by the sight of the document it is judged against, and `newsAfter` applies none. Nothing to fold.

## Left open

- `q82mhe2b5`, on `8gg67j`: whether Bob agrees that the watch goes on in the case of (2). Decided so while he is away.

## Notices

No contract or requirement notice is met here. `nbp0kcj25` is on `slice/projects`, whose code will use this promise; it stays open.

**A known flaw on this package, there before this branch, found here and not mended: `nhwrm78za`** (`watchDocument`). A project's one watch of an address may be judged against a document that a member kept away from another project can't see. Where that member asks for another document at that address, which they do see, `watchDocument` tells the hidden document's id and who is behind the watch, or throws where the watch stands for an investigation; and `watchInvestigation` answers the id of a watch they can't read.
- The branch changes neither `watchDocument` nor what `watchInvestigation` answers for a document the caller sees.
- It does leave such a watch standing in one more case: after a call by that same member, which would have stopped it before. Nothing on `main` calls `watchInvestigation` yet, so none can arise from that until `slice/projects` is written; the flaw is best mended before then.
- It can't be mended at once: it needs a choice of what such a watch says of itself, and a way in `slice/standing-acts` to change an act that the caller can't see.

**Landed past (item 533),** on packages that this branch only uses, and of whose code it changes none:
- `intake/file-safety` `n3dq9nmbv`: a file that a tool couldn't be given at its weekly scan.
- `slice/standing-acts` `nmdg8vjsh`: `72kdx3` now says what becomes of a link that Civicsmith wrote to a limited document; the branch writes and removes no link.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
