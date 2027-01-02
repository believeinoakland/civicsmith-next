slice/litigation-holds is whole, started by the root, and checked. It can't land before claude/w13-case-preparation and claude/w14-action. Nothing was pushed (the task says not to); the work is committed on the local branch claude/w14-litigation-holds.

**Account of claude/w14-litigation-holds, all writers**

Merged in, in this order: claude/w14-action (4fda46c29), claude/w13-case-preparation (57c4f6fa1), origin/main (d1f3c3c7c, at 877). The two branches went in the other way round from the task: it left fewer conflicts, and the tree is the same. Joins made by hand, to look at when main moves:
- `slice/network`: preparing a case (prep) and cures (main) are both read of a week (`contract.ts`, `src/feeds.ts`, `src/tables.ts`, `seal.cases.ts`).
- `tools/world-stances` `docketOf`: gives the docket the whole jurisdiction. Prep's version gave its view alone, on which `fileToDocket` threw.
- `slice/success-records` `src/for-cases.ts`: `sees`, which `slice/case-checks` asks since its landing. See "Open" below.

Done
- `packages/slice/litigation-holds`: every item bound. `src/awaited.ts` is gone. The tests' world starts the real `slice/action` and `slice/case-preparation`, and no more stands in for `intake/capture`'s focus reader. No case is prepared there, so prepared texts going with a release is shown only by the call that fails and is made again.
- `packages/app/plane`: the start; `holdCheck` with `kernel/store` (nothing stood there); `holdsResting`; every feed that has code, `by` being `null` where a package doesn't say; package, readings, `RESTING`, rebuild. Unfilled until they stand: `registerBundleAction` (filings, counsel-packets), and the feeds of `slice/projects` and `slice/action-dates`.
- `packages/edge/words`: its acts, items, refusals and codes.
- `packages/slice/watches`: the comment of `expungeSecondLookNotes` (`n5fpf425m`).

Checks: `pnpm check` passed for `slice/litigation-holds`, `edge/words`, `app/plane`, `slice/success-records` and `slice/network`, 0 failed. `slice/watches` (a comment) and the other users of `tools/world-stances` were not run apart: they are ci's. Biome ended by itself on the folders changed.

Contract changes, with users
- `HoldToldCode`: one code more, `removed_by_unsaid`. User: `edge/words`, done here. Comments: `registerBundleAction`, the two code types, `expungeSecondLookNotes`. Must act: none; it stands on the unit's page.
- A notice that claude/w14-action's merge raises to this package on `ActionStart` is met: the world gives `citing` and `lastDeparture`.

Notices
- To close at the landing: `nzpr2d8jd`, `ndrs78cyg`, `nmqkbtvdv`, `nneeqyyyj`, `nrc1mh7ag`, `n0kawkytq`, `n5fpf425m`; this package's share of `n90awym4h`.
- Open, with their own jobs: `nmk948zbq` (`substrate/contracts`), `nt33ek19d` (`slice/action-keeping`: the first note of a reply marked otherwise can't be read, so the list says something is withheld).

Open, for whoever lands
1. `sees` of `determinationsForCases` answers no of everything to a reader outside the team (`null`): the package is given nothing that tells whether a document or source beneath may be told outside. No test covers `sees`. It belongs to whichever of success-records and case-checks lands second; take that one if it is there.
2. `compose.ts` still gives `registerDeterminations` of `slice/case-checks` a stand-in with nothing in it, though `determinationsForCases` has code on this branch. By success-records' page, whoever lands second fills it, once `nscep1k0p` (`slice/determinations`, open now) is mended. Left alone here.
3. `8tgk19` is retired in the canon with the landing.

Decided, each with its tradeoff in docs/engineering/slices/port/owed/w14-litigation-holds.md; the weightiest:
- An administrator who can't see a hold isn't told of its release; of a removal they learn that it happened, by whom and when.
- A removal of which the hold couldn't be asked is told only where a hold reached the thing then.
- `expungeFromHolds` judges all, then takes each thing in a commit of its own; a hold placed between two leaves the first gone, and the act may be repeated.
- `holdsResting` counts each hold on a case, published or not: it may refuse a limit that could have been given.
- Each question opened from pressure is a new one; an act sent twice opens two.

For the blind check, two readings: pressure expunged loses every word, while its day, kind, project and document id stay, though the contract says it "goes whole"; and questions opened from a docket filing are listed as none, since `slice/docket` offers none to read.
Questions for Bob: none.
Files: /home/user/w14-litigation-holds; docs/engineering/slices/port/owed/w14-litigation-holds.md there.
