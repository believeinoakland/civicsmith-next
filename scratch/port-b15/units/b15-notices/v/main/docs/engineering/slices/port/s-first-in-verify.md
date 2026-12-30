# Verifying who gets in first in a copy put back

23 December 2026, branch `claude/s-first-in` at `fd65ce9e`, judged against `9w0rm1`, `v0y95w`, `rv86d1`, `r1vgyv`, `hsk2aa`, `xtkpkf`, `bw2r6f`, `ghdev7`, `54qf6s`, `a2h1hd`, ruling 381, the contracts and the four standards groups. The packages' own tests were not run again; two probes were. No defect found: 2 gaps, 3 standard.

## Findings

**V1, gap. No test shows the program where there is no founder to name.** `packages/tool/team-copy/src/put-back.ts:211`; `packages/tool/team-copy/test/workers/support.ts:121`.
The one `FirstEntry` the program's cases use always answers a founder and one other. So neither `founder: null` nor nobody at all (put back again once an administrator has got in) is shown. If the check on line 211 were removed, `program.founder_first null` would be printed and every case would still pass. A probe shows that the code is right today: only `may_enter` is printed for the first, and neither line for the second.
*Breaks:* `runProgram`'s promise, "the founder ... where they still administer the team" (`packages/tool/team-copy/contract.ts:204-205`), untested; `gjgwft`.

**V2, gap (small, and older than this change). An answer whose `others` is no list of handles is taken as "nobody else".** `packages/tool/team-copy/src/put-back.ts:139-141`.
`others` is asked for as `"object"`, and what doesn't fit is then dropped in silence. In a probe, `{ founder: null, others: {} }` ends with status 0 and names nobody; `{ founder: "fay", others: [7, null] }` ends with status 0 and names the founder alone. Every other answer not of its shape ends the program as `unreachable`. The person is then not told that another administrator may be named. The line was rewritten here, with the filter kept from `administrators`.
*Breaks:* `ask`'s own rule, "One that is not of the shape the program goes by came from no Civicsmith" (`packages/tool/team-copy/src/session.ts:216-217`).

**V3, standard. A new test writes to another package's table by raw SQL.** `packages/slice/restore/test/workers/whole.cases.ts:62`.
It makes Ann an administrator with `UPDATE head__kernel_authority__members SET administrator = 1`. `kernel/authority`'s contract has `endorseAdministrator` for this: Fay signs in on the next line, and the first administrator's addition of a second needs only theirs. The cases of `kernel/credentials` do the same (`packages/kernel/credentials/test/workers/first-entry.cases.ts:35, 93, 109, 110`), from before this change.
*Breaks:* `z0v3vz`, "setting up other packages' state only through their contracts".

**V4, standard. The stand-in in restore's cases no longer fits what it stands for.** `packages/slice/restore/test/workers/let-in.cases.ts:24, 34, 88`.
It now answers that Fay, the founder, still administers. Yet Ann is named with the reason "The founder has left.", and Bo, whom `choices` doesn't list, is let in.
*Breaks:* `gjgwft`; `FirstEntry`'s promise that `choices` answers who may be named.

**V5, standard. Two cases now prove the same thing.** `packages/kernel/credentials/test/workers/first-entry.cases.ts:70-87` and `:105-118`.
The new case shows that naming Ann ends Fay's open link. The older case, "naming another administrator ends the link of the one named before", shows that again for Ann and Bea; all it adds is `entered` being `null` for the one passed over, and two others offered with no founder. Move those into the other cases and drop it.
*Breaks:* `2nzkzj`.

## Probed over the real packages, and right
- The empty text, an unknown handle, `ANN` and `Ann ` are each refused `administrator_absent`.
- Fay named, then Ann: Fay's link is `reset_withdrawn`. Ann's works once, then `reset_used`. After that nobody may be named (`already_entered`).
- The founder reads both namings, with when, by whom and why, and that Ann got in and she herself did not by hers.
- The operator's class is refused the notices (`class_refused`). Ann, once she has stepped down and signed in again, is refused `not_an_administrator`.
- When Ann steps down before Fay has a password, Fay is offered again, and the link Ann made for her still works.

## Read, and right
- A missing, blank or overlong reason is refused before anything is written, whoever is named. The link and the row that tells of it land in one commit. The row's table is exported to administrators only.
- No state is kept between requests, no promise is lost, and the clock and randomness are those given.
- `founder_first` is gone from every code and type; nothing old was brought (ids, `TODO`, foreign SQL in `src/`).
- Naming another without being told at that moment that the founder is passed over is stated as a tradeoff in the port note, and breaks no source.
