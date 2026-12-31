# br-ai-queue: account

Built: point 2 of design-nw7g5vgd9.md. slice/ai-use src/items.ts, one producer `ai_accounts_waiting` over `waitsFor` (was `allFor`) of src/attention.ts.

Changed in the design:
- Its point 6: a question to explore is filed under the question, not under the account's project or the installation. Another owner's stop is filed under the installation, since the charge fell on the team.
- Its point 2: `stopped` goes to administrators alone, though `aiAttention` also tells the account's owner, who can't clear it. `removeAccount` / `removeOwnAi` resolve reconnect, warning and gateway name too.
- Its point 5: keys are account + since (day for exploring), the AI's id for the gateway name. The kind's id already tells the kinds apart, and a plain digest was not needed.
- Its point 7: the question's words come by a new start part, `questionWords`; `null` raises nothing. The estimate goes as an amount and currency only where the money is whole and in one currency, else as calls.
- Not in the design: `explore_ask` gets a column `asked_at` (a second migration step), as the feed marks what is new by when it was raised. A row without it counts from its day's beginning.
- Outside the packages named: `ui/home`. acts.ts (5 rows and where they lead), home-areas.ts (4 kinds under Administration; the question stays Investigation), item.ts (`PAGELESS`). Without the rows the items led nowhere.

For the reader to look at:
- An item of a project's account is left out if the project isn't in the call's sight, so that one race can't withhold the whole page.
- A stop of an account whose name the caller doesn't hold has the subject kind `ai_account_stop` with no title, since a `null` title on `ai_account` would claim that it has none.
- Each reading of the queue now works out the limits' use of the caller's accounts too, as `aiAttention` does. Not measured.
- No test in app/plane or ui/home was added: the hold, the words and the rows are held by the type check and the tests that stand (names, bound, say).

Checked: `pnpm check` of slice/ai-use, ui/home, edge/words, app/plane passed after the last merge of main; package-keys and biome pass; `canon merged --dry-run`, run before that merge, raises no contract notice.
