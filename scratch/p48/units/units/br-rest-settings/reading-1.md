# br-rest-settings, first reading

No test was run. Types pass for edge/words, ui/settings, ui/entry, kernel/credentials, found/jurisdictions and all beneath them (5 minutes; types-1.txt). ui/home, ui/feed, app/plane, ui/interface weren't typechecked again: what the mends change in contracts is a comment.

## Mended
1. `ui/settings` tools: Sentinel's `endpoint` was helped and judged as a `host`, "its name and its port". `fleet/file-scanner` (`src/tools/check.ts`, FORMS.endpoint) refuses a colon, while `add_security_tool` takes it, so the tool would have been added and then failed. Each has its own rule, help and sentence now; two new words; the case in first-walk.test.ts holds it.
2. `screen.members.ties-says` said that nobody but the member and administrators sees their ties. A project that the member told does (`ttfbje`). It says now what Your ties says: inside the team, here.
3. Verdict phrases: "The clerk says the office is late and is a liar" and "The Tribune reports the mayor is elected and is not credible" would have been refused, though they only tell what another said, which the older phrases let pass on purpose. Cost: "The office told us nothing and is a liar" passes too.
4. RULES.md's rule 8 taken out (br-rest-matter brings it), and its line in body.md.
5. Comment lines of the contract; ui/settings CLAUDE.md, whose table biome would have stopped at; one word of the handle's sentence.

## Read and right
- `twoHoldRecoveryCodes`: session, then administrator by the call's sight; answers one boolean. A team of two administrators can conclude about the other from their own codes: no wording avoids that, and the canon asks for the answer (`btggfk`).
- Ties: `ties_of` answers anybody but the member and administrators as one with none; the screen asks only for administrators and draws no act. A name changing in the roster never shows one member's ties under another: the shell drops an answer once the ask differs.
- Device: one of three words or nothing; anything else is refused before the attempt is counted. Only the member reads it, in their list and their item (addressed to them alone). "Where" isn't told (`b6rdve`).
- Hosting account: `hosting_holder` refuses whoever doesn't administer, and both screens ask and draw it for administrators only. `2hqff5` asks for just that: who, and when.
- Migration: one nullable column, by the same road as `browsers`' second step; old rows read `null`; an old session in the new-browser item reads "new_browser".
- Contribute ticked: `bx2yc3` ("the default") and `vdg0d2` (a default is visible and changeable) were entered after `jszacq` on 19 December, and `rykj8f` says it of the key and the link; by Bob's rule of 17 December the latest governs. Only administrators invite or make a link or key; an administrator's invitation has no such boxes; a member with nothing keeps nothing ticked. It is still a session's reading, not Bob's words.
- Bias: for an address that is no project the screen stops earlier, so nothing waits forever.
- Older cases of ui/settings, ui/entry, kernel/credentials, edge/words, found/jurisdictions, ui/home, e2e: none contradicts. New cases held field by field against the parsers; `say.test.ts` needs nothing (no new item sentence has a placeholder).

## The lockfile
A changed pnpm-lock.yaml makes only those packages due whose own part of it changed. `tools/build-cache/src/lockfile.ts` (`givenTo`) takes a package's own importer and the outside modules beneath it, skipping `link:`; Turborepo does the same for the task's hash (README, "What a pass rests on"). Only the importer of ui/entry changed, and its suite is due by its code anyway. No other suite, and no type check beyond those its code makes due. So the dependency stays. The one cost: each worktree that takes this in runs `pnpm install --frozen-lockfile` once (`src/cli.ts`, the installed modules must be the lockfile's). Settled by reading; no hashes were compared.

## Left
- As left.md: row 9 after money, and the two things not closed.
- `screen.members.removed` stays on Members for the visit even if the same member is made administrator again meanwhile. Needs every administrator's word within one visit; not mended.
- An administrator's invitation withdrawn by hand and one that stopped read the same sentence, which names both.
- ui/shell's contract is 100,509 bytes, over the limit; not touched here.
