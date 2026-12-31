# `slice/ai-accounts` and the keyholder's key doors: blind verification

22 December 2026, commit `1a13ecd6` on `claude/s-ai-accounts2`, against `origin/main`. Judged against the canon, the contracts, the standards, the task and providers' public pages. The packages' tests were not run; each probe was new. No provider's or gateway's API was called.

**Not wholly blind:** the builder's report came with the diff and was read before the code. No finding rests on it. Item 369 is not in this branch's harvest map (it goes from 368 to 370), so (e) was judged by the task's words alone.

2 defects, 7 gaps, 3 on the standards. V1 to V4 matter most.

**Found sound.** Standing questions, exploring and the scheduler's choices are refused on a kept plan, with the provider's words; the member's own asking and the connection's test are served; another payer is used only once agreed, with the words in that refusal; the words bind only the ways they are stated for. No key or token reaches the main program by the change. No provider is named in `slice/ai-accounts`' code. No state between requests, lost promise, foreign SQL, old id or open-work mark was brought. The base addresses and paths agree with the providers' pages opened, save V6 and V9. OpenCode's two quotations stand on its pages.

## V1 (defect) `packages/slice/ai-accounts/src/calls.ts:85`, `stillServes`

A step chosen while its member asked can be paid by a kept plan after they have gone. `credential` judges again "what may have changed since the hold was given", but not presence. A hold lasts 30 minutes, and the scheduler may present any hold.

*Evidence.* Probe: a plan with `whilePresent`; `choose` in the member's session gives a hold; `credential` for that hold in the scheduler's class answers `ok: true` with the key's place. The scheduler's own `choose` on that account is refused. By reading: a newer list that adds the words does not stop an open hold either.

*Breaks.* Item 369 (e) as the task gives it; contract, `ListedPlan` ("they bind") and `AccountsForWork.credential`.

## V2 (defect) `packages/slice/ai-accounts/src/choose.ts:254`, `along`, and `:229`, `ENDS`

The provider's words are lost whenever the next account has the use switched off. Every new account has standing questions off, so this is the usual case for a member whose team also has an account. The refusal is `use_switched_off` and names the team's account; nothing says that the member's own plan was passed, or why. The same holds where the next account's provider is down or its room is taken (by reading).

*Evidence.* Probe: the member's kept plan alone, standing on: `while_present_only` with the words. Then a team account is connected with its defaults: `{"code":"use_switched_off","payer":{"kind":"team"}}`, no `whilePresent`. Ending the search there is `avjdqm`'s rule; saying nothing of the first account is the fault.

*Breaks.* The task ("says why with the provider's own words"); contract, `WhilePresentOnly`.

## V3 (gap) `packages/slice/ai-accounts/src/choose.ts:341`, `workOf`

A run that goes on after its member has left counts as their asking. A choice under a run's bearer is always attended, and nothing in `UseAsked` lets the caller say otherwise except `use: "standing"`, which also asks for another permission. The builder's report raises this; the contract and code hold no guard, and the contract does not warn the caller.

*Evidence.* Probe: `choose` under a run's bearer for a member, on a kept plan, answers `ok: true`. That the member may be gone by then is by reading.

*Breaks.* Item 369 (e); `avjdqm` treats work "that runs with nobody present" apart.

## V4 (gap) `packages/fleet/keyholder/src/key-doors.ts:1`, the whole file

The task's third part asked for adapters, built with recorded shapes. What was built is a table of addresses. No code writes a request or reads an answer in any of the three forms, and `fleet/agent` holds a contract only. Nothing checks that a chosen AI's `adapter` is a form its plan's door takes, so an AI listed with one form can be chosen on a plan whose door lacks it. Amp, Azure, Cursor, Devin, Factory, Tabnine and Warp, "yes" by key in `PROVIDERS.md`, have no door; the report gives reasons, and a question on all but Azure.

*Evidence.* `git diff --stat origin/main...HEAD`; `ls packages/fleet/agent` (no `src/`); `Chosen.adapter` is the AI's (`hold` in `choose.ts`), `Chosen.door` the plan's.

*Breaks.* The task, part 3; `251ejq`; `mcrxm7`.

## V5 (gap) `packages/fleet/keyholder/test/key-doors.test.ts:213`, the last test

The recorded answers prove nothing of the package. They are read by `READ`, which the test itself defines; from the package they take only that a door lists the form. `bound` and `conversation` are not asserted anywhere, so a wrong bounding field, or Go's required session header left out, passes every test.

*Evidence.* By reading: the file has no assertion on `bound` or `conversation`; the first test compares addresses alone.

*Breaks.* `2nzkzj`; the contract's promise on `KeyDoor`.

## V6 (gap) `packages/fleet/keyholder/contract.ts:170`, `KeyDoor.forms`; `packages/slice/ai-accounts/contract.ts:2172`, `Room`

A step's room is told as firmer than it is. `KeyDoor` says `bound` is "the field that bounds the tokens an answer may take". For xAI it leaves out what the model reasons, which is said only in a comment in `src/`. For Google it is `null`. `Room` still names only "a provider's own program, and some sign-ins" as taking no limit on an answer, though two API-key doors now belong there. So a limit in tokens or money can be overrun by a key's call, and no user of either contract is told.

*Evidence.* xAI's Chat Completions page: "only applies to visible output tokens (i.e. does not apply to tokens used for reasoning or function calls)".

*Breaks.* `59mdhw`; `xh1y8s`; contract, `Room`.

## V7 (gap) `packages/slice/ai-accounts/src/list.ts:208`, `BY_KEY`, and `:237`; `src/choose.ts:454`, `hold`

A door is tied to the wrong ways. (a) A plan whose key is kept by its owner (`reference`) is by key too, yet a door on a plan with that way alone refuses the whole list. (b) `Chosen.door` is answered whatever way the account was connected. An account signed in to by a program or the keyholder, on a plan that also takes a key, is given the gateway's door, though its call does not go there. The contract says neither.

*Evidence.* Probes: `ways: ["reference"]` with `keyDoor: "openai"` answers `list_malformed` at `plans[0].keyDoor`; an account connected by `reference` answers `door: "opencode-go"`. The sign-in case is by reading: `hold` never looks at `held.way`.

*Breaks.* `b0zwn2` (a key by reference); contract, `Chosen` ("`null` for a listed AI, which `door` or its adapter knows").

## V8 (gap) `packages/slice/ai-accounts/contract.ts:2359`, `ActEstimate`, `setAccountUses`, `setExploring`

A member can switch on what can never run, and is not told. `setAccountUses` with `standing: true` and `setExploring` with `yes` succeed on a kept plan with no sign of it. The estimate shown before a standing question is set answers the code alone, without the words, and `myAi.serving` judges attended work only. The words are in `aiCatalog`, if a screen thinks to look.

*Evidence.* Probe: both settings accepted; `estimate` answers `notServed: [{"step":0,"code":"while_present_only"}]`.

*Breaks.* The task ("says why with the provider's own words"); `jhjpfs`, whose switch then does nothing.

## V9 (gap) `packages/fleet/keyholder/src/key-doors.ts:172`, the `kimi-code` row

The row leaves out a form its named page gives: "Anthropic Compatible … Overseas: https://api.kimi.ai/coding/", with `https://api.kimi.ai/coding/v1/messages`. The page also gives `api.kimi.com` for China; the row does not say it is the overseas address alone.

*Evidence.* `https://www.kimi.com/code/docs/en/`, read 22 December 2026.

*Breaks.* Contract, `KeyDoor` ("`forms` are the forms the provider takes there").

## V10 (standard) `packages/fleet/keyholder/src/key-doors.ts:1`, header and rows

Facts stand without the source the header promises ("from the page named above its row"). The page named gives no bounding field for Bedrock, Hugging Face, Kimi Code, Meta, MiniMax, Moonshot, OpenCode (both) or Z.ai, nor for DeepSeek; for xAI's chat form it is on another page. For Alibaba the page named says `max_tokens`, and the row says `max_completion_tokens`. The values checked elsewhere are right (Alibaba, MiniMax, Moonshot, xAI and Z.ai, on their chat pages), so those need the page named. Bedrock, DeepSeek, Hugging Face, Kimi Code, Meta and OpenCode were not confirmed on any page.

*Evidence.* Each named page fetched and searched for `max_tokens`, `max_completion_tokens` and `max_output_tokens`. Pages that draw their text by script could hide one.

*Breaks.* `fleet/keyholder/CLAUDE.md` ("A row is written from the provider's own page"); the task (a fact stated with no source).

## V11 (standard) `packages/fleet/keyholder/src/key-doors.ts:75`, `:86`, `:89`, `:97`, and `test/key-doors.test.ts:8`, `STANDS_FOR`

What is not known is stated as known. Cloudflare's pages say to replace `https://api.cohere.ai/v1` and `https://api.x.ai/v1` with the gateway's address, while their examples add `/v1` again. The rows follow the examples, and `STANDS_FOR` records the bases as what the pages said. For OpenRouter the page's example has `/openrouter/v1/chat/completions`, and the row follows the text instead. Its pages for OpenRouter, Perplexity and Cohere show neither the `/responses`, the `/orchestrator` nor the `/compatibility` paths. That none of this was tried is said in the report alone, not in the contract or beside the rows.

*Evidence.* Cloudflare's provider pages for `cohere`, `grok`, `openrouter` and `perplexity`, read 22 December 2026.

*Breaks.* The task (a fact stated with no source); `xh1y8s`.

## V12 (standard) `packages/slice/ai-accounts/contract.ts:454`, `:700`, `:1216`, `:2207`, and `test/workers/presence.cases.ts:1`

(a) The contract promises that a step "for a member who is away" is unattended. No test passes such a context, so `|| away` could be deleted from `workOf` unseen. `instead` and `others` are not tried with a kept plan either. (b) Doc comments were edited without wrapping: `gatewayKeys`, `AccountUses`, `lendAccount`, `Chosen` and `choose` have lines well past the file's 120 columns, and `ListedPlan` and `UseAsked` are broken mid-sentence.

*Evidence.* A search of `test/` for `away`; the lengths of the lines.

*Breaks.* `2nzkzj` read with the contract's promise in `UseAsked`; the file's own form (`vg78jc`).
