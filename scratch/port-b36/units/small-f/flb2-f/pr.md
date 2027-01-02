`slice/projects` keeps, for the order of work, what each project's condition still lacks. A change in a flow (an item placed in a stage, say) was told by no feed, so what it keeps could be a day behind. Now it is told, and the project is read again in the same firing. This is so for the stages of flows; some other things still wait for the day's reading (see "Left open").

## What it does

- **`substrate/calendar`:** `stagesChangedAfter(calendar, after, limit)` tells in order what was placed in a stage, taken out of one or discharged, and each version of a flow declared. It writes one row an act, in the act's own transaction. It applies no sight and is for packages alone.
- **`slice/projects`:** `project-moves` follows the feed with a position for each project, and marks a project whose condition has a need on a flow that the change concerns. `project-gaps` then works out its gaps again.
- **A fault found on the way, mended:** what `project-moves` met while a project was being read for the first time was lost until the day's reading. It is now read at the next firing. No case shows this mend.
- **`edge/words`:** `StageChanged` stands in the test's list of types whose codes nobody meets, as `FactChanged` and `NormChanged` do.
- The comment of `ProjectsConsumer` now says what still waits for the day's reading.

It meets the flaw notice `n3nxbtj6b` whole and closes it. The notice's list also names a discharge withdrawn, but no act withdraws one.

## How it was checked

- `pnpm check` of `substrate/calendar` and `slice/projects` passed on their code as it is here; only comments and documents changed in them since. After the merge with `main` it passed on `packages/edge/words`, whose list was added on landing.
- A blind check read the code against the contract. Its findings are settled: three were in the words and are corrected, and the fourth became the notice `nrsw9aafg`.
- New cases: one in `substrate/calendar` for the feed; one in `slice/projects`, for a stage discharged for an entity reached by a relation. An older case there no longer lets a day pass.
- `main` (to #895) was merged in without a conflict and had changed neither `substrate/calendar` nor `slice/projects`, so they weren't run again. `ci` runs the rest, the packages above them included.

## Contract changes, and who must act

`canon merged --dry-run` raises no notice.

- `substrate/calendar`: `stagesChangedAfter`, `StageChanged` and `StagePosition` are new. Must act: none.
- `slice/projects`: `ProjectsConsumer`, its comment alone. Must act: none.

## Decisions, as the text of a harvest map §6 item

**What is done to a flow's stages is told by a feed** (decided by the session under Bob's delegation, items 208 and 243; readings, and none of it Bob's words).

(1) `substrate/calendar` tells what is placed in a stage, taken out and discharged. *Reading:* a flow declared anew is told too, with no entity and no stage, since every instance is read against the new version from then on. (2) The feed has a table of its own. *Tradeoff:* a row more for each act; kept on the rows it tells of, a placing would need two positions. (3) A row names no item, document or member, so an expunging finds nothing in it. It travels in a complete copy, and positions there go on past every one read before. (4) What was done before the feed is not told. Whoever begins to follow it reads to its end and keeps that position, then reads the instances, then what comes after the position, so nothing done meanwhile is lost. (5) `slice/projects` finds the projects a change concerns by the same call by which a reading finds its instances, so the two can't differ. *Tradeoff:* an entity's relations are read again at such a change. (6) What a gap follows from besides steps, questions, stances and stages is still met once a day, as before.

Nothing to fold. The rest: `docs/engineering/slices/port/owed/flb2-f.md`.

## Left open: the notices this lands past

By item 533, it lands past open notices on flaws or changed requirements that it doesn't touch and that can't be met at once.

- `nrsw9aafg` (`slice/projects`), a known flaw that was on `main` before this: an amount, a relation, an event's day or status and the like still reach the kept gaps only by the day's reading, so the order of work may be a day behind in those. What a member is told is worked out as they ask, and is never behind. Mending it needs a bounded reading of the feed of facts, and feeds that other packages don't have yet. This change makes the flaw smaller and adds nothing to it.
- `ng4zddcz1` (`kernel/record`): the ground of an expunging after a purge. Nothing here reads it.
- `nnkv475yw` (`substrate/entities`) and `nbpt7z43f` (`substrate/money`): what they keep of an expunged document. The new table keeps nothing of a document.
- `ny5j1sk55` (`substrate/money`): words of a text kept inside the team. The feed carries no words.
- `np0cg8nfd`, `nk7v8fv17`, `n04n9c37c` and `n5bvm445r` (`substrate/entities`, `substrate/money`, `slice/case-drafts`, `slice/case-facts`): the changed requirement on telephone numbers. Nothing here reads or shows one.
- `n6nye132s` (`kernel/record-declared`): the changed requirement on mechanical writes. This adds none.
- `nh596912c` (`edge/words`): the changed requirement on what members read of a norm (item 882). It asks for words that say whether a norm corrects or follows an earlier one; a separate unit has that item, and this change touches only a list in a test.
- `edge/words` uses nearly every package, so for its one line in a test `canon notices --below` names 62 more, each on another package that this change doesn't touch. None asks anything of a flow's stages or of that list, and each stays with its own job: `found/register-files` `n4v1a2xx0`; `intake/interpretation` `nbxr4md9s`, `nt6mkta8w`, `ncve2fek9`, `nzhc4csvx`, `n990hegzh`; `slice/answer-check` `nvvxm9m1n`; `slice/case-judging` `ny0rka9bc`; `slice/citing` `nb58f9g8b`; `slice/content` `n41ymbjzx`; `slice/determinations` `nmv8bna9w`, `nscep1k0p`, `n21zcw8gs`, `nn1h913mj`; `slice/docket-signing` `nrbh5qnw7`, `nja4j5qwd`; `slice/docket` `nq3q1vx5b`, `nqtfgkrv0`; `slice/export` `nrbc6ntyd`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/follow-readings` `n4v6swqf7`; `slice/import` `n0cd7hk4d`; `slice/sweeps` `n07h8sw8j`; `slice/register-imports` `n63npa5s1`; `slice/register-list` `nb021mxsq`; `slice/registers` `nbnvd8dr9`; `slice/renditions` `nwa6p886w`; `slice/watches` `n5fpf425m`; `substrate/analysis` `n0yvv2abf`, `nh2xfqeqs`, `n9kde17j9`; `substrate/datasets` `n3j4w5ps3`, `nx447cpvx`, `neh36vsrc`; `substrate/contracts` `nmk948zbq`; `substrate/entities` `nmsnp2n9k`; `substrate/judgments` `n6x6sw42v`; `substrate/money-sums` `n8zddmx2v`; `substrate/norm-binding` `nehfdky7q`, `nm0cjpkhb`; `substrate/norms` `nk29qkpb8`, `nhekq2s1j`, `nyy9xds6b`; `substrate/obligations` `npgyc4c6c`; `substrate/organisations` `nr991nqsq`, `n3bnaecag`, `n9451g4j7`, `n6zrg9fhd`, `ndxj3sn5p`; `substrate/people` `nh6ngtmtb`; `substrate/standards` `n9znwb0vy`; `substrate/ties` `nyf25jxyw`; `slice/case-preparation` `n6h98r47s`.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
