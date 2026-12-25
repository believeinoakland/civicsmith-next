import sys
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,a
        s=s.replace(a,b)
    open(p,'w').write(s)
o='packages/substrate/obligations/'
sub(o+'contract.ts',[(""" *  answers what it is then sure of, so a page may hold fewer than the limit, or none, and still give a position to go on
 *  from: all is read once that is `null`. The position is what the last occurrence answered says of itself, or the moment looked back to: it
 *  holds though that one was met since, and is refused where it is not of this form or its obligation is not the call's
 *  to see. Read by""",""" *  answers what it is then sure of, so a page may hold fewer than the limit, or none, and still give a position to go on
 *  from: all is read once that is `null`. An obligation of which nothing is sure before its end, since all it starts is
 *  due at one moment or no day tells when that is due, is gone through whole, as `occurrencesOf` goes through it. The
 *  position is what the last occurrence answered says of itself, or the moment looked back to: it holds though that one
 *  was met since, and is refused where it is not of this form or its obligation is not the call's to see. Read by"""),
(""" *  followed. What was done before the feed was kept comes first in it, once the consumer's next pass begins or the next
 *  act is told. Internal""",""" *  followed. What was done before the feed was kept comes first in it, once the consumer's next pass begins or the next
 *  act is told; of that, what was done in one second comes in an order that stays, which need not be the one it was done
 *  in. Internal""")])
sub(o+'src/overdue-now.ts',[("""/** An obligation's trigger as it is gone through, over the days that one text of its rule counts: the days still to look in, how many at the next step, and the latest
 *  moment at which an occurrence still to be found may have come overdue. */""","""/** An obligation's trigger as it is gone through, over the days that one text of its rule counts: the days still to look
 *  in, how many at the next step, and the latest moment at which an occurrence still to be found may have come overdue. */"""),
("""how many
 *  instances it went through. An occurrence the call
 *  sees matched is met, met late, discharged or undetermined, and never overdue, so it is not derived. An event that
 *  gives no date starts one that can be overdue only by a date stated. */""","""how many
 *  instances it went through. An occurrence the call sees matched is met, met late, discharged or undetermined, and
 *  never overdue, so it is not derived. An event that gives no date starts one that can be overdue only by a date
 *  stated. */"""),
(""" *  or once enough was gone through and it has got past where the last one ended. A position""",""" *  or once enough was gone through and it has got past where the last one ended, which an obligation whose every due date
 *  is one moment, or can't be told of a day, lets it do only at its end. A position""")])
