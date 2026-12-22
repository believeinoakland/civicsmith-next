# `fleet/keyholder`: the contract and the program

22 December 2026, on `claude/s-keyholder`, for harvest map §6 items 333 to 335. The package did not exist: the contract, the code, the tests and the canon entry are new. Typecheck, 40 tests and biome pass. No real account, token or provider was used, so no provider's flow is proved against the provider itself.

## What it does
- **Two doors.** The main program's binding names an entrypoint with no public address (`version`, `begin`, `confirm`, `state`, `call`, `disconnect`). The public address takes only what a browser brings, and sends the browser on to the main program.
- **Connecting.** By the provider's sign-in (OAuth code with PKCE), sent back to the keyholder or pasted as an address; or by a token entered in a form that posts straight to it. The main program gets a receipt and confirms it in the member's own session, so nobody can have another person's account connected to theirs.
- **Calling.** By a route's name in the provider's row, so the token goes only to whole, fixed addresses. The answer is streamed; only named headers are given on; a token the provider repeats becomes `***`. No redirect is followed.
- **Renewing.** Five minutes ahead, once for all callers; once more on a 401; and halfway to the end of an unused sign-in. Disconnecting erases first, then asks the provider to withdraw the token.
- **Rows.** `openai-chatgpt` (first), `openrouter`, `huggingface`, each read on the provider's own pages. Codes for item 333's two limits: `keyholderLimits`.

## What Cloudflare's secrets do, and do not (pages read 22 December)
They keep the one sealing key, encrypted and shown to nobody once set. They **cannot keep the tokens**: a program reads a secret and cannot write one, so writing would take an account credential able to write every secret; each secret is bound by a deployment; a store holds 100. So each token is sealed (AES-256-GCM, a key for each connection) in the keyholder's own storage. Our program does open tokens, in memory, to use them. An erased token stays sealed in Cloudflare's recovery copies for up to 30 days.

## What OpenAI's registration needs: settings only, both forms built
- **Approved by OpenAI:** `REGISTRATIONS` `{"openai-chatgpt":{"by":"client","client":"<id>"}}`, a client secret if issued, and `<ADDRESS>/return/openai-chatgpt` registered as the return address. The member signs in and comes back.
- **Self-registered (open source):** `{"by":"self","name":"Civicsmith"}`. OpenAI then returns only to `127.0.0.1` on the member's computer, so the member pastes the address of a page that fails to load. Whether a team's copy may use this is Bob's and OpenAI's.

## Tests
Old tests kept: 0. The old sign-in drove Claude's own program and answered its token to the main program; its lessons (length bounds, a code used once, a token in no answer or log) are tested afresh. Added: 40 (34 cases in workerd, 6 in Node), covering every refusal code. **Not proved:** that the platform keeps the named entrypoint from the public; the harness cannot deploy a program, so its two doors are tested by calling each. Check it on the first installed copy.

## Canon and notices
Entry `rkzt3a` added under the fleet's packages (change `cqsa8phaa`, `fold-keyholder.json`); no other entry changed. No notices were open on it. No existing contract changed.

## Decisions, with tradeoffs
1. **Sealing key as a secret of the keyholder's own Worker,** not the account's Secrets Store, whose secrets any program deployed to the account may be bound to. *Cost:* it is not in the central list, and changing it means every account connects again.
2. **A fixed list of routes,** not a host with a path. *Cost:* a new route is a new build.
3. **The caller sends no headers.** *Cost:* a provider's trial features that need one wait for a row change.
4. **No page of its own.** The form is the main program's, posted to the keyholder. *Cost:* the main program's page is trusted not to read the field; a page of the keyholder's would need words, which belong to the edge.
5. **OpenAI's ID token is checked in full, as its page asks,** and used only to see that an account connected again is the same one. *Cost:* the member's name and email are asked for and dropped.
6. **OpenRouter offers sign-in only:** a pasted key goes to Cloudflare's gateway (`b0zwn2`). Hugging Face also takes an entered token, since its sign-in needs a registration.
7. **Left out:** Kilo and GitHub (own programs), and Poe (its 2023 terms bar giving others access).
8. **Platform request logs are off** for it: they would keep the addresses browsers return to.

## What a member meets that the canon does not state
15 minutes to finish and 15 to confirm; a connection made again must be the same account (OpenAI); a body over 32 MiB is refused; an entered token must be withdrawn by its owner at the provider; a withdrawal the provider does not confirm is said so.

## What others must change
- **`slice/ai-accounts`:** `SignIns.finish` and `renew` hand a token to the main program, against `mwzw51`. For a provider in `providers`, `open` becomes `begin`, `finish` becomes `confirm` with the receipt, `renew` goes, and the account keeps a connection's name. `SignInEnd` gains the pasted address.
- **`fleet/agent`:** calls through `keyholder(...).call`. For ChatGPT it must send `store: false` and `stream: true`, and leave out `max_output_tokens` and the other fields OpenAI names.
- **The composition root:** `form-action` must allow the keyholder's address; the page at `RETURN_TO` confirms only in the session that began.
- **Distribution:** installs it with its public address, sealing key and settings.
- **The words:** each `GiveCode`, `CallCode` and limit.

## Questions
1. `e5y0g4` (technical): it says a fleet member is reached only through the main program's binding, but a token must reach the keyholder from the browser. *Recommend* adding: "The keyholder alone also has a public address, which takes what a browser brings and answers nothing else." Built so.
2. `185jqm`, `sppjdb` (technical): the fleet has "seven members". *Recommend* counting the keyholder, in one fold with whatever `s-provider-programs` adds.
3. `mwzw51` (for Bob): it says Cloudflare's mechanism holds the token and Civicsmith's software never has access. With the keyholder, Civicsmith's own small program opens it, as item 333 told him. *Recommend* that `mwzw51` name the keyholder as the exception, in his words. Built as item 333 has it.
