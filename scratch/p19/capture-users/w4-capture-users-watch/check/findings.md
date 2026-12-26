# Blind findings, w4-capture-users-watch (10f38dfc9). By reading alone; no test run.

V1 | defect | packages/slice/operations/src/sweeping.ts:78 (conditionsOf, :101-103)
UNHAD holds "indeterminate" whatever its `why`. A listing page whose look ended {indeterminate, capture_stopped} (or browser_stopped) raises the sweep condition `pages_unreachable`, an item to members (items.ts, conditions) worded "Some of its pages could not be reached." with that address. `held_back`, the other fact of the team's copy, is left out of UNHAD; the row of failures in running.ts was mended with isOwnStop, this reader was not.
Source: canon 9vj5qy; phyj1j ("a listing page unreachable"); contract CannotTell.CaptureStopped ("says nothing of the source").

V2 | gap | packages/slice/following/src/counting.ts:47,67 with src/items.ts:684-731 (unreadBy) and src/looks.ts:145-171 (reachedBy)
A follow whose every reading ends capture_stopped is `silent`: `failing` null, no FOLLOW_UNREAD item; read_ms moves at each turn, so it's never overdue, and running says it runs. Nothing in the list of follows says it isn't being read, or why. Until this change capture_stopped would have fallen to the default (`not_taken`) and been told, wrongly worded. browser_stopped has the same hole already.
Source: canon mz962p.

V3 | gap | packages/slice/operations/src/judging.ts:200-204 (quietness); contract.ts:740-751 (QUIET_LOOKS)
A look that ended in a stop of our own resets the count of quiet looks, as an answer of the source does, while one held back by pacing leaves it. So a source that earned monthly looks goes back to daily or weekly because our copy stopped. The comment of QUIET_LOOKS lists "a look that could not tell" among the resets and canon 79x0sj says "undetermined", so the letter allows it; but the new CannotTell comment says a stop says nothing of the source. The two promises differ and none says which holds. browser_stopped alike.
Source: canon 9vj5qy, fyjjkw; contract CaptureStopped against QUIET_LOOKS.

V4 | gap | packages/slice/operations/src/fetching.ts:120-121; packages/slice/following/src/fetching.ts:121-122; effect at operations/src/judging.ts:298
`application_shell` with `reason: "browser_stopped"` (capture's `unrendered`, advance.ts:945) is told as `not_rendered`, `reason` being unread. In operations that writes `unwatchable` on the document for everyone and counts as reached; in following it is `unread`, told as shell_only. So a browser of ours that stopped is still taken as the source's answer on this path. The contract's `not_rendered` ("none could render it") can be read to cover it; the comment of BrowserStopped says nothing is then written on the document. Older than this change.
Source: canon 9vj5qy; contract CannotTell.BrowserStopped.

V5 | standard | packages/slice/following/contract.ts:1914-1918 (followsResting); packages/slice/following/CLAUDE.md:35; packages/slice/operations/contract.ts:2034-2035 (actsResting)
Comments still name the old owner: "the reader by which `intake/capture` tells", "`CaptureStart.resting`", "to capture's `registerRestingReader`", "the reader `intake/capture` asks". The change moved the forgetters' half to withholding (startFollowing now says "gives withholding `followsResting`" and `WithholdingStart.forgetters`), so the contract contradicts itself.
Source: canon xh1y8s; owed page of w4-capture-contracts (registerRestingReader is withholding's).

V6 | standard | packages/intake/gathering/CLAUDE.md:29
The list of what the contract passes on names `BrowserStopped` and not the new `CaptureStopped`.
Source: the package's own CLAUDE.md, "The contract".

Looked at and in order: each call of a function of gathering, review and withholding in both packages and their worlds has its own handle, none is unused; the two contracts of capture promise no more than main does; the cut of a paid address refused arms nothing, done arms after the commit, taken back needs none; the archive worker absent is left out, bound and failing is unhealthy, and its absence stops no start; looks, a second address, a run's rows of failures, a removal's wait; registers, import and the screens read no such code but through edge/words.
