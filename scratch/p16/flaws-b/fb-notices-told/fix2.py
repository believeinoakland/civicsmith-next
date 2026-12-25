def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
R='packages/slice/restore/'
ed(R+'src/let-in.ts',
("""/** The newest namings before a place, at most so many: every one the log holds, those of copies before this one
 *  included, or those made here alone. The op answers from it, and the queue. */""","""/** The newest namings before a place, at most so many, those of copies before this one included. The op answers from it,
 *  and the queue. */"""),
("""export function namingsBefore(
  state: RestoreState,
  whose: "all" | "made_here",
  before: number,
  limit: number,
): readonly Naming[] {""","""export function namingsBefore(state: RestoreState, before: number, limit: number): readonly Naming[] {"""),
(' AND (${whose === "all" ? 1 : 0} = 1 OR l.export = ${completed})',''),
('namingsBefore(state, "all", ','namingsBefore(state, '))
ed(R+'src/items.ts',('namingsBefore(state, "made_here", ','namingsBefore(state, '))
ed(R+'contract.ts',
("""/** Takes nothing, and answers what every administrator is told, the founder too where another was named: the namings,
 *  newest first, at most `LOG_LISTED`. The queue shows each as an item (`FIRST_IN_NAMED`), but for those of a copy
 *  before this one, whose administrators were told there. Admitted to an administrator's session alone. */
""","""/** Takes nothing, and answers the notice every administrator's queue shows, the founder's too where another was named:
 *  the namings, newest first, at most `LOG_LISTED`. Admitted to an administrator's session alone. */
"""),
("""(`FIRST_IN_NAMED`, `letInNotices`). The act is reasoned, no rung being assigned it, so the
 *  founder is named with a reason too. */""","""(`FIRST_IN_NAMED`, `letInNotices`). The act is reasoned, no rung being assigned it, so
 *  the founder is named with a reason too. */"""),
("""/** An administrator was named to get in first, once a copy was put back here: a""","""/** An administrator was named to get in first, once a copy was put back: a"""),
(""" It is worked out as
 *  `letInNotices` is, but for the namings of a copy before this one, which are not told of anew; so there is none before
 *  a restoration is completed. */""",""" Every
 *  naming the log holds is told, those of a copy before this one too, each as `letInNotices` answers it. */"""),
("""`entered` (when, or `null`). */""","""`entered` (when, or `null`, as `LetInNotice` has it). */"""))
ed(R+'CLAUDE.md',(", and in the queue `FIRST_IN_NAMED`, for the namings of this copy alone)",", and in the queue `FIRST_IN_NAMED`)"))
ed('packages/edge/words/src/words/items.ts',
("Who gets in first now that your team's record was put back","Who gets in first after your team's record was put back"),
("Your team's record was put back here, and {member} was named","Your team's record was put back, and {member} was named"),
("Your team's record was put back here, and {member} got in","Your team's record was put back, and {member} got in"))
ed(R+'test/workers/let-in.cases.ts',("{ whole: true }",'{ form: "whole" }'),
('import type { Actor } from "@civicsmith/kernel-store";','import { type Actor, parseStoreName, purge } from "@civicsmith/kernel-store";'),
("  testClock,\n","  testClock,\n  value,\n"))
