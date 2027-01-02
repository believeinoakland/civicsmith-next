**When a law that an action goes under ends, the action's dates after that end go, and whoever answers for the action is told once** (the rest of unit 8 of the notices; builds `1b41t1`, by Bob's ruling of item 1108. How it is built is the session's under his delegation, item 243; none of what follows is his words).

`slice/action-dates`
1. A date that falls after the last day its law was in force reads "Nothing is owed any more", with the law and that last day, once that day has passed. It isn't told as passed, and is in no calendar file, reminder of a plan, count or list of what is still to come. What fell due by the last day stays, a missed date too, so an escalation of an earlier breach goes on. What was sent stays.
2. A date rests on the law it names. One that a law sets and that names none rests on all the laws the action goes under, and goes once every one has ended. While one of them is held and still in force, the date stays. Where the action holds no text of the law, the duty that the team adopted for the same date says what it rests on. A promise, a window the team set, the other side's own day and a day before an event stay, unless they name a law. *Tradeoff:* a team that asked for something under a law, and set its own day for it without naming the law, keeps that day.
3. Whoever answers for the action gets one item for each law that ended: which law, its last day, and how many dates are owed no more, or that none changes. Going on, changing the action or stopping stays theirs. So it is too where the action was begun after the law's last day, or an earlier end is recorded later: whoever began it may not have known. *Tradeoff:* a member who knowingly starts an action under a law that has ended is told so once.
4. If the end is corrected to another day, the item goes and another comes, since what was told wasn't so. If the law turns out not to have ended, the item goes and the dates read as before; one that has passed meanwhile is told as passed. *Tradeoff:* that an end told earlier was none is told in no item of its own.
5. Where the last day isn't known exactly, the latest it may be is told, "at the latest". A doubt, an amendment, a renewal or a later version takes no date away. Each member is answered by what they may see of the law: whoever may not see the document that says it ended reads the date as before, and is told when it passes, as anybody was; whoever may see it is told that the law ended, and not that the date passed.
6. A date that was met after the law's end reads "met", never "met after its date".
7. A date that a rule of the place would give is proposed no more, where every law the action goes under had ended before it.

`substrate/obligations`: it stays the one place that tells whether a law has ended. Two reads are new: `normEnded`, for a law that no duty names, and `dutiesEnded`, for which adopted duties it matters. `startedBy` answers at once now; nothing in it ever waited.

`slice/action`, `slice/action-keeping`: nothing changes in what they do; the two places the rule rests on (only a member moves an action; who is told of one) name it. The test worlds of `slice/filing-templates` and `slice/litigation-holds` give `sources`.

**For the canon, `1b41t1`,** add: "The dates that go are those that rest on that law: a team's own window, a promise or the other side's own day stays. Where the end is corrected, the dates are worked out anew, and another last day is told anew." The first half narrows "its dates after that end go", so it is needed if this stands.

`slice/escalation`: where every date the office owes was met or waived, or is owed no more, what is still lacking is named as a date that the office owes, and no longer as "that date to pass", which couldn't come. Which dates count as passed is as it was.

**Left to others:** a plan's own dates (`slice/plans`); a published case that says "Fell due" of a duty whose law ended, and `ui/subjects`, both in notices unit 16.

**Checked:** `pnpm check` of the packages above whose code changed, `edge/words` and `ui/home` among them, and the types of what uses them. Read blind by a second session, whose mends are the commit "A law's end: told whenever the action began…". No AI was called.

**Closes** `nm5j47rf4`, `nnct5v8dq`, `nbnhx4b8m`, `n8frn4h60` (the rule and the changed `startedBy`), `nsexf7gv1` and `n271fb665` (`sources` in two test worlds).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
