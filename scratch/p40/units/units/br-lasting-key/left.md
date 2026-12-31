# br-lasting-key: what is left

Branch claude/br-lasting-key, from claude/br-provision-out 25420ff5. Pushed. **No test was run.** Types and biome are clean in the changed packages; runs/parse.mjs is clean for the changed files. `ids-final.txt` has the notices.

**Read by a second reader:** ace6307b09, dc03d734b3, 8938326ad1, d1b03730e5, 96dcef4d89 (reading-1.md), 0feae71d87 (reading 2, below).
**Nobody but their writer has read:** the four commits after 0feae71d87 (c604d61b56, 16bf84bb50, 836cceaa29, 8b30c00d52).

## Reading 2 (0feae71d87)
Sound. One mend: `store-refused` told everybody that "a smaller key was made for that gateway"; now only whoever made one is told to check it. The three cases were read against the code and the stand-in. Left as it is: a 403 to `verify` that came from Cloudflare's own firewall and not of the key would end the key wrongly; the administrator then makes another.

## Runs, lowest first (each new file first by `pnpm -w once`, then the package's one `pnpm check`)
1. fleet/keyholder: new test/stored-key.test.ts, test/lasting-key.test.ts. Changed: keys, worker, own-ai (by world.ts), client, release.
2. slice/ai-catalog: a row more in two lists of test/workers/own-ai.cases.ts; list.test.ts now has claude-code as the program that takes a key.
3. slice/ai-accounts: new test/workers/key-store.cases.ts, which runs in test/workers.test.ts with the others. Changed: declared, gateway-keys, connecting (one code), routes.ts. `KEYED` is claude-code now, in place of cursor: read, nothing rests on which.
4. slice/ai-use: test/workers/routes.ts changed, for the types (three methods never asked); `KEYED` as above.
5. edge/words: test/unmet-types.ts gained `LastingKeyState`; bound.test.ts judges the new types.
6. ui/ai: new test/lasting.test.ts; ai.test.ts unchanged.
7. dist/installer: new test/key-store.test.ts, test/gateways.test.ts. Changed: check, ending, putting, release, platform.
Left to ci: fleet/provider-programs (one new case in host.test.ts; Claude Code joins the cases of a key), dist/ai-list, dist/bundler, ui/shell, app/plane. The contracts of the keyholder and of provider-programs changed, so ci counts their users too.

## ndaa5cdqj
Built as the notice says; what is open for Arch stands in body.md (the clouds' sign-ins; which row).

## Doubtful, for the readers
1. `PUT` of the gateway: a setting that the update's page doesn't list (`fedramp_level`, `fedramp_mode` are read and can't be sent) might be lost. Once only, where the gateway has no store.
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
