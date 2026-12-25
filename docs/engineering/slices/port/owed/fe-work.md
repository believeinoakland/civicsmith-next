# The id of a request, drawn before it is asked for

`kernel/work` gives a request's id first (`newRequestId`), so that a package keeps its row by it before it asks, and a stop in between leaves no request without its row. This mends `n2xa5vkyr`.

## Must act

- `kernel/work` `newRequestId`, `askForWork` -> `intake/interpretation`: in `askForReading`, draw the id, keep the row in a transaction, then ask with it, and take the row back where asking is refused; the comments of `askForReading` and `ReadingProposed` get back the promise that they narrowed.
- `kernel/work` `newRequestId`, `askForWork` -> `slice/registers`: the same in `askForRegisters`, when wave 9 writes it: draw the id, keep the row of who asked, then ask with it, and take the row back where asking is refused.
- `kernel/work` `newRequestId`, `askForWork` -> `slice/plans`: the row of a run at a reply is kept by an id drawn first; `cutShort` (slice-plan-replies.ts) has a request that may be `null`, and whoever builds it sees whether that is still needed.
- `kernel/work` * -> none: what else changed only says that an id may be drawn first, and the other calls stand as they are.
