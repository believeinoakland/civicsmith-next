# Whoever agrees to a new administrator is told of an administrator's link used on that account

Item 1159 (Bob, 29 December 2026, in the canon viewer, on `q5h88f6cz`: "As recommended."). An administrator can make a password link for an ordinary member, use it, and have that member made an administrator before the member notices. Until now nothing told the other administrators that a link had been used.

## What changed

- `kernel/credentials`: a new look, `administratorLinksUsed`, for an administrator's session alone. It answers each link by an administrator that was used in the last 90 days, on one member's account or on every member's: whose account, who made it, when. No table or column is new.
- `ui/settings`: a member's row and page on Members tell this above "Support this member as administrator", to every administrator alike, a sole one too, and to one who has agreed already. Where no link was used, nothing is said. Nothing is stopped.
- `ui/home`: an item on a proposed administrator now leads to that page. The queue and the home drew the act itself for somebody who is a member already, so an administrator could agree there without being told.
- `edge/words`: two sentences.
- `intake/review`: a comment names the one exception to "nothing here is ever notified" (`1zj258`, item 1148).

Every other way to agree was looked for. The act is `endorseAdministrator`, which only a member's session reaches. Besides these, Members and the setup offer it for somebody invited by a cover, who has no account yet. No tool of an assistant and no act on several items offers it.

## Decisions (by the session, none of them Bob's words)

1. **The queue leads to the member's page, and doesn't tell it itself.** So the fact, the open vote and the act stand in one place, and no second screen can leave it out. *Tradeoff:* one step more for the administrator. *In the canon:* `6mjkke` and `8mank3` list "Endorse an administrator" among the acts of the queue and the home; this goes by `7crkez`, "The act runs on its own surface; the To-do resolves", as other acts do that the queue leads to. *Also:* the notice of what a court can reach, which a team may choose to show before a member's first act of a kind, stood before this act in the queue; Members has never shown it before this act or the vote to remove, and doesn't now. Agreeing takes no words of the member's own.
2. **The act stands only once the links have been read.** While they load, or where they can't be read, the page says so and the act isn't there. `xr00fe` asks that whoever agrees is told before they do. *Tradeoff:* a failed read holds the act up until the page is read again. A link that was used holds up nothing.
3. **The look answers for every member at once where none is named,** as the roster of keys does, because Members opens every row on one page. *Tradeoff:* it also answers links used on the accounts of those who administer already, which the page doesn't show.
4. **The day is shown with its time,** as every other instant on that page. *Tradeoff:* a little more than the day that item 1159 reads.
5. **A link an administrator made for themself is told too,** by the same words, if they have stepped down since and are proposed again. *Tradeoff:* a line that says little; leaving it out would need a rule of its own.
6. **The advice names the member.** "You may want to ask cy in person whether they did that themselves": beside "a reset link that ana made", "them" could be read as the link's maker, who is the one not to ask.

A page that is open already shows what was so when it was read.

## For the canon

No text is asked for. `xr00fe`, `rhk8yx` and `3k91tn` say it already.

## Must act

Nobody (`docs/engineering/slices/port/owed/link-told.md`).

## Tests

New: one case in `kernel/credentials` (two used, by a maker who has left and by another; one withdrawn, one not used; 89 and 91 days; an ordinary member is refused), one line there on links by the hosting account, and one case in `ui/settings`. Changed: the case in `ui/home` that held the act in the queue.

## Notices it closes (12)

`n02x7ebjy`, `nb0r453a4`, `nqgbg0hh8` kernel/credentials; `n8yn0fj39`, `ne0r0k0g8`, `nh9gevx2k`, `nzewqnnpy` ui/settings; `nxpq41dna` ui/home; `nacewqp5b` intake/review; `ndw3cx1rd`, `n2xhbf3bz`, `n42tabd7r` kernel/members (the same fold, on its three entries), which needs no change: it stands beneath `kernel/credentials` and can't read its links.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
