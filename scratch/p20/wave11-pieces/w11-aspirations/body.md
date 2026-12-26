The code of `slice/aspirations`, written from its contract (wave 11 of the splits, harvest map §6 items 525, 528, 529 and 660), with what joins it to the program. What it met, changed and is owed: [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/w11-aspirations/docs/engineering/slices/port/owed/w11-aspirations.md).

## What it does

- **Aspirations** of the team, a project or a member are declared, revised and retired, and a project departs from one of the team's or returns to it. They set which work goes first, and never what is recorded, kept or shown.
- **Contacts.** Two aspirations that meet are shown as meeting; whether they contradict is each member's judgment.
- **Goals** are declared, revised and closed, and members say which projects' objectives serve one.
- **What pursuing one left**: `pursuit` tells its declarations, dead ends, goals and what projects decided, each entry only to those who may see it.
- **What work serves**: `workServes` answers an open gap first, else an aspiration in force. `servesMine` orders a member's own list alone.
- **Expunging** of words by a member's act, and the consumer `aspirations-orphans`, which removes what hung on an aspiration of a purged project.
- `app/plane` starts it and gives `workServes` to `slice/inquiry`, `slice/steps`, `slice/bias`, `intake/acquisition`, `slice/standing-acts`, `slice/follow-readings` and `slice/standing`. `edge/words` has its words. `slice/network` counts what is done in it.

## How it was checked

- `pnpm check` of `slice/aspirations` and `app/plane` passed on the files as they stand. `edge/words`, `slice/network`, `slice/restore` and `slice/review-copies` passed before main was last merged in, and nothing in them changed here since; no package was changed by both sides of that merge, and it had no conflict. `ci` runs the rest.
- A blind check found four faults, all mended: a page of a pursuit could pass over an entry; a judgment could tell an outsider that two aspirations meet in a project they can't see; a member's own aspiration counted in projects its member hadn't joined; two refusals didn't name what they were about. Each has a test. The mends came after the blind check; the session that lands this read them against the contract.
- **Not tested:** the orders of work filled in `app/plane` have no test of their own, beyond their types and the program's start.

## Contract changes, and who must act

Nobody must act: `canon merged --dry-run` raises no notice.

- `slice/aspirations`: `AspirationsStart.joined`, which `app/plane`, its only starter, gives already. `reviseAspiration` and `reviseGoal` take `was` as `null` for whoever read that the words were expunged. Comments of `startAspirations`, `recordDeadEnd`, `Contact` and `judgeContact`.
- `slice/network`: `NetworkStart.worked` has one reader more, given here by `app/plane` and by the test worlds of `slice/restore` and `slice/review-copies`; a comment of `WorkCounted`.

## Technical decisions (text of a harvest map §6 item)

**How aspirations are kept, and what a judgment of two shows** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) What was done is one row, an act, and an aspiration or goal only points at its acts. *Tradeoff:* a read joins a few rows more. (2) *Reading* of `m3nb22`: a judgment of two that meet only by the order of a project's questions belongs to that project, or to each such project, and only those who may read its thinking see it. *Tradeoff:* outsiders go on seeing what the member judged before, and in several projects each copy is expunged by its own act. One of two that share an entry or progression, and a goal, belongs to no project: a hold on its words is asked of the whole team, and it counts for no project's weeks. (3) *Reading* of `h0msnz`: a member's own aspiration counts in the projects its member has joined. (4) *Reading* of `rjpqyc`: questions still worked at alone make an order. (5) A position of `pursuit` names what was given of its last instant. *Tradeoff:* it grows with them. (6) Contacts and what is in force are worked out at each call. *Tradeoff:* nothing goes stale, and the cost, not measured, grows with aspirations, projects and questions. (7) Expunging one's own words needs contribute too (`etn4a5`). (8) An entry named already may stay in a revision though the member can't see its documents; a new one must be seen.

## Left open

- `slice/projects` fills `registerOpenGaps`, and it and `slice/action` fill `registerPursuitSource`, with their code. Until then no work serves a gap and a pursuit has neither requests nor measurements, as the contract says.
- `slice/litigation-holds` is to be given `aspirationsExpungedUnderHold`, with its code.

**Known faults:** none. **Questions for Bob:** none.

## Notices

**Met here:** `nzpdn2b4q`, to be closed by this pull request. **Read, and asking nothing of this code:** `ngk368b6t` (on `slice/understanding`; only an implements link moved).

Landed past, by item 533, since this branch doesn't touch what they speak of:

- `slice/network`, on what a court order names, where only the count of work done changes here: `nhznt452y`;
- flaws in packages this one only reads or stands beside: `nt8wx8g3m` (who concludes a question), `nap95d25e` (an entity named in the record; here entries are asked of `substrate/entities` itself), `n26mb0d3c` (since when a member has been in a project), `n344h1a9j` (an observation's file), `njjmwtr9r`, `nwkk2zgnv` (contradictions), `nw38hr10m` (the day a knock came), `n6pntc9rk`, `nn4vka7ja` (what a calculation rests on), `nt5r6xn71` (telephone numbers covered in a copy), `nbz7kvd21` (reading guides);
- what a published case and its checker carry: `nkj0kn8ec`, `nh4r66rgp`, `nn0bvdwv0`, `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`, `nv96jkexf`, `nht6agymd`, `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `ndts44z8h`, `np71q4whx`;
- the docket, the registers and filings, of which nothing is taken here: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
