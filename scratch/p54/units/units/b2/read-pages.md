# Fresh reader of landing B2's pages (c84b547050), 2 January 2027
## 1. My list, written before the code was opened
Blindness, honestly: the commits' titles were read (git log), and `blind-list.md` (the plan's first reader's own list), before this was written. account-pages.md past its tables, left-pages.md and paper-2-read.md were not.

| Page (notice) | Must say; to whom | Never |
|---|---|---|
| Calculation, a spreadsheet tied (n3x6 A-1) | cells that agree/differ "with the figure entered" for a tie to a figure, "with their source" for a tie to a table; cells that couldn't be held apart | "source" of what a member typed; agreement beside silence on a doubt |
| Calculation / trail begun (nfg7) | before the act: who reads the name, the reasons, the figures. Open project: everyone, project named. Hidden: only who is in it, true with the fence | that everybody reads what is fenced, or that nobody does; that a project exists which the reader can't see |
| A trail of a project not joined (1425) | the trail whole as far as read; no act that the op refuses; the way to the project to join | "couldn't be read" for what was never asked; "none" |
| A figure withdrawn (nzbg) | its ties and partings, who and when; why no day | an act to tie; that an event the reader can't see was withdrawn |
| A check that waits (n5m9) | of each figure amount AND year not found, its own or of the one beneath | "wrong"; silence; null told as false |
| A duty, one time (n96xq) = 5a, drawn whole below | | |
| Offices, events' things, aspirations, a divided question's subjects (ngg1) | what tells two of one name apart, by what the reader sees; waiting and unread said | a bare name twice; a mark of something hidden |
| Person: published numbers (ndr5) | each: its space in words, value, period, passage or "a member's own entry / no document you can see"; add, take back with a reason; removed told; every refusal incl. held by another | `basis: null` told as "no document"; offered on a person where the space isn't theirs; "none" when unread |
| Find (nvfs) | amount, year, own or beneath, as money tells it: false told, null "can't be told" | never that THIS one wasn't where it is the one beneath |
| Project (n4v5 A-7) | concluded questions asked here, how each stands, draw-on for who is in; list cut said | act to whom it is refused; concluded told as open |
| Duty/step told how it stands (nase7) | by what it is told: which evidence, as of when | that it was broken |

### 5a, drawn by me
Page of one time a duty falls due, and of each event outside its limits. Beneath the line that tells whether what the duty rests on was in force on day D (`derivation.sourceInForce`, answer about norm N, D):
- asks `in_force_at` {norm N, instrument null, path = the duty's source path, date = D, the same day as the answer shown} for every N/D shown, and for the law that states the day, whose answer has `undone` already; then `event_put_right` of each `undone.event`, and reads `withdrawn`.
- where `undone` is absent or empty: nothing. Waiting: waiting. Not read, or refused: that it couldn't be told whether a later event counts no more. Never silence there.
- where there is one: "Something recorded later had changed [the rule], was withdrawn as recorded by mistake, and counts no more." Each event by its title and day before withdrawal, leading to its page; who withdrew it, when, and why.
- `withdrawn` null (changed since): the event as "an event", leading to its page.
- to whoever could see the event and its link, by the op alone; no count, no hint to the rest. Not for anybody outside the team.
- never: that the duty, or the rule itself, was withdrawn; that it is or isn't breached; that the withdrawal was wrong.
- once on the page for one event, though two times of the duty go by it, or in each opened row: not twice within one.

## 2. Against the code, then against the three papers
My 5a and the built one agree on the op (norm_in_force_at), its arguments, the law that states the day, each event once, a sentence of its own, and that the duty's state isn't touched. They differed in three points, all silence where something may be there; all mended (commit 2ba51801ae):
| Found | Weight | Mended |
|---|---|---|
| No day sets the time off: the answer shown is as of the read, and nothing was asked of it | 3 | that day is asked |
| The day may be any of several (a month, two candidates): nothing asked, nothing said | 3 | the first and last day are asked. What reversed a vote bears on each day from its own (isSign, norms taken-back.ts), so the last finds nearly all. Left: one that a later version had ended within the span |
| A refusal of the ask was silent, a loss of connection was told | 3 | both are told (rule 6; 9yzbj1). It gives nothing away: the line above says "could not be read" of such a rule already |
| /app/money and a calculation of no project said nothing of who reads it, though contract.ts says it is said | 3 | start-who-sees stands at every one, a spreadsheet's too |
| A calculation made from a project's by who hasn't joined: made in none, silently (money says it) | 3 | new word screen.calculation.start-not-joined |
| "is read in that project alone" can be taken for a place, not for people | 4 | "can be read only by those who have joined that project", in both sentences |
| contract.ts calculation: "what is made from something of a project is made in that project" isn't so of a total worked out from a project's table (its focus is null, as on main) | 4 | the sentence names what it is true of |
| Dividing a question: where aboutApart couldn't be read, "waiting" stood for good | 4 | told as unread |

**Held, and right:** each opRef's name against its owner (add_identifier, withdraw_identifier, norm_in_force_at, own_projects; no other is new); the fence of analysis and of 47da7909f7 (opensTo, takesPart: joined or owner, FocusRefused), so the hidden-project sentences are true with that branch and only with it; drawOn of a concluded question; null and false apart in every doubt of a figure; basis null of a number; COMPARED; who may press what on a trail not joined; the labels of fields and acts.
**Landing S (6 paths in both, merge-tree conflict only in packages/app/plane/CLAUDE.md):** edge/words acts.ts and project-page-screens.ts, and ui/subjects due-date.ts, at other lines. ui/projects project.ts is S's alone. No line is changed by both.
**BUILDERS.md's lists:** nothing due: no branded type, no code, no op of a package not asked before. The new word is protected, has no placeholder.

## 3. Cases, traced by reading; none was run
The six files were traced against shown.ts, drawn.ts, given.ts and the code each draws. Two were changed: told-beside.test.ts (days asked; the readings are a list now; refused tells), tied-and-joined.test.ts (not joined: 0 and 1). figure-unfound, numbers, asked-concluded, divided-apart: unchanged, no fault found. Older cases looked at: calculation-listed (a trail's total not joined sends null still), figure-next, day-nobodys, project.test.ts:136, subjects.test.ts:4608. The other old cases were searched for the changed words, not each read whole.
Type checks clean: edge/words, ui/subjects, ui/question. Not repeated: ui/projects, ui/find (no change of mine there; ui/projects rests on edge/words, where a word was only added). biome clean.

## 4. Left
1. Another reader for my commit, above all setOffOn and askUndone (due-limits.ts), undoneSaid (due-date.ts).
2. Without a case: start-not-joined where acts are compared; a question whose aboutApart couldn't be read.
3. A table of acts made anew by who hasn't joined is made in no project, and that isn't said (acts-table.ts). Weight 4, not mended.
4. What stands drawn on is read 200 at most; past that a question drawn on may be listed as not drawn on. So on main; weight 4, not mended, no notice raised.
5. As left-pages.md: 4b, ui/matter's stands-by, the tests at the joint, the order with br-b2-figure.
