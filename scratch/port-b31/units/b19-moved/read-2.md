# Second reading of claude/sm-b19-moved, 31 December 2026

SOUND with the mend below. Worked out from the code before read-1.md was opened.

## What each part turns on, held against `by`
How it stood is kept with a sight of the whole record; the reader's sight is a part of that. So a false "changed" needs something hidden that the kept answer turned on and `by` doesn't name.

| Turns on | Where | In `by` |
|---|---|---|
| the relation: both norms, its cited paper, its event | `relationSeen` | yes: `from.norm`, `cites.document`, the event's documents (`to` is the pinned law) |
| the relation's own withdrawal | `notWithdrawn` | hidden from nobody; a true change |
| the event's day, that it was put off or canceled | `whenOf`, `dateGiven`, `statusSeen` | yes: every document of its attestations (`citesOf`), statuses too |
| the stated end, its paper or event | `boundSeen` | yes, for "ended"; for an act it counts for nothing, but where both go by one event, which is named |
| another act on the law | `relationEnds` | counts for nothing, so needs no name |
| a portion | `reachOf` | the relation's own path; read of no portion's row |
| the vote or start of the acting law | `enactedAt` | yes since c9d03ebf5c (`beginningOf`) |
| a reversal: relation, later event, its day, whether that was canceled | `ofEvents` | yes: `back.documents` and the later event's documents |
| a reversal of the reversing vote's version (`after`) | `endTakenBack` | yes: it is one of `takenBack`'s own, and `next` is named |
| the next version, its first day (`until`), the version between (`link`) | `endTakenBack` | yes since c9d03ebf5c |
| the versions by which that next one is reached | `othersOf`, `successorOf` | **no: mended (finding 1)** |
| an override | `overridesSeen` | not asked by `endOn`; `takenBack` lists what undid one, so `by` names more than it needs |
| "superseded" | `successorOf` | yes: the next version; a hidden one reads unchanged |
| "text" | `heldSeen` | yes: the document |

Whoever sees all of `by` has the answer that was kept, so they read every later change that they can see.

## Findings
1. **Item 11 of read-1.md is real: mended, with a case.** A policy's end is taken back by a vote that also enacted its third version; the second is restricted. Whoever can't see the second doesn't reach the third (`othersOf` goes step by step; one key of an instrument would find it, but a citation that no profile reads gives none), so to them the end is undone: "changed" at once, with all of the old `by` open to them. Now every version from the law up to `next` is in `by`. `link` needs nothing more: it comes just before `next`.
2. **c9d03ebf5c is right, line by line.** An enactment that is a passage, not an event, turns nothing (`enactedAt` skips it), so its being left out is right. Its case by hand: the first half reads "ended" for Bo against nothing kept, the second "undone" against "ended" kept; each is told without the mend and not with it.
3. **`by` names too much, never too little (not mended).** `undone` is all that was taken back of the law, so somebody kept from what bears on another end, on the law's own enactment or on an override isn't told of this one either. That is silence, not a leak. pr.md, ruling 5, didn't say so; now it does.

Not looked at: an event whose attestation moved to another event by a split, for the day it was put off from.

Runs: types of the package; moved-law.test.ts once, passed (5 cases). No needless run. The package's suite is still to run (left.md). No notice-11.md: it is mended.
