# What moved on 23 December 2026 (item 384)

## The rulings

Every item of harvest map §6 was moved by a script to a file of its own, and a second script, which cuts the old text by its own rule, compared them. Its output, against the map at commit `3b481b4d`:

```
items before: 382 | same text after: 382 | different: []
twice before: [] | missing before, 1 to 383 : [307]
files: 383 | index lines: 383 | twice in index: [] | file without line: [] | line without file: [] | wrong link: [] | new: [384]
relative links mended: 170 | leading nowhere (as before): 266 <package>-port.md, 278 l01-…, 298 law-*.md, 300 obligations-*.md, 300 l4-*.md, 301 calc-l5-*.md, 308 formats-pdf-*.md, 312 pdf-worker-*.md
characters of items before: 472150
rest of the map unchanged: True
```

- "Leading nowhere" are patterns that stand for several files (`law-*.md`), as they were.
- **There is no item 307,** and never was one on `main` since 22 December (git's history here goes no further back). Items 285 and 286 stood in the order 286, 285, and still do in the index.
- The index's dates and deciders were read from each item's text. Where it gives no date (209 to 301 and four after), the date is that of its group or of the merge of its work.
- `check.mjs` reads §6 only by its heading, and was run once on a map of seven rows, one of them for §6: it agreed. No script reads the items by their place. No canon row was changed.

## From the older handoff: rules and open points that stood nowhere else

| What | Now in |
|---|---|
| Neoprocess and Process4 are abandoned; what is live in the old repository, its three branches, and how to read it | the porting skill |
| Look in Bob's old rulings before asking him; quote him only from where his words are recorded | the architecture skill |
| Lessons on running units | `docs/engineering/substrate/workflows/README.md`, new |
| What only Bob can do: read the seven guides, a lawyer's check, the list's key, pass marks, trial accounts, two hosts to allow | `OWED.md`, "Only Bob can do" |
| Owed points of 21 and 22 December that later reports do not carry, and four decisions not known to have reached Bob | `OWED.md`, "Older points" |
| Checks to run after changing a spec | `docs/specs/README.md` |
| The environment a session must run in, and its compaction settings | `NEXT-SESSION-PROMPT.md` |
| Arguments of the search and first-in units, and a reading of Arch #7's on search, held only in the coordinator's scratch folder | `docs/engineering/slices/workflows/` |

Already recorded elsewhere, so only dropped: measurement discipline (item 28), "team" (60), recency (the architecture skill), no plugin and the read-only old repository (`CLAUDE.md`), build order (313), who raises questions (379), tests (the building skill).

## Dropped as history (in git, `git show 3b481b4d:docs/harvest/HANDOFF.md`)

- The twelve "Now" sections of 19 to 22 December: units since merged, hand-overs between sessions, tables of merged pull requests. The records are `PORT-LEVELS.md` of the kernel and the substrate, and the port reports.
- How the canon was populated (`docs/canon-index/population/reports/`), the viewer's and the Worker's features (`tools/canon/README.md`), the index's design.
- "The situation", "What is in this repository", "What this session did", the map's revisions (`MAP-CHANGES.md`) and "What was not checked" of 17 December.
- "Push documents straight to `main`": replaced by item 193.
- Questions listed as open then: each has since been answered; `canon questions` has today's.

## Not mine to change

`CLAUDE.md` says that a ruling is recorded "in harvest map §6 under the next item number". That still holds, since §6 is the index. Nothing it names has moved.
