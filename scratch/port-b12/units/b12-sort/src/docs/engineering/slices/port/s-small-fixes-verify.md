# Small fixes: what the verifier found

22 December 2026, branch `claude/s-small-fixes` at `98055973`. Read against the canon, the contracts and the four standards.

**Not wholly blind:** the diff brought the builder's report with it, and it was read before the code. No finding rests on it. No package's tests were run; the probes named below are new cases run in workerd against the real packages, kept outside the repository.

## Defects

**V1. A file begun over `http` and finished over `https` is held as protected, at B.**
- *Where:* `packages/intake/capture/src/advance.ts:368` (`unprotected: observed.unprotected`), with `:339` and `:109`, where the work kept for a file broken off holds its bytes and its tag, and not how they came.
- *Evidence:* a 24 MiB file with a strong `etag`, named over `https`, whose site could be reached only over `http` at first. The call's time ran out at 8 MiB. By the next run the site answered over `https`, and gave the rest (`bytes=8388608-`). The document reads `letter: "B"`, `unprotected: false`, though its first 8 MiB came over `http`.
- *Reach:* it was so before for an address typed over `http`; the change opens it to every address, whenever `https` fails for a moment.
- *Breaks:* `f79d4s`; `GradeNote` ("whether any of it came to the system over an unprotected connection"); `Observed` ("What was captured so is graded no higher than an archive's copy, and says so").

**V2. A part named over `https`, of a page that came over `https`, is asked for over `http`.**
- *Where:* `packages/intake/fetch/src/exchange.ts:226`: a host in `open` is asked over `http` before `secureOnly` is looked at; `src/visits.ts:179` gives both.
- *Evidence:* `https://old…/a` can't be reached, `http://old…/a` leads to `https://new…/b`, which serves the page. Its part `https://old…/p.png` is asked for at `http://old…/p.png` alone, though the host answers that address over `https`. The rendering of the same page asks over `https` (`overseer.ts`, `secures`), so the two disagree.
- *Reach:* a part named over `https` always went over `https` before this change; one named over `http` at such a host already went over `http`, against the same promise. The page itself is marked unprotected, so no grade is wrong.
- *Breaks:* `fetchPart` in `contract.ts:982` ("asked for over https alone where the page itself came over a protected connection"); `f79d4s`.

**V3. `https` is dropped, unasked, where the site offers it: a host is taken to offer none for all its addresses and ports.**
- *Where:* `packages/intake/fetch/src/exchange.ts:226` and `:249` (`openHostsOf`, by `hostOf`, which leaves the port out); the same test in `src/overseer.ts:168` and `src/render.ts:143`.
- *Evidence:* (a) a page served at `http://h…:8080/index` names `https://h…/p.png`, which its host serves over `https`: only `http://h…/p.png` is asked. (b) `https://h…/index` leads to `http://h…/index`, and the page names `https://h…/p.png`, which is served over `https`: again only `http` is asked.
- *Reach:* new for parts named over `https`. The part is marked unprotected and the page is held at C, so it is stated; but the copy is worse than the source offers.
- *Breaks:* `f79d4s` ("over https wherever the site offers it"). For (b) the contract's own words ("the page's own host, which offers no https, is not asked for it again") allow it, and go further than the canon: a host that leads one address to `http` does offer `https`. A part named over `https` can be asked for so first.

**V4. A second sign-in is not forgotten where its first part was led to a host that is held, or the call ended before the place was written.**
- *Where:* `packages/intake/capture/src/parts.ts:93` (`REACHES` lacks `host_held`) and `:259`: the place is kept with the page only after the first part's answer, and only for some answers.
- *Evidence:* the page came through the member's own sign-in; its part, asked for through the team's, was answered `302` to a host in its cool-off. The source was asked signed in (seen in the requests sent), `fetchPart` gave `host_held`, and the request went back to `needs_login`. Expunging the page left the team's place remembered. By reading, not run: the same follows if the Worker is stopped between the first part's request and `reachedParts`, since expunging does not look at the request's `through`.
- *Fix that covers both:* keep the place with the page before the first part is asked for, as `noteThrough` does with the request.
- *Breaks:* `expungeDocument` in `contract.ts:2854` ("each place that it or its parts were asked for through is forgotten"); `p5p0rd`; the task's point 2 (`etn4a5`).

**V5. A place the source was asked through is dropped from the request when that call's order is refused later on.**
- *Where:* `packages/intake/capture/src/asking.ts:230` (`through = ${before.through}`).
- *Evidence:* a run's page, fetched at its member's own place, waited to be rendered. Asked again through the team's, it was fetched there signed in, and the opening ended before the rendering (`opening_over`). The request was put back without the team's place, then finished through the member's own. Expunging the document left the team's place remembered.
- *Breaks:* `expungeDocument` as in V4; `packages/intake/capture/CLAUDE.md` ("forgets every place its request was asked through"); the comment on `throughOf`, `src/requests.ts:432`.

**V6. A page fetched over `https` takes, unsaid, a part that was fetched over `http` for another page.**
- *Where:* `packages/intake/capture/src/parts.ts:393` (`knownPart` leaves out what came signed in, and not what came unprotected).
- *Evidence:* six pages that came over `http` held a style sheet named over `https`, which was fetched over `http`. A page then fetched over `https`, naming the same sheet, took the held one (`reused: true`) and asked for nothing, though `https` by then gave other bytes. The page reads B, `unprotected: false`, and its part says nothing.
- *Reach:* it was there before for parts named over `http`; now parts named over `https` come so too.
- *Breaks:* `f79d4s`; `GradeNote` as in V1; the rule `validatorsFor` keeps in `src/advance.ts:475` ("one that came unprotected is asked for whole").

## Gaps

**V7. A refusal that came over `http` is told and logged as the source's own.**
- *Where:* `packages/intake/fetch/src/fetching.ts` (`askPublisher`, where `refusalOf` drops `observed`); `packages/intake/capture/src/advance.ts:1036` (`looked_absent`).
- *Evidence:* `https` can't be reached and `http` answers `404`: the member is told `source_refused`, `not_found`, and nothing says that the connection was unprotected; by reading, the log records `looked_absent`. Whoever stands on the way can so block `https` and have the record say that a document is gone. An address typed over `https` could not be made to say so before.
- *Source:* `f79d4s` speaks of the capture alone, so no entry is plainly broken; it is the case of a downgrade forced unsaid. Say it in the refusal and the look, or make such a look indeterminate.

**V8. A document published from Google Drive is asked over `http`.**
- *Where:* `packages/intake/fetch/src/fetching.ts:199` (the `published` shape goes as `publisher`) and `:120` (`secureOnly` for `drive` alone).
- *Evidence:* with `https` unreachable, `https://docs.google.com/document/d/e/…/pub` was fetched from `http://docs.google.com/…`.
- *Source:* `fetchAddress`, `contract.ts:881` ("Drive's file … asked over https alone, which their hosts offer"); `f79d4s`. The one case on it tries an `edit` address only.

**V9. `keepDocumentPlace`, a new contract item, has no test in its own package.**
- *Where:* `packages/intake/fetch/contract.ts:1775`; nothing under `packages/intake/fetch/test/` names it.
- *Evidence:* only capture's cases reach it. Its promises that one kept already is kept once, and that a site that is no host throws, are shown nowhere.
- *Source:* `z0v3vz` (each package is tested alone); `2nzkzj`.

**V10. A notice on `intake/fetch` is not taken.**
- *Where:* `docs/engineering/slices/port/s-small-fixes-port.md`, Notices, which counts three.
- *Evidence:* `canon notices 1hxbsq` now lists a fourth, `nr76d84nr` (`qpt20g`, harvest map item 377: the browser tool is not listed in the browsers' stores yet). It may be later than the report; it looks to ask nothing of fetch's code.
- *Source:* the task ("Take the open notices on the packages you change").

## Standards

**V11. Two cases have no citation above them.**
- *Where:* `packages/intake/capture/test/workers/connections.cases.ts:74` (new; it proves `f79d4s`) and `packages/intake/fetch/test/workers/fetching.cases.ts:595` (rewritten here; it proves `dmsfv8`).
- *Source:* `c5whws`.

## Checked, with nothing found
- **The fleet's count:** in the four packages nothing else counts or names the members wrongly. Elsewhere in the code only `packages/intake/file-safety/contract.ts:416` still says ten, which another session has.
- **Citations:** the titles of all 343 entries cited in the four packages match the canon.
- **A first fetch over `http`:** it is marked and graded C, through redirects, a rendering and an archive's files. A site that answers over `https` in any way, or is slow there, is asked nothing over `http`.
- **Workers safety:** no state kept in a module, no promise lost, clock and randomness passed in. The new column has its migration.
- **Brought from the old code:** no old ids, `TODO`s or foreign SQL.
