# Findings on claude/sf-subjects (583f7d66c), written before the builder's account was read

V1 (defect) packages/ui/subjects/src/due-date.ts:470 with 428-429 and 233. Taking back the only quotation of a duty: the row that stays says for ever "words that are still being read".
  The gone row says `statusSaid(gone.status, statuses)`; `askBeside` asks for the statuses only where `reported.length > 0`, so after the re-read `besideOf(view, STATUSES)` is undefined, and `statusSaid` tells undefined as waiting (`screen.subject.status-waiting`). Nothing is being read. Probe: check/probe.ts, "only one taken back".
  Breaks 9yzbj1 (what can't be read is said so) and the package's rule 6 (waiting is never said of what isn't asked).

V2 (defect) packages/ui/subjects/src/followed.ts:49-78 and 88-92. The reason is lost as soon as a newer look has no FOLLOW_UNREAD code, though it brought nothing.
  `reasonOf` takes any look for which `whyUnread` is null as one that reached the source, and drops all older ones. But `null` also stands for `waiting` (bytes not settled) and `not_sent` for any reason but a closed address. `Follow.failing` counts settled readings only (following-build.md, T6), so while a new reading waits for its safety check, or a body's next reading is under way, the count is still told and its known reason isn't: `waiting, unreachable x3` and `not_sent unattended_paused, unreachable x3` both give "Undetermined, because its last looks can't be read, or don't say why". Both probed.
  Also `not_sent` with `browser_unread` (an OrderCode of intake/fetch, and a FollowUnreadCode with words) is given no reason.
  Breaks mz962p (with the reason) and 8ghvb1/9yzbj1 (undetermined said of what is known); the task's (a), "with the reason in words, as FOLLOW_UNREAD gives them".

V3 (gap; from the contracts, not run; noted from the reading of the contracts, written down after the account was opened) packages/ui/subjects/src/due-date.ts:520-528. Where the places no longer list the status of ANOTHER answer quoted on the duty, taking this one back is refused.
  `revise_obligation` checks the whole again as at its declaration, and refuses `status_unknown` for "a reported status not in the vocabulary"; its contract exempts earlier passages and matters alone, not statuses. The list sent still holds the old one, so the member can't take back the wrong quotation until the sound old one is taken back too. Nothing says so on the page, in the account or in a notice.

From the account
A1 (gap) packages/ui/subjects/src/followed.ts:34-39, decision 2. The reason is looked for in the latest 20 looks alone, and `next` is dropped. `failing.times` and `heldBack` are counts of any length and a reading may have many looks: one reading refused by the source, then 20 looks held back by our pacing, tells "undetermined" for the source's reason, though the record has it. Breaks mz962p; the words then say that the looks "can't be read, or don't say why", when the older ones weren't asked for.
