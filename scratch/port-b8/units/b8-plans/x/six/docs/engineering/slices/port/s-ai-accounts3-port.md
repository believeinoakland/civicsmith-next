# AI accounts: unattended work on every plan, keys given to providers' own programs, and nine more programs

23 December 2026, branch `claude/s-ai-accounts3`. No provider was called and no account was used. Programs were downloaded and run only inside containers with no network, against a stand-in for the provider.

## Done
1. **Items 376 and 378.** Every plan states, once for each of its ways, whether unattended work is `allowed` (with a condition where there is one), `ruled_out` or `not_clear`. The last says why: two meanings, silent, not read, or not judged to this standard. A list that leaves it out is malformed. Only `ruled_out` refuses, with the words. An account shows its own answer, so the member sees it where they switch such work on. No provider is named in code, and no value is loaded: the values are `UNATTENDED-RESULT.md`'s, for the list's keeper. The "ruled out" tests use invented words.
2. **A key given to a program** (item 313): `openKey` of `fleet/provider-programs`, and the way `program_key` of `slice/ai-accounts`. The key goes from the browser to the keyholder's form, and by `curl` into a file of the program's own user. The host never reads it.
3. **Nine programs**, 19 → 28. All nine have something usable.
4. **The §6 text of `s-ai-accounts2-port.md`** is corrected. This unit's is below.

## The programs
| Provider: program | Connects by | How far known |
|---|---|---|
| DeepSeek: DeepSeek Harness 0.3.0-rc.4 | sign-in; the member brings back an address | run |
| Moonshot: Kimi Code 2.10.2 | sign-in, code shown | run |
| OpenCode 2.6.7 | sign-in, code shown | run, sign-out too |
| Poe: Poe Code 20.0.8 | sign-in; an address brought back | run |
| Factory: Droid 1.39.0 | sign-in, code shown; or key | run, both |
| JetBrains: Junie 26.12.2 | **key alone**: it signs in only on its own screen | run |
| StepFun: Step Code | sign-in, page only | **read**: its download host is blocked in this session |
| Xiaomi: MiMo Code | sign-in, code pasted | **read**: the same |
| Warp: Oz CLI | sign-in, page only; or key | **read**: the same. Its tools can't be turned off |
| Amp, Cursor, Devin, Tabnine | sign-in, as before; now also a key | the key's name was read in their documents |

"Run" is against the stand-in, never with an account. Running them changed five adapters that had been written from documents: Junie would not have started at all; Droid ignores its tool switches over the protocol, and does have a sign-in; DeepSeek still offered a tool; Kimi's failed sign-in ends as if it had worked; OpenCode's sign-out needs an id.

## Tests
| Package | Before | Now |
|---|---|---|
| `slice/ai-accounts` | 240 | 249 |
| `fleet/provider-programs` | 97 | 120 |
| `fleet/keyholder`, `dist/ai-list` | 101, 56 | the same; one of the 56 is passed over, since this machine has no `ssh-keygen` |

None dropped or weakened. The test of `whilePresent`'s form became two for `unattended`; `presence.cases.ts` is now `unattended.cases.ts`.

## Contract changes
| Item | Users |
|---|---|
| `ListedPlan.unattended` (required), `Unattended`, `UnattendedBy`, `TermsRead`, `AiAccount.unattended`, in place of `whilePresent`, `WhilePresent`, `PresenceWords` | `dist/ai-list` |
| `while_present_only` → `unattended_ruled_out`; `ChooseDetail.whilePresent` → `ruledOut` | `slice/assistant` |
| `ConnectWay`, `SignInWay` + `program_key`; a plan that names a way twice is malformed | `dist/ai-list` |
| provider-programs: `openKey`, `KeyOpened`, `OpenKeyCode`, `ProgramFacts.takesKey`; `signInEnds` may be `null`; `SignInEnd` + `address-pasted`; `way-not-offered` | `fleet/keyholder`, `slice/ai-accounts` |
| `fleet/agent`: `AiAsked.door` | `slice/assistant` |
| `lendAccount` + `seal_key_missing`, `secret_unreadable`; `AI_PROGRAM_LOAN_PURPOSE`; `NotLendable` no longer for a key in a program | none yet; the composition root binds the new purpose |
| `credential` + `no_ai_offered` | `slice/assistant` |
| `slice/assistant`: `attendRun`, `ATTENDED_MINUTES`, `RunWait` + `member` | none yet |

## Notices taken
- `slice/ai-accounts`: `nc480bns6`, `ng41fq43d`, `nmdp5rkb5`, `nvyv5200j` (built or cited anew); `n21z4bdk9`, `nts61db2s`, `nx7w29x9a` (nothing to change).
- `slice/assistant`: `n7zs5pg99` (built). `fleet/agent`: `n4y4t14gh`. `fleet/keyholder`: `nape0yq5j`, `n9g77fn55`. `fleet/provider-programs`: `njz5xardn`, `nakas2p8x`. `dist/ai-list`: `nje6jp26x`, `nacw2nb9d` (all nothing to change).
- **Left open:** `nfq5styyf` (`dist/ai-list` still tells Bob by e-mail; `OWED.md` says the means is undesigned), and the other notices of the assistant and its worker, which came with other units' folds. None was marked closed in the canon: this unit was told not to fold.

## Decisions
1. **A key's place is a kept file, put in the program's environment by a shell.** *Against:* whether the key is good shows only at the first answer. *For:* nothing of ours reads it, and nothing is asked of a provider before.
2. **A key in a program is lent as any API key is** (`qbsdjh`). What opens it is sealed a second time, to the team, only while the account is lent, and each opening is judged first. *Against:* while it is lent, only that judging, and not the seal, keeps it from other members; and one key's program answers one step at a time, so its lender may wait for a teammate.
3. **Whether the member is there is said by the page that shows the run** (`attendRun`), once a minute, and holds for three. *Against:* a lost message stops such a plan's work early; it never goes on too long.
4. **OpenCode's sign-in is taken out of its database,** which holds conversations too. *Against:* a token renewed in an answer that is cut off is lost, and the member signs in again.
5. **Droid is asked by its own lines, not the protocol,** so that its tools are off. *Against:* its answer comes whole, not in pieces.

## Questions and what others owe
1. **Before Step Code, MiMo Code and Oz are offered,** run each against the stand-in, where `static-openapi.stepfun.com`, `mimo.xiaomi.com` and `app.warp.dev` can be reached. Given how the others went, expect faults.
2. **Before a key for Cursor is offered,** run its program with one: no page read says that `agent -p` takes it (see "What was read").
3. **The list's keeper:** `UNATTENDED-RESULT.md` gives no page for a "silent" row, and the list needs the pages read. **The images:** DeepSeek Harness and Kimi Code need `--build-arg NODE=node24`.
4. **The composition root** binds `AI_PROGRAM_LOAN_PURPOSE` beside `AI_PROGRAM_SIGN_IN_PURPOSE`.
5. **The assistant's desk** chooses the step again when `credential` answers `no_ai_offered`. Its contract says so now; its code is still to be written.
6. **Folds for the architecture role,** made on 23 December as `cgknm95es` (`../folds/u01-key-for-a-providers-program.json`). All follow from item 313, and `mwzw51` already allows what they would say:

| Entry | Says now | Should say |
|---|---|---|
| `1yvbjm` | A key goes to the gateway's store | Or, for a provider's own program, to the keyholder, which keeps it and gives it to that program while it runs |
| `b0zwn2` | From the screen a key goes straight to Cloudflare's store | The same; its title speaks of the gateway, so a sentence that a key for a provider's own program goes to the keyholder instead |
| `rkzt3a` | The keyholder takes "two other keys" | Three: the third for a provider's own program, sealed and kept until the account is disconnected |
| `3z91de` | A member signs in to a program | Or gives it a key by the keyholder's form; it is kept and destroyed as a sign-in is |

## What was read
All on 22 and 23 December 2026. The terms, with their pages, are in `../survey/provider-terms/`. What `reach.ts` lets out for each program is from the source or page named here.

| Program | Pages | Source, or what was run |
|---|---|---|
| DeepSeek Harness | - | [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) 0.3.0-rc.4: [commands](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cli-help.md), [account](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/account.md); `packages/account/deepseek-account/src/protocol.ts` for its hosts |
| Kimi Code | [command](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html), [providers](https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/providers.html), [files](https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/data-locations.html) | [MoonshotAI/kimi-code](https://github.com/MoonshotAI/kimi-code) at `93c9c802`: `packages/account/src/region.ts` |
| OpenCode | [command](https://opencode.ai/docs/cli), [providers](https://opencode.ai/docs/providers) | [anomalyco/opencode](https://github.com/anomalyco/opencode) 2.6.7: `packages/core/src/models-dev.ts` |
| Poe Code | [README](https://github.com/poe-platform/poe-code/blob/main/README.md) | [poe-platform/poe-code](https://github.com/poe-platform/poe-code): `packages/poe-oauth/src/oauth-client.ts`; npm `poe-code` 20.0.8 |
| Droid | [headless](https://docs.factory.com/droid-exec/overview.md), [its protocol](https://docs.factory.com/droid-exec/stream-jsonrpc-reference.md), [all pages](https://docs.factory.com/llms-full.txt), its network page among them | npm `droid` 1.39.0, run |
| Junie | [command](https://junie.jetbrains.com/docs/junie-cli.html), [headless](https://junie.jetbrains.com/docs/junie-headless.html), [parameters](https://junie.jetbrains.com/docs/parameters.html), [environment](https://junie.jetbrains.com/docs/environment-variables.html), [agents](https://junie.jetbrains.com/docs/junie-cli-subagents.html) | Release 3110.7, run; its host is the one it was seen to call |
| Step Code | [README](https://github.com/stepfun-ai/step-code/blob/main/README.md) | [stepfun-ai/step-code](https://github.com/stepfun-ai/step-code) at `ed1d6c0a`: `packages/providers/src/step-provider/login-client.ts`, `packages/coding-agent/src/step/business-environments.ts` |
| MiMo Code | [README](https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md) | [XiaomiMiMo/MiMo-Code](https://github.com/XiaomiMiMo/MiMo-Code) at `0abd2133`: `packages/cli/src/provider/xiaomi-family.ts` |
| Oz | [keys](https://docs.warp.dev/agents/cli/oz-cli/api-keys/), [command](https://docs.warp.dev/_llms-txt/warp-agent-cli.txt), [automation](https://docs.warp.dev/_llms-txt/automation-platform.txt) | [warpdotdev/warp](https://github.com/warpdotdev/warp/tree/576c20c7c7a9ae8d7d6c03fc97dadf9c68c03dc6) at `576c20c7`: `crates/warp_core/src/channel/config.rs` for its hosts; `crates/warp_server_auth/src/credentials.rs` and `crates/warp_server_client/src/auth/session.rs` for Google's two |

**The four added keys.** Amp, `AMP_API_KEY`: [execute mode](https://ampcode.com/docs/markdown/cli/execute-mode). Devin, `WINDSURF_API_KEY`: [commands](https://docs.devin.ai/cli/reference/commands.md), which says it of the server for editors. Tabnine, `TABNINE_TOKEN`: [quick start](https://docs.tabnine.com/main/getting-started/tabnine-cli/getting-started/quickstart.md) and [GitLab](https://docs.tabnine.com/main/getting-started/tabnine-cli/git-integrations/gitlab-ci.md). Cursor, `CURSOR_API_KEY`: [service accounts](https://docs.grok.com/build/agents-window/account/enterprise/service-accounts.md), of its workers, and the README of [`@cursor/sdk`](https://registry.npmjs.org/@cursor/sdk) 1.6.1. The pages read for its command line now lead to another program's, and name no key of Cursor's.

## Text for a harvest map §6 item

Recorded as item 387.

**Unattended work as a property of every plan, keys given to providers' own programs, and nine more programs** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-ai-accounts3-port.md`). It carries out items 313, 376 and 378. (a) *Every plan states its answer once for each way of connecting, and a list that leaves one out is refused whole.* *Tradeoff:* one plan with no answer stated holds up the list (one nobody has judged states "not clear"), against a gap nobody sees. (b) *Amp, Cursor, Devin, Tabnine, Factory, JetBrains and Warp can be given a key inside their own program.* *Tradeoff:* a wrong key shows only at the first answer, and while such an account is lent, what opens its key is sealed to the team and not to its member (`qbsdjh`). (c) *The own programs of DeepSeek, JetBrains, Kimi Code, OpenCode, Poe, StepFun, Xiaomi, Factory and Warp are added.* JetBrains' takes a key alone. *Tradeoff:* nine more programs to follow as they change. (d) *A run counts as attended for three minutes after the page showing it last said that its member is there.* *Tradeoff:* a lost message pauses work on a plan that allows none unattended. *Not proved:* no account was used. Six of the nine were run against a stand-in; StepFun's, Xiaomi's and Warp's were only read. The keys for Amp, Cursor, Devin and Tabnine were only read about, and no page read says that Cursor's program takes one. Running these is a test within the first build, and puts nothing off (item 313).

## Fixes
Of the ten findings of [the blind check](s-ai-accounts3-verify.md), ten are fixed and none rejected.

- **V1, fixed.** A way that the program, or the keyholder's provider, doesn't have in this release leaves out that plan alone. A sign-in of the wrong kind is still a malformed list. Two assertions of `list.test.ts` that held a whole list refused for this now hold the one plan left out, as `qwxs1r` asks.
- **V2, fixed.** A key in a provider's program can be lent, and its loans go on when it is given again. An account signed in to in a program still can't be: that sign-in is a person's own, and the older contract and test stand.
- **V3, fixed.** Kimi Code and OpenCode quote their providers' words. So does Qwen Code, which `UNATTENDED-RESULT.md` finds just as unclear and the check didn't name.
- **V4, fixed.** `credential` refuses `no_ai_offered` for a plan or an AI this release can't read, with or without the member there.
- **V5, fixed.** "What was read" is added. Two of Oz's three paths at Google are in Warp's source, as cited there. The third, `accounts:lookup`, is asked for nowhere in what was read, and is let out no more.
- **V6, fixed.** Two cases in `lending.cases.ts`: lending, serving, closing and lending anew; and loans that go on as the key is replaced.
- **V7, fixed.** The four folds are named under "Questions and what others owe".
- **V8, V9, fixed.** The contract says that a way named twice is malformed, and states the rule in force for exploring, and in two more places that had the old one.
- **V10, fixed.** Both comments say what the words are, and nothing of when.

## Landing
`main` at pull request 269 is merged in. Both sides had changed `slice/ai-accounts` alone: its 251 tests pass, two of them `main`'s. The whole tree type-checks. What others owe is in [`OWED.md`](OWED.md). Item 368 had not merged by then; nothing here speaks of a person's credit, only of a gateway's or a provider's money credit. There is no question for Bob.
