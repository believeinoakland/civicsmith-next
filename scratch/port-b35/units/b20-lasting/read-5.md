# Reading 5 of claude/sm-b20-lasting: the coordinator's last commits (b29618dd0, 90c94d5cf, 093593596, 95d1b7670)

Verdict: SOUND. Nothing found holds the landing. One line of the page names the wrong package (1), one read is still undeclared (2).
No test was run and nothing in the worktree was changed.

## The merges
Both are what git makes by itself: `git merge-tree` gives the same trees (954bc7254, 0b7d1b0de). No conflict was resolved by hand, and no file was changed by both sides, neither edge/words nor app/plane.
90c94d5cf brings documents alone. b29618dd0 brings Port's changes, app/plane and edge/words/src/words/outside/screens.ts among them; the branch's own words are in other files.

## 1. "Must act"
Every "none" is right. By line:
- `Keyholder`, `KeyGiveCode`, `KeyReturned`: fleet/agent takes `call` alone (send.ts:66), fleet/ai-tester `beginTest` and `endTest`, slice/web-search `version`, `begin`, `confirm`, `state`, `call`, `disconnect`. None of these six acts, nor its codes, changed. slice/ai-use changes only in its test's stand-in (test/workers/routes.ts); its src meets none of it.
- `ProgramFacts`: fleet/agent reads `program` and `modelTaken` alone, never `takesKey`. A program's account goes out as `by: "program"` whether by key or sign-in. Out of credit comes as `plan-limit`, which send.ts:379 has already ("limit"). Nothing to do.
- slice/ai-accounts: ui/entry uses `ownersAi` and `chooseAssistant`, ui/home and ui/settings `ownersAi`. None reads `AiChange`, `ConnectCode`, `confirmKeyEntered` or a key store, so `key_store_not_set_up` never reaches them. ui/home leads `reconnect_ai_account` to the connect screen and does no act itself.
- Activity codes: an `AiChange` is worded in one place, ui/ai/src/changes.ts, by edge/words' vocabulary. Both `key_store_begun` and `key_store_removed` have words there, and a change with no account is drawn without one.
- `AtGateway`: ui/document and ui/entry never read it. ui/document has the catalog only to name an AI.
- `ui/ai`: ui/interface only mounts the screens.
- `InstalledValue`: dist/installer alone, changed here.
- Not named, and rightly: app/plane gives the whole client to `gatewayKeys` and names no new code; slice/assistant and slice/restore use nothing that changed. `Unbound`, `KeyStoreAt`, `SettingName`, `WorkerConfiguration` have no user that the dry run counts; dist/bundler, which reads `workerConfiguration`, is changed here.

FINDING 1 (low; words of the page). "What is new is the row `anthropic-api`" stands under `fleet/provider-programs` `ProgramFacts`, but that row is in packages/dist/ai-list/facts/plans.json. What is new in fleet/provider-programs is that `programCatalog` says `takesKey: true` of `claude-code`, and that "credit balance is too low" is a `plan-limit`. The conclusion "none" holds:
- slice/ai-catalog reads the row whole (isTakenHere, list.ts:206-211: program_key needs takesKey);
- `doubtful` stays empty for the plan, since Claude Code's `words` is [];
- ui/ai names each way by `wayNamed`, and edge/words has `program_key`;
- no code reads plans.json, only dist/ai-list's own test.
For whoever keeps the list, not for this branch: an AI on the plan must state how it is asked by every way (list.ts:548-551), so an AI given on `anthropic-api` now needs an `asked` for `program_key` (adapter `program-claude-code`), or the list is refused.

Seen in dry-lasting.txt (20:11, before the page's commit): "contract notice on slice/case-checks: slice/norm-answers.isRuleToldOtherwise". It comes from claude/br-provision-out beneath this branch, not from this page. The other one, "dist/bundler: who must act is not stated", is met by the page's `InstalledValue` line; I did not run the dry run again.

## 2. packages/dist/installer/turbo.json
- test/dockerfile.test.ts is the only file of test/ or maker/ that reads outside the package by a path. `filesOf` lists `src` and `container` of `browser` and `provider-programs` and reads `container/Dockerfile`: exactly the four patterns. It reads neither package's .dockerignore, package.json nor contract. test/world.ts and maker/ read nothing outside.
- A change there now rightly runs the suite. `undeclaredReaches` gives nothing, for this package and for the whole repository. It is a weak witness here: the path it sees is `packages/fleet`, which any one of the four patterns covers. That all four are there I checked by reading.
- Width: the test takes the files' NAMES and the text of the two Dockerfiles, while the patterns count every file's content. So an edit within any src or container file of the two runs the suite though its outcome can't change. Turborepo can't count names alone, and the package is the measure (item 1222), so I would leave it. No pattern takes in a package that isn't read.

FINDING 2 (low; not new code, but newly able to matter). test/built.test.ts builds the page by src/build/page.ts, which reads every file of packages/ui/assets/src/files by `assetFile` of ui/assets. The path is made in another package, which README says the tool doesn't find: "declare those yourself". Until now the suite ran each time; now its pass stands when such a file goes or changes. The test asserts nothing of their content, only that the build succeeds, so only a missing file could be missed. A fifth pattern would close it: "$TURBO_ROOT$/packages/ui/assets/src/files/**".
The same test bundles the source of ui/shell, edge/words and others by esbuild. ui/interface declares such source (`packages/ui/*/src/**/*.ts`); dist/bundler doesn't. By the repository's rule code beneath counts by its contract, so I count that as no lack.

## Seen by the way
lasting-check.log: the suite of edge/words failed (say.test.ts:147): the word of `keyholder.lasting-give-code.key-not-accepted` says "Cloudflare doesn't know this as a working key", and "n't know" is barred. The coordinator's run, not mine; it must be mended before the landing.
