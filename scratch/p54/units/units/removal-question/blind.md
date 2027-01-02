# Blind reading: how things go for good, and where the answer can be lost (written before design.md was opened)
Read: kernel/store (holds, locks, locked-reader, expunge, transactions), kernel/ops (door, dispatch, declare), the callers of askHold/askHoldOf (about 75 files), withholding, inbox, docket-inbox, review-copies, authority, held-copies. At /home/user/br-b2-joint.

## A. Ways in which something goes for good and a locked copy may stay
A copy is made only in a commit opened inside the work of an asking (`state.asked`, set and cleared in one turn), when the judge said `locked`, or when the asking `follows` and that didn't go for good.
1. **A member's expunging, one asking, one commit**: documents, details, items, looks, members' words, drafts, packets and the rest. By ground confidential a copy stays; by the three others none does.
2. **A member's expunging in several commits of one call**: docket-inbox (first place, then each of the rest), filings, plans, steps, action-dates, counsel-packets, guides, success-records, assistant, project-journal, authority (the stake's copies before and after), withholding's passages (a file that gives way, again and again in a loop).
3. **What such an act leaves for later**, in a table of the package's own (docket-inbox `to_expunge`, success-records `left`, understanding `left_words`, reevaluation `leaving`, contradiction's `goneDue`, steps/citing/sweeps/guides/following `takeLeft*`, withholding's letters). The scheduler does it, a day later or more, with the member's name as `by` but no door.
4. **What follows a removal in another package** (`follows: document`): the record's feed, `whenExpunged`, goneConsumers, `forgetsWords`/`askedToForget`, norm-answers, import-keeping, case-evidence, docket-inbox, review-copies `clearAsWent`. Scheduler, other commits, minutes or days later. `follows` may be a name that isn't the document's (review-copies: the drawing's own name where it isn't told; reevaluation: an id of its own).
5. **A member's removal that no op calls an expunging**: deleteNote, deleteStep (`actRemoving`), clearStanding, a paid address cut (`markPaidResult`, which also takes words away for good), an approved redaction or a copy to which a document gives way. No ground; weight may say `neverUndone: false`. A list made by names or by `neverUndone` alone misses these.
6. **The program alone**: discarded knocks cleared after their days, standing questions' upkeep, calendar's untold, the assistant's forgetting of runs, captures that lapse. No door, no member; it needs a stated answer.
7. **Files**: `fileGoes` in the commit of the removal; the bytes later. A file is in the copy only by its removal's line.
8. **Never a copy**: destroyLockedCopy; grounds that destroy; what was published and deleted for cause; a purge; rows deleted with no asking.

## B. Where the answer can go wrong
1. **Not kept because no hold stood then.** An act goes with no hold; its follow-on comes after a hold was placed. `wentForGood` is false (WENT is written only where a hold stood), so the follow-on is LOCKED with ids [document]. The answer must be kept at every removal, hold or none, or that copy goes in. To keep it always is also what keeps the table from telling of a hold.
2. **Ids are no key for it.** Over a project, the id is the project: a yes for one note would cover all that is removed of it. Over the whole store there are no ids at all. So: by commit, and by id only from a document's own removal to what `follows` it.
3. **Several answers on one id**: a passage first with no, the document later with yes, or a stop and a second try with another answer. Any yes or "I don't know" must win over no; an absent one never overwrites.
4. **The second commit of one call** (A2) and **the loop after a stop** (A3): the later part has neither ctx nor door. The package's own row must carry the answer, or the store must be able to find it by what the row has (`by`+ids don't suffice: two acts of one member).
5. **A package's own row with the answer leaves in the team's copy** (to_expunge is exported or not by its class). A yes on a thing's id, in clear, tells who knows a source. It must be in a table that never leaves; and a copy put back then has none: what its follow-on says must be "not known", which stays out.
6. **Two calls at once**: nothing may hang on the store or the kernel as one current value across an await. Per ctx (WeakMap), by argument, or AsyncLocalStorage.
7. **AsyncLocalStorage**: kept across await, timers, transactionSync (which is synchronous). Lost or wrong where one call resumes another's thunk (a shared promise or queue): I found none in the removal paths; the scheduler's `arm` from a call only sets the alarm. A call may run `heal` after its answer, outside the door. An alarm starts with none. Program code begun inside a member's call and still going (a promise not awaited, `moment` microtasks) inherits that member's answer: harmless only if it removes nothing. Needs nodejs_compat (the plane has it; each test worker of a package that binds ops or the store must too).
8. **An op that calls another's op** (`call`): the inner one must neither ask again nor refuse for lack of it; the same ctx goes through.
9. **No answer came**: an old page, another client, a script. It is to be refused before anything is looked up, in the same words hold or not, and before the password is judged or after, always the same. If it is not refused, the store must keep "not asked" apart from no, and treat it as staying out.
10. **Never asked** (before the change) is another thing than "I don't know": Bob was told that what was removed before isn't asked about. It goes in as now.
11. **One question, many things** (places, a set of items): one answer covers all.
12. **A false or mistaken answer can't be mended**: second try answers nothing_there.
13. **A note with a yes stays out whole and nobody can hand it over** in a member's own file ("anything else: nobody"). The members' own file does not widen.

## C. To whom it could be told, or tell of a hold
1. `TOLD`/`removedWhileHeld`, which goes to who placed the hold and to administrators; tombstones; each package's own "under hold" feed; receipts; logs: none may carry the answer.
2. The file: a line that says "a member said" or a count of its own tells that a source is concerned. It must be in the one count `stayedOut`. A removal with a document's id and its follow-ons count as one.
3. Any count, paging position or number given to a caller that grows only where a copy stood.
4. A refusal only under a hold, or a hint at the question ("a locked copy may stay") shown only then.
5. An answer kept only where a copy was made: its presence tells. And the time of its clearing.
6. The screen's memory, its address, a draft kept in the browser; the AI's sight of the arguments.
7. Who may read: the one locked reader alone; and a complete copy never holds it.
8. The sentence beside the question may not promise that it is kept "only if" nor that nobody will ever know; and may not say that a copy is kept.

## D. LockedRemoval
`by`, `ground`, `rows` are read by nothing in slice/held-copies/src (by grep); `project`, `ids`, `files`, `at`, `removal` are. Only kernel/store's own cases read the others. Landing S (claude/sm-b35-s) has the type and the store's cases, and no other reader.
