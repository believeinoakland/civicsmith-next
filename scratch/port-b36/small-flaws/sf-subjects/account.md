# sf-subjects: done, committed on claude/sf-subjects (583f7d66c, main merged in at 6292a6ffb); not pushed, no pull request

An earlier attempt had written nearly all of it, uncommitted. I reviewed it whole, mended one flaw in it (decision 5), and committed.

**Done**
- `netzz0wfn` was right: `followRow` said only that a follow runs. A follow is now told by the new `src/followed.ts` in all three places that show one: a person's or a body's page, the registers of a proceeding, and a register that was followed already. It says how many looks in a row brought nothing, since when and why; what our own pacing, browser or copy caused is counted apart, as ours, with "That says nothing of the source."; and an overdue turn. A follow that isn't run says why, as before.
- A register whose last reading brought nothing is no longer said to have "nothing new" (a flaw met beside it).
- How this date was worked out: "Take back", with a reason, on each answer quoted of a duty that isn't withdrawn. It reads the duty again and sends its list less that one. A quotation gone already sends nothing and says so. The page shows no earlier versions of a duty, so nothing was added there.
- Five new words in edge/words (`screen.due-date.take-back`, `-gone`, `-says`, `taken-back`; `screen.subject.follow-why-untold`). The rest are the words that were there (`screen.watched.*`, the item `follow_unread`).
- Two tests, as asked. The given readings of two older tests were brought to the new shape; a third finds its act by its label, since there are now two.
- Drawings: the due date, the person's page and the proceeding were each set beside their drawing at desktop and phone width, from given readings. The rows, headings and buttons follow the drawings. No drawing has a follow that fails or an office's answer; those lines are added in the standard row, and `ui-drawings.md` says so for the due date. Two things the pictures couldn't show: the queue's place in the rail, and the person's parts that the given readings left unread.
- `pnpm check packages/ui/subjects packages/edge/words` passed after the merge of main; biome is clean; the key lists are current.

**Contract changes:** none of a declared item. `canon merged --dry-run`: no contract notice.

**Notices**
- `netzz0wfn`: met. Close it once the pull request has a number: `canon notices-done netzz0wfn --by <number>`.
- `n6g23efsd` (`mhz15q`, on ui/subjects) is left open: the entry now lets a sample be drawn from a declared table too, which this screen doesn't offer. That asks for code, and belongs to the job on analysis (wave 5).
- `nm7bt8c7x` (slice/following, open already, not raised by me): `Follow.failing` doesn't tell why.

**Technical decisions, with their tradeoffs**
1. The task says `Follow.failing` and `FOLLOW_UNREAD` give the reason; `Follow` has no reason. So `follow_looks` of slice/follow-readings is asked for each follow that fails, and its finding is put in the code of `follow_unread`. Cost: one more ask for each such follow, and a mapping to remove once `failing` has `why` (owed/sf-subjects.md).
2. The reason is the latest one of its sort among the last 20 looks, back to one that brought something. Where none is found, the page says undetermined. Cost: a body's reading of many looks may hide an older reason.
3. A quotation is matched by its status and whole citation, in whatever order the fields come.
4. The one last taken back stays as a row with the act's receipt while the page is open. Until the duty is read again, the old row may stand beside it for a moment.
5. Mended by me: rows that say the same are numbered, and a number is never used again. Before, of two alike, the one left showed the receipt of the one that went. Seen mended in the browser with two alike; no test added.

**A question for Bob, to be raised by whoever lands this** (on `43wr4h`; no open question names that entry, `ss9p66`, `hyr2sg`, `w3rmsn` or `nee22w`)
A member can take back a quotation of what an office reported about a duty. Context: a member may quote an office's answer ("we agree with the finding") on a duty, and no entry says what happens when it was quoted by mistake. The nearest, `nee22w`, lets a match be corrected by a later act that keeps the earlier one.
Options: (1) Any member who may revise the duty takes it back, with a reason; the duty's history keeps it. Cost: one member can take back another's quotation. (2) Only the member who quoted it. Cost: a mistake stays when they are away or have left, and the duty's list doesn't say who quoted what. (3) No taking back; a correct one is quoted beside it. Cost: a wrong quotation stands for good beside the right one.
Chosen and built: 1. The page says that this says nothing of the office. To undo it, take the button away; nothing held changes. If he agrees, `43wr4h` gains the act "Take back a quotation". Do you agree, Bob?

**Left:** push, pull request, the question, closing `netzz0wfn`.
