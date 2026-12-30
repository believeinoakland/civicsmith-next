WAITS TO LAND: the canon fold of tc-contracts: `cvdzrd`, `pg8wrt`, `2qtvrv`, `y830vm` (on 25 December none says who may withdraw a complete copy, or what stops one; `qtwdp4caf` has no answer yet and stands as decided). All else is ready: branch claude/tc-export, pushed, no pull request opened. It merges with today's origin/main without a conflict; that merge isn't made, so the lander makes it.

# claude/tc-export: slice/export takes a complete copy (both writers)

## Done
- The contract is the paper whole, every item bound; the paper is out of splits/contracts.
- Signing (writer 1): `COPY_STATES` (src/asking.ts), the one table, with `standsOf` the one place that says how an asking stands; the tables and their migrations; beginExport, withdrawing, letting go; the log, notice and item; app/plane's `startExport` lines and its test; the words.
- Parts (writer 2): src/sources.ts (`takeSourcePage`, how far the parts are, forgetting a making); src/manifest.ts (`lacks` in every manifest; `signed` and `sources` in a complete one's; `completeExport`: judge, settle, then seal or forget, with nothing awaited between, then `letGo` or `armParts`); src/shapes.ts, verify.ts, page.ts, signed.ts (the manifest's new fields, the signature, every sealed page, lengths, `parts_sealed`, `signer_unknown`).
- `partsMade` is asked only while no page of a making is kept, and by `completeExport`, last of all.
- slice/restore: `readCopy` and `beginRestoration` refuse a complete copy as `kind_unread` themselves, whole or malformed; a reduced copy that lists a page of parts gets `sources_misstated`. tool/team-copy: `copyIn` reads `sources/<making>/<part>/<page>.bin`. Both tests' worlds are given what `startExport` takes.
- `found/part-locks` is a dependency of slice/export now (`lockOf`).

## Tests
- `pnpm check` on the five changed packages: all passed but one case of slice/restore, mended (its copy of an earlier release still carried `log.asking` and `lacks`); slice/restore then passed whole. edge/words' tests ran and passed. ui/settings' typecheck is clean. biome is clean. The last commit after that changes only the unit's page.
- New: test/complete.test.ts (a complete copy written by hand, malformed case by case), test/workers/complete.cases.ts (taken whole over the real intake/source-parts; parts made again after an expunging, and nobody told why). asking.cases.ts now walks all five acts from all eight states, over copies really completed. verify.test.ts lost its case that a complete copy is `kind_unread`; complete.test.ts has the case for an unknown kind.

## Contract changes against the paper
None. `canon merged --dry-run`: no contract notice would be raised. The five packages' key lists are current.

## Notices, to close by the pull request's number at the landing
n3f7kadte nabnj6w2t nap4j8g1v ng9whkjat njswq6e80 nmdz5sztv ntq0d6rf9 nxv0wrp77 (`nabnj6w2t` and `nap4j8g1v` ask nothing of this package's code). The page docs/engineering/slices/port/owed/tc-export.md says so too.

## Decisions, each with its tradeoff
- Signer accepted: administers by `custody`, and `keys.revoked` answers false; `null` (a key registered to nobody) isn't accepted. Judged by custody and not by the call's sight.
- `letGo` asks `endParts` for every complete copy signed here that is over, each time: one read a copy, and nothing to keep of which were let go.
- Parts of a copy ended by time or purge go at the next start or export begun, not when another is signed for.
- `sources_unready` tells every table that isn't ready, as pairs of facts. When completing it is judged after the manifest and before the signer.
- `completeExport` judges and seals in two transactions of one unbroken stretch, since `partsMade` can't be called within one.
- The signature check answers `signature_fault` also where the runtime refuses the cryptography, so that a hostile copy never makes a check throw: a runtime without Ed25519 or P-256 would blame the copy.
- A manifest whose `sources` state no page a part is malformed; an empty list of locks is not, since the contract doesn't say so.
- slice/restore's refusal looks at the raw `kind`, so a malformed complete copy is still `kind_unread` there, as before.
- A flaw mended in app/plane: `teamDay` always gave UTC's day. No test was added for it.

## Not proven by a test
- That a stop between two calls comes to the same rests on nothing being awaited between them; no test breaks a call off there. A lost answer is covered for beginning again and for completing again.

## Questions for Bob
None new. `qs50tj6m6` and `qtwdp4caf` were still open when last looked at (25 December). Nothing was built for `complete_copy_only`, and no table changed its class.
