# P2: eb10d5168a read by a fresh reader
**No test was run.** The table was drawn from the code before read-m-2.md, account-m.md and read-m.md were opened. Mended in one commit, **4aec47ac25, read by nobody but its writer.**

## Found
| Weight | What | Done |
|---|---|---|
| **3, near 2** | **One stolen administrator's password still took copies out with nobody else told.** In a team with one administrator of long standing, C: whoever has C's password (1) invites an account N and makes it an administrator, which C's endorsement alone does; (2) makes a link for a new password for P, a plain member of long standing, which opens in any browser (`issueResetLink`, `resetPassword`) and ends P's sessions; (3) as P places a hold and asks; (4) as N agrees. Counted were P and C: two, and C is neither of the two acts, so `isTeamTold` said no. Only C's own account was told. It needs no break in P's membership, so eb10d5168a didn't close it | Only administrators count (`isTeamTold`) |
| 3 | A second way to the same: P, taken over so, leaves the hidden project that the hold is on, so may no longer ask; N asks, C agrees; P still counted as a third. read-m.md left the lock-out as it was because "a third account has to ask, which is refused while the one who placed the hold sees it": the taker can end that seeing | the same |
Nothing else in eb10d5168a is wrong. kernel/members is right as it stands and isn't changed by the mend.

**Why not narrower:** asking when P's password was last set by somebody's link needs a new reader in kernel/credentials, whose table of links leaves in no copy. And whoever placed the hold, if they aren't an administrator, could only ever matter as a witness in cases such as these two: where they see the hold they must ask themselves, and then are one of the two. The rule is now shorter than before, and the old "old ordinary account that placed the hold" of account-m.md is closed too.
**What it costs:** every member is told also where an honest member placed the hold and fewer than two administrators have been ones for 30 days, or none but the two. Whoever placed the hold is still told of each step and can stop it (item 1424): that is untouched.

## The table, from the code
"Since" is 30 days before the asking. What the record holds: kernel/members `member_events`.
| The person | The record | Counted at eb10d5168a | Right? |
|---|---|---|---|
| joined by invitation, the website key or the join link | `enrolled` | as placer, if before since | no: may be taken over by a link. Now never |
| the founder | `claimed`, no `administrator_added` | as administrator from the claim | yes |
| invited as an administrator | `enrolled`, `administrator_added`, one instant | from then | yes |
| made one later | `administrator_added` | from then | yes |
| stepped down, or voted out | `stepped_down`, `administrator_removed` | not as administrator (the flag is down); as placer, yes | the second no. Now not |
| made one again, the founder too | another `administrator_added` | from the last one | yes |
| left, or was removed from the team | `deactivated`; an administrator can't be before they are none | no | yes |
| brought back (`reactivateMember`) | `reactivated`, the administrator's flag put down | as placer, where both lie before since | now not; made one anew, from then |
| given a link for a new password by an administrator | nothing here; `reset_links` of kernel/credentials | as placer, yes | **no: the finding** |
| the same, of one who administers | the same | yes | yes: it opens only in a browser of theirs that its maker never signed in from |
| let in by the hosting account (`FirstEntry`) | the same | yes | every administrator is told of that; left |
| a second account, an administrator for a month | as any | yes | can't be told apart; on the owed page |
| words about them expunged | the event written anew, its instant and kind kept | as before | yes. A handle is never removed or used again |
| a complete copy put back | all events | as before | yes |
| a reduced copy put back | no events; `deactivated_at` comes along | nobody, the founder neither | yes, every member is told |

**Edges.** All comparisons are strict: an instant exactly 30 days before doesn't count, and errs to telling. `max(at)` compares texts, all written to the millisecond, so in order. A leaving and a return at one instant counted as left. Two events at one instant for an administrator give that instant.
**Never back to untold:** since everybody who is made one again begins anew, in the real world a file once told of stays told for its time; the contract's "else only while it is so" is true and no more than careful.

## The callers
| Where | Given | |
|---|---|---|
| `agreeRun` | the taking with its asking, and the caller as who agrees, inside the transaction | right |
| `stopRun`, the download (giving.ts), `toldTo` | `agreed.by`; before an agreement it isn't asked | right |
| app/plane compose.ts | each reader by its own name over the one `members`; `custody` and `activeMember` from `common`, over the same | right. `lastDeparture` is out again, as nothing asks it |
`memberThen` stays: `wasThere` (for-member.ts) asks it.

## Contracts
kernel/members: both readers as the code does. slice/held-copies: the rule is written anew; the sentence on `over` once another was asked for is right (`standsByTime`: a stop is looked at first, so a stopped one stays `stopped`). app/plane's contract says nothing of it.

## The older cases, by hand
| Case | Why it still holds |
|---|---|
| team-told 1 | ann, eve, fay count: untold. Fay gone: ann and eve, the two: told. Cy began now, never counts. Fay back: the download's `for_team` keeps it |
| team-told 2; own-file, goes-in, fingerprint, cleared-knock | ann placed it and administers: the same answer as before |
| two-members 1 | fay is the third: bo told nothing |
| two-members 2 | bo placed it; nothing is agreed to, so the rule isn't asked |
| two-members 3 | looks at the items of eve, before any agreement, and at how takings stand |
No case gives a whole `HeldCopiesStart` but world.ts, whose `lastDeparture` is out again. No new case: none was asked for. **Neither reader of kernel/members, nor a hold placed by a plain member and then agreed to, has a case**; one line for the coordinator to decide.

## Checked
Types of slice/held-copies, edge/words, app/plane (their own `typecheck`, test/workers too): none failed. Biome: none. 69 key lists since origin/main: right.

## Left
1. A reader for 4aec47ac25.
2. **edge/words changed by it too:** `agree_to_locked_copies` and `screen.hold.take-told`; its check is due if the list had it as done.
3. **body.md 5a says the old rule; not changed by me.** Its first sentences under 5a become: "Only administrators count as told for this, each who was one for 30 days before the asking, since they were last made one. Whoever placed the hold is told of every step and can stop it, and doesn't count by that: one administrator can make a link for a new password for any member who doesn't administer, and so hold that member's account. Of whom the record doesn't tell it, the founder too, as in a team's copy put back without its administrators' signature, nobody counts. With fewer than two such administrators every member is told too, as one may be behind both acts." And "If that one comes back before anything was downloaded, it is told no more" goes: one who is made an administrator again begins anew. The page in docs/ has it; its copy owed-p2.md here has not.
4. It is a session's reading, as the 30 days are: Bob may overturn it with 5a.
