# b27-removed: stopped before building, since a claim of the paper is untrue

**The claim.** "it can't tell an open paper from one whose limits are gone", so a new column in `REMOVED` and its migration are needed, and "nothing smaller serves". The same in its "Read".

**The code.** `expungedSeen(hold, ctx, bundle)` of `kernel/record` (contract.ts:936 to 944; src/expunge.ts:235 to 239), on main since 27 December (6edd5ba1f), answers exactly this: the instant a document went, only to a call that could see it as it went, by the limits it had then and the call's sight now; otherwise `null`, as for one never held.
- Open and limited are told apart from purged by the deletion record, which a purge clears (src/tombstones.ts, `expungedIn`); then by `visible` with the limits (src/rows.ts:405), the same judgement as `sawRemoved`, `keptAway` included.
- A document goes by `deleteBundle` and `expungeHistory` "every" (intake/capture, src/forgetting.ts:53 to 55), so each removal leaves that record.
- Proved already: kernel/record test/workers/expunge.cases.ts:694 to 736, open, limited in and out, kept away, released, purged, deleted only, in part, standing; and the same in a copy put back.
- True as the paper says: `wholeRestriction`'s `null` tells nothing; no op answers a member; `REMOVED` has by whom, when, ground and `passage`; the inbox tells by whom, when and the kind of ground.

**What changes in the drawing (recommended).**
- No column, no migration, no reading of our own. `removal_told` is: a member's session, else `not_a_session`; `expungedSeen` is `null`, else the row of `REMOVED` with `passage = 0` -> `document_unknown`; else `{ document, by, at, ground: its kind }`.
- A row from before then answers truthfully to whoever could see the paper, and not to nobody: the one thing in the prompt that this changes. Nobody is told more than they could see.
- A hold isn't told: nothing of `REMOVED.hold` goes out. Of an order or a demand the kind alone goes out, as in the inbox.
- A removal is never undone; the same bytes brought in again are another document.
- Who is told, what is told, the one refusal, the page and the question stay as the paper has them. The new joiner the paper weighs is unchanged.

**Left to do once the coordinator says yes:** the op (declare.ts, start.ts, contract.ts, one reading), `ui/document` after a refused `held_document`, `ui/question` (src/parts.ts:97), edge/words, its small test file, the owed page's new lines. No binding in app/plane looked needed by my search for its sibling ops; not checked further.

**To run:** nothing for what is pushed (comments alone).
