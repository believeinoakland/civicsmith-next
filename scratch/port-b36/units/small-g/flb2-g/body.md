`slice/projects` keeps each project's gaps for the order of work, and now works them out again as an amount or a connection changes, where it used to wait for the day's reading. What still waits for that reading breaks no promise, and the contract lists it in one place. What is owed and decided in full is in `docs/engineering/slices/port/owed/flb2-g.md`.

## What it does

- `project-moves` now also follows `factsChangedAfter` of `substrate/money`, `resolutionsChangedAfter` of `substrate/entities` and `derivationsMade` of `substrate/ties`, with a position kept for each project, and marks the projects whose needs a change touches (`src/reached.ts`). `project-gaps` then reads them again.
- A letter earned on connection is found even where `substrate/ties` makes the connection after the resolutions were read.
- A new table, `linked`, keeps through which entities the evidence was connected at the last reading. It is never exported.
- `app/plane` gives `ties` to `startProjects`: one line of `compose.ts`.
- What stays with the day's reading: an event, a relation, an answer that no such record exists, the local calendar, what members say of facts that may be one figure, and a fiscal year. Neither the contract nor an entry it cites promises these the same day, and each reader concerned says that it answers from what was last read. What a member is told of progress is worked out as they ask, and is never behind.

Meets the notice `nrsw9aafg` (flaw, `ProjectsConsumer`), to be closed by this pull request: by the feeds for what has one, and for what has none by its own second way, that a day's delay breaks no promise.

## How it was checked

- `pnpm check packages/slice/projects packages/app/plane` passed. After it only a sentence of the owed page and the wrapping of two comments changed, and `main` was merged in, which had brought documents alone. Biome is clean on `slice/projects`.
- The six other packages that depend on `slice/projects` typecheck: `edge/words`, `slice/assistant`, `case-signing`, `counsel-packets`, `filings`, `action-keeping`.
- Two new cases: an amount recorded and a connection earned are in the order of work, and measured, before the day's reading; and a connection made after what it runs through was named is too. The second failed on the code before its mend.
- A blind check of the first build made three findings, all mended. The mends were read once more, in full, when this was landed.
- No case shows, and only reasoning supports: a feed longer than one page, several projects at different positions, a withdrawal, and the positions in a copy put back. The cost of a firing is bounded by reasoning and wasn't measured.

## Contract changes, and who must act

- `ProjectsStart`: asks for `ties`. Must act: `app/plane`, met here. The merge raises one contract notice on `app/plane` for it, which this pull request meets.
- `ProjectsConsumer`: its comment alone. None must act.
- `measurements`: its comment alone. It says what it always answered: each time `project-gaps` found that progress had come to stand otherwise, dated by when it found it, so a change undone between two readings is in none. None must act.

## Technical decisions (for a §6 item; the number is Arch's to give)

**The order of work follows amounts and connections by their feeds, a page a firing for all projects together.** Decided by the session under items 208 and 243. Each of the three feeds is read 500 changes at a time, from where the project furthest behind stands. *Main tradeoff:* a project a little ahead may be read once more than needed.

- After a long run of changes a project is read again once, at its end. *Tradeoff:* the first page's news waits for the last, some 200 firings, one upon another, for 100,000 facts.
- A reading takes everything as it stands, so it moves its project up to the furthest position any had before it began. *Tradeoff:* the first project of a team that asks for an amount or a connection walks the feed, once.
- A withdrawn fact touches every need for an amount in its currency, and a fact on an item placed in a stage every such need on that flow, since the fact doesn't name what else it moved. *Tradeoff:* some needless readings.
- Over 10,000 entities in `linked`, any change touches the project. *Tradeoff:* the same.
- Resolutions and derivations are both followed, since an entity that a question is about gives a letter with no derivation. *Tradeoff:* one change may cost a project two readings.
- No feed is asked for what the day's reading meets (a reading, not Bob's words: `pnt2q9`, `n7m2m0`, `g14nxg` and `z0917b` set no time for it). A fiscal year is told by `moneyMoved` alone, together with every fact recorded; to follow that would read each such project again at every fact.

## Left open: notices this passes

None is on what this branch changes, and none is made worse by it (item 533).

- On `app/plane`: `nskt0cra0` asks it to register consumers that remove what was read out of expunged documents. They aren't on `main` yet.
- What packages below keep of an expunged document, each its own package's to remove: `nnkv475yw`, `nbpt7z43f`, `npgyc4c6c`, `nmk948zbq`, `nk29qkpb8`, `n0yvv2abf`, `n3j4w5ps3`, `n6x6sw42v`, `nm0cjpkhb`; and `ng4zddcz1`, what the record tells after a purge. This branch keeps ids alone, and shows none of them.
- `vkn739`, a telephone number that looks like figures: `n04n9c37c`, `nk7v8fv17`, `n5bvm445r`, `n9kde17j9`, `neh36vsrc`, `n4v1a2xx0`. This branch reads no text.
- `ja743p`, what a mechanical write may remove: `n6nye132s`. This branch writes to no bundle.
- Words and values shown to those who may not see them: `ny5j1sk55`, `n9451g4j7`, `n6zrg9fhd`, `n21zcw8gs`. This branch passes none on.
- `nep78n9wa`, the laws in Oakland's profile, `ngtystjtm`, a purge untold in a copy of `substrate/time`, and `nn54fvwh1` and `npddn0jnw`, the feed of determinations: this branch uses none of these.

Questions for Bob: none.

## Known faults

None known.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
