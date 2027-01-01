# br-lasting-key, reading 2 of c604d61b56, 16bf84bb50, 836cceaa29, 8b30c00d52 (31 December 2026)
Read whole against the code and the pages named, fetched anew. No test was run. Mends, and Arch's decision on ndaa5cdqj: 3cb276e3f8.

## Mended
1. **A setting that this build doesn't know was lost without a word.** The installer's PUT sent 24 names that it had; one that Cloudflare adds later (it added `byok_only` and `multiprovider_enabled` so) would have been left out, and the page says of the store and `authentication` alone that they stay. Now all is sent back but what the get page has and the update page doesn't take. If Cloudflare refuses that, nothing is changed and the update stops with its words; the other way was silent loss. `giveStore` of the keyholder had the same flaw and mend.
2. **Secrets shown.** Only `otel[].headers` and `stripe.authorization` were kept out of Cloudflare's words. An address of a collector may hold a key too, and so may any text of an unknown setting. Now every text is, but for eight settings whose texts are nobody's secret.
3. **"You enter a key the provider made for its own program"** is untrue of an Anthropic API key: now "You enter a key, and the provider's own program runs with it."
4. ndaa5cdqj as Arch decided: rows, a case for the environment, comments. The notice has what is done and left.

## Found right
- `https://developers.cloudflare.com/api/ai-gateway/gateways/methods/update/` and `.../get/`: the 24 names are complete; five are required, and a required null is sent as null. A null where the page allows none would be refused, with nothing changed.
- A change between read and write: read just before the PUT; milliseconds remain, or up to 30 seconds where Cloudflare is away and the PUT is asked again. The page offers no condition.
- A setting that the PUT refuses back: the work stops with `cloudflare_refused`, and the gateway stands as it was.
- **The key:** keyholder (sealed) -> `curl` as the program's user -> `.program-key` in a home folder made for one request -> read by the shell into the environment of that one program; no argument, no log, no host variable. The folder is deleted with the run; each sign-in has its own container and opener. The environment is made anew, so nothing is inherited.
- **The subscription's way:** `claude auth login` at a terminal, which never gets a key; its run has none, since its files have no `.program-key`. `code.claude.com/docs/en/authentication`, "Authentication precedence": by `-p` a key is always used when present, before the sign-in.
- "Credit balance is too low" and "Credit balance too low" (`docs/en/errors`) both read as `plan-limit`; the result's form is that of `messages.mts`.
- A plan with keys at the gateway and a program as well: the route is by the way of the account (`presentedBy`, `isAtGateway`, `formOn`), so the row's other ways go as before. The row is "Paid by use" in words, and may be lent.
- Nothing that item 1313 holds is touched, but for the three rows of plans.json.

## Left
- Whether `fedramp_level` and `fedramp_mode` survive a PUT isn't said by the page.
- `plan-limit` tells of a limit, not of missing credit: no code between the program and slice/ai-use tells the two apart. More exact words need the exchange, which is held.
