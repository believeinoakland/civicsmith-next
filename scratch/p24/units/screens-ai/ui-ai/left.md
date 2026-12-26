# ui-ai: left by writer 1 of 5 (part 1 whole)

**Built:** `/home/user/ui-ai/packages/ui/ai`. contract.ts exports `aiProviders` alone; a screen is exported by the part that writes it. CLAUDE.md there says what each file holds and the seven rules. Joined to ui/interface (package.json, tsconfig, src/screens.ts under "`ui/ai`": add there). Words: end of edge/words' screens.ts, `screen.ai.*` shared, `screen.ai-providers.*` that screen's; use the same form (`screen.connect-ai.*` and so on), sorted.
**Shared, to be used and not written again:** `accountRow` (options: place, sets, administers, removed), `openingShown`, `warningDue`, `removedShown`, `moved`, `ownerGiven` in accounts.ts; `askWaits`, `attentionShown`, `standingsOf` in attention.ts; `catalogShown(catalog, whose, known)`, `termsShown`, `unattendedShown`, `trainingWarning`, `checksShown`, `checkNamed`, `partsFound` in listed.ts; `connectAt`, `whoseOf`, `isAccount`, `receiversOf`, `limitUse`, `loanUse`, `useByDay`, `estimateShown`, `totalsSaid` in parts.ts. `isAccount`, `useByDay` and `byId` have no user yet: parts 3, 2 and any; whoever is last takes out what stays unused.
**Addresses** (`AT`): connect is `/app/connect-ai/<plan or AIACCT-…>/<team|mine|project id>`; an account's id in the plan's place means connecting that one again.

**Texts for the contract, for the screens to come:**
- part 2 `aiForProject` `/app/project-ai/<project>`: narrowing, order, limits, checks, the project's own "no AI"; owners change, members read. canon s8y8kv
- part 3 `connectAi`: each way a plan offers, for a new account or one connected again; no key is typed where the main program could get it. canon 7gsw18. With the screen that takes up the way back.
- part 4 `yourAi` `/app/your-ai`: what serves the reader, or why nothing does; their accounts, loans, budgets, checks. canon 62q7rj
- part 5 `testAi` `/app/test-ai/<ai>` (jg6v82), `aiResults` `/app/ai-results` (npzxaq).

**For part 2:** AI providers says nothing yet of the material kept away (`ownersAi.keptAway`): it belongs in `stands`, told to every member. Limits stand read-only in an account's fold (`limitsOf`): `setLimits` goes there or in the numbered part "Limits and alerts" of the drawing. `ownersAi.federated`, `checks`, `allowed`, `sharesCounts`, `retests` are read and not drawn. The four numbered parts come after "Add an AI". ui-drawings.md has the package's part begun; compare the whole screen and complete it. rv0aqz asks the thirty days beside the month table (`layout("usage")`).
**For part 3:** links to it stand: `connectAt`, `againAt`. The switch refuses `warning_unaccepted`; `warningDue` draws the warning with its act.
**For part 4:** what waits of accounts that aren't the team's is shown there: AI providers only leads there by one line. Show all of it that isn't the team's, a project's too (their names aren't in `myAi`: say it is a project's account).
**For part 5:** `aiAttention`'s `test_done` has a test's id and no AI, so its way is `/app/test-ai` with none named; `gateway_name` leads to `/app/test-ai/<ai>`. ui/ai has no canon entry yet, so no notice was open to take. CLAUDE.md's list of keys is empty until `canon package-keys`. Not run yet: `pnpm check` whole, edge/words' tests. A notice stands open on ui/settings (3ckk14): read it when that package is changed.

**Look at a screen:** `node $S/bench/shots.mjs <readings.mjs> <address> <out prefix> [js]` with S this folder; readings as `bench/providers.mjs`. Draws desktop, phone and dark, prints the text. Tests: test/ai.test.ts (`drawn`), readings in test/given.ts.
In a `stack` or `box`, `together(...)` falls into separate lines: wrap a line in `layout("small")` or `paragraph`.
`reason: "none"` on every act of ai-accounts, ai-catalog and ai-use: they are reasoned and take none. None has a target, so no `on`.

**Contract changes elsewhere:** none. **Notices taken:** none.
**Decisions:** (1) No bar over all accounts: a total no op answers; tradeoff, the drawing's one figure is missing. (2) Bars of use are by money only where every call stated it in one currency, else by calls; tradeoff, the height's meaning changes, and the label says which. (3) What waits of an account not the team's isn't drawn on AI providers; tradeoff, one more step. (4) An account's settings fold beneath it, since drawn open five accounts would fill the page; tradeoff, a press. (5) `kernel/grammar` is imported for `JsonValue`.
**Questions for Bob:** none.
