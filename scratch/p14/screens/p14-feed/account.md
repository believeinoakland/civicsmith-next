# p14-feed: account

Branch claude/p14-feed, pushed, origin/main merged in (no conflict). No pull request opened.
`pnpm check packages/ui/feed packages/edge/words packages/app/plane packages/ui/interface packages/e2e/journeys` passed (148 tasks) before main was merged in. After the merge the first four were only type-checked, clean; their tests on the merged tree are ci's. e2e/journeys was type-checked before the merge, never walked.

## Done
- ui/feed: src/ (reading, reads, quiet, aside, tasks, inbox, items, state, tables), every item bound; 5 case files in workerd; CLAUDE.md.
- edge/words: ui/feed is the one edge package worded there (dependency, vocabularies `feed`, `feed.order`, `feed.answered`, acts, 8 kinds, refusals).
- app/plane: the feed is started last; new src/above.ts makes `AboveReader` and `NameReader`; `PATHS.items`, `ItemsAsked` and their code are gone; one case proves both readers over the whole program, a hidden question included.
- ui/interface: `openItems` in src/parts.ts. e2e/journeys: the walk asks `read_feed`.
- Page: docs/engineering/slices/port/owed/p14-feed.md, with Met, Owed by others and Must act. Choices added to contracts/ui-feed.md.

## Contract changes (user: app/plane alone, in step; `canon merged --dry-run`: no notice)
- `FeedStart`: `authority: AuthorityRoot` out, since kernel/authority says its root is held by the composition root alone. In: `joined`, `hidden`, `waiting` (`FeedWaiting`: six readers of authority, and `PendingKeysReader`), `named` (`NameReader`, `Named`, `ProjectState`), since the kernel can't say what a question or a document is called.
- `ballotOpen` says `owner_proposed` too. `TaskLine.note`: a forward's note or why a task was put aside could be read nowhere. `CheckShown.said.expertise` may be `null`: a check can be forwarded to one who never declared it.
- `keyPending` and `projectOwnerless` are said to be Status items. The values that come with each code are stated. An item set aside returns with an instance nobody had decided. A task whose holder left or lost sight of it is nobody's.
- app/plane `Paths`, `PATHS`: `items` gone; `ItemsAsked` gone.

## Notices
None is open on the five packages, and none was taken. `canon notices --below` lists 58 on packages beneath. None is on an item this unit uses, by the names listed; I read in full only kernel/authority's (nff7mmk7k, n44x1xgev, nqpdcgc5e, ntbtedhy6: the split and the member's own cover). The pull request must name them (item 533): run the command again for the ids, saved as of now in below.txt beside this file.

## Decisions, with tradeoffs
1. A key pending is a Status item: `set_key_status` admits the operator, and kernel/notice refuses such an act as a To-do's. Against: an administrator may mute it. Owed by kernel/credentials.
2. A project with no active owner is a Status item, so that its members are told too. Against: mutable.
3. A producer that fails on any page shows nothing (`s9eqwz`). Against: its first pages are held back.
4. All a producer's pages share 8 seconds, and 50 pages at most; past that the class says `more`.
5. What another member may see is worked out from what kernel/authority says a sight is made of; `awayCredentials` is barred to a third package. Against: a change to sight must be made here too.
6. A question's title and state are read from its bundle by `readBundle` in app/plane/src/above.ts, because the task allows of slice/inquiry only `restingOn`. **slice/inquiry's contract says other packages never read a question as a bundle.** Only title and state are taken, which whoever sees the question may know. The one place to change is `questionNamed`; `readQuestion` of slice/question-reading would keep that rule. The coordinator should choose before landing.
7. An untaken check may be passed on or put aside by anybody who sees its subject (`xpv23x`); a taken one put aside closes for all, and its owner reads so among what was lately resolved.
8. A purge clears a row by one id, so what names a project and a subject stands in two tables, read only together.
9. A feed's position ends when the set or order of its items changes; the feed is then read from its start.
10. The patience timer isn't cleared when producers answer sooner: the object may stay awake up to 8 s, against the 5.5 s it already waits to heal its alarm.
11. A project cites what any of its bundles holds an unsevered edge to. Until slice/projects has code, none stands above anything; that part is untested.

## Not met, for whoever lands
- `what_i_answered` leaves out the join requests a member answered, which `802szw` asks for: kernel/authority has no reader that tells when one was answered. In the owed page; needs a flaw notice on kernel/authority `joinRequests` (not raised by me).
- The row on the security level's item (opens Security at the last 24 hours) is left to ui/home. The check for question runs is slice/inquiry's.

## Questions for Bob
None. Still open in the canon and built as the contract says: `vjyj15` (a snooze of a case marks all under it: `snoozedUntil`, src/reading.ts), `qxqtgv` (tasks stand in the meaning scope, seen by who sees the subject: src/tables.ts, `taskSeen`), `vy4vc6` (for "filed in", the project a document is recorded under: `route`, src/tasks.ts), `5bycf2` (no email).
