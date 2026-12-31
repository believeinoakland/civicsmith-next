# br-lasting-key: what is left

Branch claude/br-lasting-key, from claude/br-provision-out 25420ff5. Pushed. **No test was run.** Types and biome are clean in the changed packages; runs/parse.mjs is clean for the changed files. `ids-final.txt` has the notices.

**Read by a second reader:** ace6307b09, dc03d734b3, 8938326ad1, d1b03730e5, 96dcef4d89 (reading-1.md), 0feae71d87 (reading 2, below).
c604d61b56, 16bf84bb50, 836cceaa29, 8b30c00d52 (reading-2.md).
3cb276e3f8 (reading-3.md).
**Nobody but its writer (the reader of reading 3) has read:** 9adb36c7eb (six files of dist/installer and fleet/keyholder; types and biome clean).

## Reading 2 (0feae71d87)
Sound. One mend: `store-refused` told everybody that "a smaller key was made for that gateway"; now only whoever made one is told to check it. The three cases were read against the code and the stand-in. Left as it is: a 403 to `verify` that came from Cloudflare's own firewall and not of the key would end the key wrongly; the administrator then makes another.

## Runs, for the lander (sorted anew by reading 3 against `git diff --stat claude/br-provision-out...`)
This branch opens eleven packages. The base has moved on since (25420ff5 to ad1ae32f) and merges without a conflict; edge/words alone is opened by both. claude/br-provision-out lacks 49 commits of origin/main: take main in before the first run.

**Here**, lowest first; each new or changed file by `pnpm -w once`, then the package's one `pnpm check`:
1. fleet/keyholder: new stored-key, lasting-key; changed keys, worker, client, release (world.ts and cloudflare.ts beneath them).
2. slice/ai-catalog: workers (own-ai.cases).
3. slice/ai-accounts: declared, gateway-keys, workers (new key-store.cases; connecting.cases, routes.ts).
4. slice/ai-use: only test/workers/routes.ts changed, for the types: the check alone.
5. edge/words: src, and test/unmet-types.ts, a file of types: the check alone.
6. ui/ai: new lasting.

**Left to ci**, since turbo.json names CHECK_HOST and a run here is made again there; typecheck alone here:
- dist/installer: new gateways, key-store; changed check, ending, platform, putting, release; `call.ts` is beneath calls.test. **It was listed as "here" before, and S/p18/runs/run-br-lasting-key-run.mjs still has it: take its line out.** worker.md's list of such packages lacks it, and app/browser-tool.
- fleet/provider-programs: host.test (two new cases; Claude Code joins the cases of a key).
- dist/ai-list: facts/plans.json. dist/bundler: contract.ts, src/programs.ts. ui/shell: src/brought.ts.

Not opened: app/plane. The contracts of the keyholder, provider-programs, bundler, installer, ai-accounts, ai-catalog and ui/ai changed, so ci counts their users too.

## ndaa5cdqj
Arch decided (31 December): the key stands on `anthropic-api` alone, and is in the environment of no subscription's run; built in 3cb276e3f8, with a case. The notice stays open for Bedrock, Google Cloud and Foundry; what is done and left was added to it. `canon notices --below fleet/provider-programs` will name it at the merge.

## Doubtful, for the readers
1. `PUT` of the gateway: `fedramp_level` and `fedramp_mode` are read and, by the page, can't be sent; whether they stay isn't said. A setting that this build doesn't know is sent back; should Cloudflare refuse it, nothing is changed and the refusal is told.
2. Whether a secret just made ("pending") can be told of at once. If not, the member meets `store-refused` and the secret is taken away again.
3. On `internal_id` I read the page as: `provider_slug` itself is the custom provider's id. If it is meant for the secret's name alone, the request is refused, and nothing is stored.
4. A 403 is taken for a lacking right, unless `verify` says that the key itself has ended; the pages name no status.
5. A form of a lasting key is sent with the page left, so what was typed for an AI that isn't listed is lost; the words say to do it first.
6. While `teamsKeyStore` is still being asked, the ordinary act for an AI key stands; pressed then, it refuses with `key_store_not_set_up`.
7. slice/standing-acts/src/expunge.ts:322 (`for (const of of`) is refused by Node's reader on this base: raised already (n8ycqs9v9), closes with joint 40.

## Where the key's value goes (each path followed in the code)
| Path | What holds it there |
|---|---|
| The browser's field | `handOver`: no listener, no state of the page; posted to the keyholder's address alone |
| The keyholder's public door (`browser.ts`) | read from the body, handed on to `LastingKey` within the same Worker; the way back carries `lasting`, `given` or a code |
| `LastingKey.give` | in memory while it is tried; stored only sealed (AES-GCM, key derived for this owner, `lasting-key` in the additional data) |
| `LastingKey.state`, `begin`, `lend`, `doubt`, `drop` | answer the state, a ticket, or the sealed text with a drawn serial; never the key |
| `byLastingKey` | opened for one act, in the `authorization` header to api.cloudflare.com alone; no redirect is followed |
| Cloudflare's answers | only the status, and named fields of a success, are read; a failure's words are dropped |
| Errors | nothing thrown is given on; no message names it |
| Logs | none written; `invocationLogs` is off |
| The main program (`client.ts`) | each answer is read field by field; an unknown one is `answer-unreadable` |
| slice/ai-accounts | arguments are `{}`, so a key passed to it is `arguments_malformed`; the changes hold `{}` |
| Tests | made-up values only; none in a case's name; messages say "a part of the key", never the key |
Proved in `lasting-key.cases.ts`, "the key given is kept only sealed…", by the key and three parts of it.
