# The contract of `slice/network`: the weekly seal

Written 22 December 2026 (harvest map §6 items 82, 200-202, 309, 311, 313; survey E §2.13, §3-§5, §7 T8). A contract only, type-checked; no code and no test. "Old" is the read-only repository's `network-notices/seals.mjs` and its requirements R14 to R18.

**What it is.** Once a week the team's copy lists what each project's members worked on, locks the lists under one digest, and gets an independent timestamp for it. Nobody can read a locked list. When a project publishes a case, the weeks that relate to the case are opened, so that readers can see the team was on the matter by then. Bob placed the rest of the package, the "working on" notices and the activity level, after the beta (item 82); nothing here stands in their way.

## Choices, with tradeoffs

1. **What counts as work** is taken from the change feed, so no package can forget to report it: a member's own authored write, to a record in the project's scope or to a team-wide one that names the project as its focus. The survey (T8) counted the project's scope alone. Plans, workbooks, determinations and actions are team-wide records with a focus (`vkf4bz`), so a project busy acting on its findings would have looked idle. *Cost:* reading the team-wide feeds each week and asking `focusOf` for each record members changed.
2. **A line for each record, not for each act.** The old seal held one per act, with its operation and instant. Volume never counts (`mdtadz`), and exact times would publish a member's working hours. *Cost:* within a week, nothing says when.
3. **A record that was worked on also gives a line for each record it cites.** A project's own records have ids that are never published (`eehfxf`), so without these lines most openings would be empty: a stance on a question is private, the question is in the case. The opened line does not say which private record cited it. *Cost:* more lines.
4. **One digest and one timestamp for the whole team each week,** as before. The timestamp service learns nothing of how many projects there are. It is why the package lives in the head (`x5344y`).
5. **A week's text is what is timestamped** (`weekStatement`), with the week named in it, where the old one was over the bare root. `openssl ts` can check it with no program of ours.
6. **A project's id is inside the seal,** so an opening proves whose week it was. The old one only said so.
7. **An untimestamped week is asked for again** until it has its timestamp. The old one tried once and marked the week for good. The timestamp states when it was given, so lateness shows by itself. *Cost:* while every service is unreachable, at least one wake a day.
8. **Openings are made from the published record's feed,** not by a call from signing (survey E §1.3 H), so a signing that stops halfway loses none. An opening waits until its week has a timestamp, and then never changes.
9. **A line opens only where the signed text names the record** (`editionsNaming`), so an id is never published by a seal.
10. **What is sealed is exported for administrators alone.** The survey said never, since the salts open every seal. But a team that moves its copy does so by export and import (`r1vgyv`), and would lose every seal it had; the full export needs the root of trust (`cvdzrd`) and holds the projects' records themselves. *Cost:* whoever has a stolen export can open every seal in it. See question 2.
11. **Weeks are in UTC,** Monday to Monday, as before: a stranger can place them, and a changed zone never makes two weeks overlap.
12. **A closed project's weeks are sealed too.** The old one skipped them, and with them the last week worked before closing. Sealing tells nobody anything.
13. **The names of the format are new** (`civicsmith-weekly-seal/1`). The old `civicos-` tags were kept only for weeks sealed under them, and no copy carries any here.
14. **Checking an opening is here for now** (`readOpening`, `checkOpening`), though a stranger's program cannot import a package with a store. It moves to a pure package when the checker is to read openings, as was recommended for the docket entry's format.
15. **The timestamp is asked for through a function the composition root gives.** `intake/fetch` is not on this branch, and network needs one of its many acts. Its `timestampMade` fits the type as it stands (compiled against it). *Cost:* the index of uses does not show it.

**The old surface:** `sealTick`, `sealDue`, `sealWake`, `openSeals` and the seal's part of `attestTick` are the consumer; `verifyOpening` is `readOpening` and `checkOpening`; `sealed_weeks` and the seals listed in attestations come with the notices.

## What a caller who may not see something is told

Nothing of what is sealed is ever answered: not that a week is sealed, nor how much is in it. `weeksToOpen` gives a project the caller does not see in full the empty list that an id naming nothing gets. `openingsAfter` holds only what is public. An opening tells nothing of the project's other lines or of other projects, unless a project had more than 1,024 lines in a week or the team more than 256 projects with work in one: then the number of places shows roughly how many.

## Refusals and limits a member would meet that the canon does not state

No act of a member's is refused by this package. The limits, in plain words:

1. **Publishing shows how long you have been on the matter.** Every week, back to the first, in which the project's members worked on something the case names is opened, by the week and never by name or day. No owner can choose otherwise. (Bob agreed to this for the old design, K1031 (3): opened automatically, and said on the signing screen under "What becomes permanent". The canon states only the opening.) `weeksToOpen` gives that screen its weeks.
2. **An opened week stays public,** even if the case is withdrawn. It can be kept back only where a court order withholds the thing it names.
3. **Some real work does not count:** reading and searching; anything the assistant or a schedule did; and work on a shared question or document that names no project. So a seal, and later the activity level, may say less than was done.
4. **A week runs from Monday to Sunday in UTC.** In Oakland that is from Sunday at 4 or 5 in the afternoon, so work on a Sunday evening counts for the next week.
5. **Weeks worked before the seal is running can't be proved.** A week that ends while the copy is off, or while the timestamp services can't be reached, is sealed or timestamped later, and readers see the later date.
6. **A seal proves that the list existed by a date.** That the work was done, and in that week, is the team's word. Nobody is named.
7. **Nobody can look inside a seal,** the project's own members included. Whoever prepares a case sees only which weeks it would open.
8. **Clearing a record from the store clears its sealed lines,** and those can never be opened.
9. **A later edition opens only what it names itself;** weeks worked after an edition came out are opened by the next one.
10. **A team that moves its copy** keeps its seals only by a full export, which needs the root of trust.

## What other packages must change or offer

| Package | What |
|---|---|
| `kernel/record` | **A projector for each consumer that is named one.** Today there is one, and `slice/find` has it. Without this, network cannot be started |
| `kernel/record` | `Change` says who wrote but not how: it needs the write's `writer`, so that a mechanical write made in a member's session does not count |
| `kernel/record` | `focusOf` is promised "for the litigation hold's check"; the seal is a second internal use |
| `kernel/authority` | A reader of every project's id that takes no context. The lister on `claude/below2` refuses all but a scheduler's call, and a consumer's `wake` is given none |
| `found/signatures` | A timestamp token read by itself, with its digest and time, already asked for by `tool/case-checker` and `intake/fetch`. `checkOpening` needs it |
| `intake/fetch` | Nothing; its notes say network uses `signStatement`, which waits for the notices |
| `slice/publication` | Nothing. `editionsNaming`, `movesAfter` and `publishedEdition` are enough |
| `slice/public-read` | Copies `openingsAfter` into the published scope and serves each beside its edition, the only place the public door reads (`3a0xv6`, `gpxv9c`). It withholds one that names what an order withholds, by `editionsNaming`, and says that a seal proves a date and not the work. It takes the feed through a slot, so neither imports the other |
| `slice/case-signing` | Shows `weeksToOpen` before the signature, with the warning that work of the present week is opened too |
| `slice/projects`, `slice/inquiry`, `slice/steps`, `slice/case-preparation` and the rest of a project's packages | What a member does on a project must be a write of a record, not of a row alone, or its week is not counted; and that record's edges must name the question or document worked on |
| Every owner of team-wide records that a project can own work on | Registers a focus reader (`registerFocusReader`). `slice/inquiry`: see question 1 |
| composition root | Gives a projector over every scope but the published, a record hold with no bundle types, and `timestampMade` bound to fetch's handle |

## Canon

- Cited while provisional: `3a0xv6`, `pksm4g`, `vkf4bz`, `x5344y`. The contract touches none of the four matters Bob has not ruled on.
- Folds to make: `t3ek38`, that opening is automatic and said before signing (K1031 (3), which the entry has as a source and does not state), what a line says and what an opening proves; `mdtadz`, what counts as work, since the activity level must count the same weeks the seal does; `yx50q3`, as `intake/fetch` already recommends, that a timestamp may also be asked over what the team made itself.

## Questions

All technical by the test of item 243; the contract follows each recommendation meanwhile.

1. **Does work on a shared question count for the project it was done from?** (`mdtadz`, `vkf4bz`.) A question is team-wide, and a write on one does not say from which project. *Recommend:* yes, through what the project's own records already hold: its stance, selection, steps and drafts, whose edges name the question; and `slice/inquiry` names as a question's focus the project it was raised in, where there is one. *Tradeoff:* a week in which members only edited a shared question raised elsewhere is not counted. Counting it would need the project on every write.
2. **May the seals' secrets travel in the full export?** (`j69h1r`, `t3ek38`, `r1vgyv`.) *Recommend:* yes, for administrators alone, as in choice 10. The survey's "never" keeps them safest and leaves a team that moves without any proof of its past weeks.
3. **Should a stranger's checker read openings?** (`wznj1g`, `t3ek38`.) *Recommend:* yes, later, with the pure part moved to a package it can import. Until then `openssl` checks the timestamp, and the way each digest is made is written out in the contract on `SealPlace`.
