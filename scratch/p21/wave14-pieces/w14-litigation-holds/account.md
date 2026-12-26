WAITS: for claude/w14-action (its start in app/plane, its words in edge/words) and claude/w13-case-preparation (its code, `preparedCaseSeen` and its start in app/plane). slice/litigation-holds itself is whole.

**Account of claude/w14-litigation-holds, both writers**

Done
- `packages/slice/litigation-holds`: every item of the contract is bound. Part 1: what a hold reaches (one table, one function), placing, releasing, the lists, what asks whether something is held. Part 2: pressure, wherever it came, with its list; how a legal threat stands as one table, walked by a test through `pressureSeen`, the list and the To-do side by side; the feeds of removals and who is told; expunging and this package's own feed; `action-holds` over the docket's feed; items; readings, rebuild, `holdsResting`.
- `packages/edge/words`: its acts, items, refusals and codes.
- `packages/app/plane/src/holds.ts`: the reader of cases and 33 feeds, each with what the root gives for `over`. The start itself isn't in `compose.ts`: it needs the handles of `slice/action` and `slice/case-preparation`, which nothing starts there yet. The call is written out in `left.md`.
- Tests: reach 3 cases, holds 5, pressure 3, removed 2, shapes: all pass. `pnpm check packages/slice/litigation-holds` still ends red for the type-check of `slice/reevaluation`'s test world, which claude/w11-reevaluation mends. The tests of `edge/words` fail on `slice/action`'s words alone. `app/plane` was type-checked, its tests not run.

Cases that wait
- "What was kept of a draft for a hold goes with its release", for the prepared texts: a stand-in for the two items of `slice/case-preparation` (`src/awaited.ts`).
- A removal in each package that offers a feed, over the real root; and a purge and a confidential expunging answered by `holdCheck` there.

Contract changes, with users
- `HoldToldCode` has one code more, `removed_by_unsaid`: a removal whose package doesn't say by whom has no name to put in the sentence. User: `edge/words`, done here.
- Comments: `registerBundleAction` names `actionOfPacket` too; the two code types of items state the values that come with a code. Must act: none.

Notices
- Met, to close at the landing: `nzpr2d8jd`, `ndrs78cyg`, `nmqkbtvdv`, `nneeqyyyj`, `nrc1mh7ag`; `n0kawkytq` once the root registers the feeds; this package's share of `n90awym4h`.
- Raised: `nqry8tjqm` (`intake/capture`), `nh3fz228s` (`slice/register-list`), `nmk948zbq` (`substrate/contracts`): no focus reader, so every hold covers their bundles; the first should be mended before this lands. `nt33ek19d` (`slice/action-keeping`, `ActionDeed`): the note of a mark made as a reply was recorded can't be read once it is marked otherwise; until then the list says that something is withheld.

Decided, each with its tradeoff in `docs/engineering/slices/port/owed/w14-litigation-holds.md`; the weightiest:
- An administrator who can't see a hold isn't told of its release; of a removal they learn that it happened, by whom and when.
- A removal of which the hold couldn't be asked is told only where a hold reached the thing then.
- `expungeFromHolds` judges all, then takes each thing in a commit of its own. A hold placed between two leaves the first gone; the act may be repeated.
- Pressure expunged loses every word; its day, kind, project and document id stay, since the hold it prompted goes by them. The contract says it "goes whole": the blind check should look at this reading.
- `holdsResting` counts each hold on a case, published or not. It may refuse a limit that could have been given.
- Each question opened from pressure is a new one. An act sent twice opens two.
- The docket gives a mark no id, so its note is named `docket.<filing>.<n>`.
- A refused reason is one that begins with a scheme or `www.`, after any signs before it.

A reading to check: questions opened from a docket filing are listed as none, since `slice/docket` offers none to read.

For the canon: `8tgk19` is retired with the landing.
Questions for Bob: none.
Files: /home/user/w14-litigation-holds (pushed), /tmp/claude-0/s/053059964164/scratchpad/p18/wave14-pieces/w14-litigation-holds/left.md.
