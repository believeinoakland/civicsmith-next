# ui/case: left for the next writer (after part 1 of 5)

Built, on claude/ui-case (worktree /home/user/ui-case, on claude/six-case-signing + origin/main of 27 Dec, merged once):
- `packages/ui/case`: contract.ts exports `theCase` alone; src/ops.ts, parts.ts (shared), case*.ts (see CLAUDE.md, "What is where"). Case is joined to ui/interface (package.json, tsconfig.json, src/screens.ts). Words `screen.case.*` stand at the end of edge/words' screens.ts, before `...OUTSIDE_SCREEN_WORDS`.
- docs: port/ui-drawings.md "`ui/case`", port/owed/ui-case.md. Keep both current by part.
- Tests: test/ops.test.ts (add each new package there), test/case.test.ts with test/a-draft.ts, drawn.ts. All pass; ui/interface's test passes.

Text for contract.ts, to be added by the part that builds each (each `defineScreen(...)`, with its canon line):
- `reviewCopy`, `/app/review-copy/<project>/<draft>` (mxpb5m): the draft as a reader is shown it, marked first as neither signed nor published, what it leaves out, what a publication would still need, sharing it by a link shown once, and what came back.
- `ceremony`, `/app/publish/<project>/<draft>` (cg6zej): publishing one edition, for an owner with a registered key; first what would refuse it, writing nothing; it can't be undone. Opens kind `prepared_case`.
- `docket`, `/app/docket/<case>` (bpbtr1): a published case's filings and public entries, inside the team. Opens kinds `case` and `filing`.
- `importedCase`, `/app/imported-case[/<imported>]` (czthvc): another team's case. Opens `imported_case`, `imported_edition`, `bringing`.
`AT` and `at()` of parts.ts have all five addresses already. LINKS TO THEM STAND ON CASE NOW (review copy, docket), though nothing opens them before their part.

Kinds of the items (their `subject`): `case_draft` (Case opens it; `/app/case/<DRAFT-...>` alone finds its project), `prepared_case`, `case`, `filing`, `inbox_item` (ui/intake's), `credit_ask` (part 2: the member's own choice, `creditAsked`; nobody opens it yet; may belong to somebody who isn't in the project, so it needs an address of its own shape: `/app/case/<ask>` can be told by not being PROJ- or DRAFT-).

For part 2 (Case's needs, and Review copy):
- case-needs.ts shows every fault and want with its place; the acts (readyEvidence, leaveOutOfCase, sayHowTheyKnow, homeDetails/checkHomeDetails, acknowledgeForCase for selfAttested and ownMatter, credits, askForCredits, sold text) go into `wantRow`'s `says`. The conflicts' acknowledgment is done in case-tensions.ts.
- Not shown on Case yet: `copy.covered`, `copy.unshown`, `carried` comments and the part `comments` of the draft (which comments the case carries), `checked.notices`, `checked.documents`, `checked.concerns`. Notices belong to the ceremony, `covered` and `unshown` to Review copy.
- `checkCase` is asked with `opens: "closed"`; the real choice is the ceremony's.
- Words expunged of a draft: `expungeFromDraft` belongs to Review copy; Case shows `expunged` where a part's `removed` stands.
- Compare Case with its drawing whole once more; /tmp/.../ui-case/shot.mjs with fix.mjs does it: `node shot.mjs fix.mjs /app/case/PROJ-1/DRAFT-1 draw/x both light` (CAP=12000 for a tall page; POS=joined, ASIDE=1, EMPTY=1), then look at crops.

Must know:
- `then` of an act gets `{ written: … }`, not the answer. `subsection` takes a word alone. A row without a `mark` squeezes on a phone. `icon`s: packages/ui/assets/src/files.ts.
- An `each` may not be the ask given to another `each`; the asks it makes may be.
- Evidence of a copy is AsData: `evidenceOf` gives it typed.
- tsc: `npx tsc -b packages/ui/case/test`; Biome: `npx biome check --write packages/ui/case`. `c.sh` in this folder is `canon`.
- `mhq2kj` is "Draft a review copy" (Review copy's), `872ndz`, `g13t55` hold for it too.

Contract changes: none of others'. edge/words: `case-document`'s `act` has its own words now (users: ui/published, better for it; none must act).
Notices taken: none stood on this package. Notices raised: none.
Decisions with tradeoffs: owed/ui-case.md, "Decided". The kept part "Which draft" is a menu that opens the chosen draft at once.
Possible questions for Bob: none.
For the last writer: fold the package's entry, then `canon package-keys` (the markers in CLAUDE.md are empty); the "Owes" rows of ui/projects (Prepare a case, drafts, cases, docket, dashboard, other teams' cases) and of ui/question and ui/home.
