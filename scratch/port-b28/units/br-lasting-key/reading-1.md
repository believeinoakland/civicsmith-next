# br-lasting-key, reading 1 (31 December 2026)
Read: ace6307b09, dc03d734b3, 8938326ad1, d1b03730e5, 96dcef4d89, whole, against Cloudflare's pages fetched anew (the saved ones were the same). No test was run.

## Mended (0feae71d87)
1. **A key deleted at Cloudflare could stand as "held" for ever.** Only a 401 had Cloudflare asked for its word on the key, and no page of its says whether a deleted key gets 401 or 403. Now either has `tokens/verify` asked, and that alone ends the key; its own 401 or 403 counts (it takes no right). A right that is lacking still ends nothing.
2. **A setting changed at the gateway while a key was tried could be undone by the PUT.** The gateway is read again just before it, and left alone if it got a store meanwhile. A few milliseconds remain: the page offers no condition on an update.
3. **The words of the smaller key** said "for Civicsmith's own gateway alone", and left out that it still reaches the whole store of secrets, and that on accounts naming secrets by internal ids an unlisted AI's key can't be kept with it either. The contract's "all else works" was wrong in the same way. `store-refused` now names a smaller key made for another gateway.
4. Cases: a form sent twice rested on which of two requests ended first; it is now held at one request, and shows by its reach which key was kept. The 401/403 case and a setting changed meanwhile are written anew. The stand-in needed no change.

## Found right
- **The value's path:** the field (`handOver`: no listener, password field, POST) → `/give-lasting` body → `LastingKey.give` → memory, then AES-GCM storage; out only as `authorization` to api.cloudflare.com, no redirect followed. The return address has `lasting` and `given` or a code. No log, no thrown text, no answer, no URL, no history, no-referrer. Acts take `{}`; no assistant may call them (class `interface`).
- **Who:** an administrator with password begins and removes; the form needs a ticket (HMAC, digest stored, one at a time, 15 minutes), so no other origin or stranger can post one. The keyholder serves no page; the main page can't be framed; `form-action` is the keyholder alone. The main program could begin, or drop, but never read; another account's key is refused by `verify` on the installation's own account.
- **Trial before keeping;** a failed one, a second form, or a removal meanwhile leaves what was there. From the last look to the write only storage is awaited, which the object's input gate holds shut.
- **Calls,** each against its page: verify, gateway get and update (all 24 optional and required fields but `store_id`, which is set), provider_configs list/create/delete, custom-providers list/create/delete, stores list/create, secrets list/create/delete.
- **Installer and bundler** give `KEY_STORE` {account, gateway} and no key; the class is bound by the release's list; an older copy is told at its next update; an older keyholder answers `request-unknown`, told as "did not answer". An older `KEY_STORE` with `store` in it is still read.
- **The limit of 1313** is kept: nothing changed in the named packages.
- New and older cases read against the code; made-up ids have their forms.

## Not known, only an account can show (OWED.md has most)
- Whether a key for one gateway is refused the list of custom providers: if it is answered, the standing says "every" of a smaller key. A DELETE would not tell either, since its 404 is said to mean "or you don't have access".
- `fedramp_level` and `fedramp_mode` are read and can't be sent in a PUT; whether they stay isn't said. Once only, where the gateway has no store.
- Whether a secret just made can be told of at once, and whether a store just made is listed at once (its list is "eventually consistent"): both would show as `store-refused` and pass on a second try.
- The two rights' ids: the page opens with none chosen, not "both filled in" as item 1301 has it.

## Small, left
- The key's field has `autocomplete="off"`, which browsers don't hold to for a password: one may offer to save the key, or fill in another password. It is `handOver` of ui/shell, shared by every key's form.
- On "Test an AI" a copy with no gateway is told of "the key described below" though only the lack is described.

## Outside
dist/installer: an update's PUT of a gateway leaves out what the team set there; raised as a flaw notice on `t3j48v`.

## For body.md
"a 401 that verify confirms" is now "a 401 or 403 that verify confirms".

## Shared with claude/br-provision-out
Of this landing's packages (fleet/keyholder, slice/ai-accounts, slice/ai-catalog, slice/ai-use, dist/bundler, dist/installer, edge/words, ui/ai, ui/shell) only edge/words is changed there too.
