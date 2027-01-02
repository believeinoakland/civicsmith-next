**A member can ask for the assistant's work in analysis, and the assistant can ask the program for a due date.** The design is one page: `docs/engineering/slices/contracts/asked-of-the-assistant.md`. Closes `nbxh6a7e9` and `n7bb45kqx`. No AI was called.

**No member can use the first part yet.** Two flaws were found on the way by reading the code, each older than this, and each has its notice:

- *Nothing takes a request.* The part of Civicsmith that keeps what was asked for until a member does it, or starts the assistant on it, was never built (`registerRoute` of `kernel/work`). So every button by which a member asks for such work, on Question, Matter, a document and now Calculation, is answered "Nothing can take up the assistant's work for a member yet."
- *Nothing shows what comes back.* No screen lists what is proposed in analysis, or lets a member accept it or set it aside (`acceptAnalysisProposal`).

## Asking for work in analysis

A member may ask for one of four things on Calculation: how to work something out, from their own question; what a table's columns hold; where the table is in a file; what one remark on a spreadsheet means. They choose the tables, documents, figures and calculations, and nothing else is looked for. An answer of the assistant's may offer the act too.

Decisions, all technical:

1. It is refused where the member hasn't switched on the assistant's suggestions for their own account. The buttons stay, and say so beside them. *Tradeoff:* a member who hasn't switched them on sees a button that will refuse.
2. The member names the project it is for, or none. What they can see and a run for that project couldn't is refused at once. What the team keeps from AI is refused only as the request is handed to the assistant, since the member may do the work themselves. *Tradeoff:* one choice more in the form; without it an AI would be paid for work on something it never sees.
3. All of it is judged again as the request is handed to the assistant, since something may have been removed or limited meanwhile. The columns of a table whose document is held back aren't asked for.
4. A recipe is asked for from 200 things at most, and never from nothing.
5. Whether a remark on a spreadsheet is really there isn't checked as it is asked about, only its spreadsheet and its sheet. *Tradeoff:* a request made without the screen could name a remark that isn't there; a note on it is then refused.

## Asking for a due date

Bob's item 1128: an AI needn't count days, since functions can do that for it. The assistant now has a tool that answers in whole days (YYYY-MM-DD): the day something falls due, the day it was counted from, how many days and of which kind, and whether the day it is judged on, today or one that is named, is before it, is the day itself, or is after it. The program says this, never the AI. Where the date is uncertain it gives the first and the last day it may be, and says nothing between the two. Where the rule allows more time, it gives that day too, with how many days it adds and of which kind; where that can't be counted, it says "undetermined", and never that no more time is allowed. "After" says that the day is over, and never that something was late or a rule broken.

Decisions, all technical:

6. It is a look of its own beside the one that the page for due dates uses, over the same count. *Tradeoff:* a second way to ask one thing; the first takes 6.6 KB of every call of an AI, this one 1.2 KB.
7. It is given for asking, explaining a rule and checking, and not for the other parts. *Tradeoff:* in an investigation an AI still leaves open whether something was done in time.
8. What the looks of asking and of checking tell an AI at every call is over the room set for it. The bound is three quarters of what a usual call has room for, so that a quarter is left for the conversation itself. They stood at 76 and 77 hundredths on main, and stand at 80 and 79 with this look. No other look was taken away for it. The cause is that a shared helper (`orNull` in `shapes` of `kernel/ops`) tells an AI many descriptions twice; told once, they would stand at 73 and 72, and every AI call would carry a tenth less of such text. It has its own notice, since a change there reaches every package's tools. *Tradeoff:* until then a plain question may reach its limit of tokens a little sooner.
9. An AI knows a rule only by the key that a duty or an action it read names. *Tradeoff:* where nothing held names the rule, it can judge a day stated and no more.

**For the canon:** nothing to fold. `6kg9g3` says already that the assistant may ask for both, and `fahg3b` and `vq7txc` what it may propose and for whom.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
