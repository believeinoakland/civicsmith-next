> **As built (31 December 2026), where it differs from this paper; what is below is corrected by these lines.**
> 1. **The two rights' ids stay out** (Arch, 31 December): `RIGHTS` in `fleet/keyholder/src/lasting-key.ts`, both `null`. `release.mts` refuses nothing for it. Cloudflare's page opens with the name alone filled in, and the steps name both rights as if nothing were.
> 2. **"Edit" is proved after all,** without writing: a DELETE by an id drawn at random, once in the list of the gateway's provider keys and once in the store's. With the rights chosen by hand, "Read" in place of "Edit" is a likely slip. Only a 401 or 403 there refuses the key.
> 3. **The order of trying:** verify, the gateway, its right, custom providers, the store, its right; what changes anything (making the store, `PUT` of the gateway) comes last.
> 4. **The settings aren't read back after the `PUT`:** there is nothing to do with a difference. Each setting that the update's page lists is sent back as it was read.
> 5. `LastingKeyState` has `name` where a key is held or ended, and `ended` has no `since`: for one that lapsed or doesn't open there is no honest instant.
> 6. `LastingGiveCode` has `store-refused` too, for a refusal that isn't a right's; `KeyGiveCode` has `lasting-key-absent`, for a lasting key that ended while an AI key's form was open.
> 7. **A pasted key:** what an act cut short left at the place is cleared before the next secret is made; a 5xx or no answer to the second request leaves the secret (the gateway may know it), a refusal takes it away. Where Cloudflare names another `secret_name` than ours, all is undone and refused.
> 8. **The smaller key can't look up a custom provider's id,** so where the gateway names secrets by `internal_id`, keys of listed providers the gateway doesn't know by itself are refused with it. The words of the smaller key say so.
> 9. `beginKeyStore` refuses with `key_store_not_installed` where the copy has no gateway or no keyholder.
> 10. On the page of an AI that isn't listed the steps stand below the form, and the save waits behind "Go on without it".

# br-lasting-key: the team makes the keyholder's lasting Cloudflare key (item 1301)

A paper. No code was written and no test run. Read on `main` at 47f2a196; `claude/br-provision-out` changes none of these packages but `edge/words`, in other files' lines. Line numbers are `main`'s. "Decided" marks a technical choice of this paper, each with its reason.

**Closes:** `nggfvbkkt`, `nrs4r6ptd` (fleet/keyholder), `nj1cb581b`, `njyc51773` (slice/ai-accounts), `ndp5cf90a`, `nzxtcmm6s` (ui/ai), and `n10ax16t9`, the flaw this paper found and raised (1.3).

## 1. What stands today

### 1.1 The keyholder can take the key only from an installation
- `fleet/keyholder/src/settings.ts:54-57`: `KEY_STORE` (account, gateway, store) and `KEY_STORE_TOKEN` are given both or neither; one alone stops the whole keyholder (`not-installed`).
- `src/browser.ts:11-16`: four forms (a connection's token, a pasted AI key, a test's key, a program's code). None for the lasting key.
- `contract.ts:732-760`: the two rights and that the wider may be declined are stated already.
- `dist/installer/src/check/costs.ts:47-52`, `src/put/values.ts`: a new copy is given neither, and the installer says so (`Unbound` `key_store`; words at `edge/words` `install-screens.ts:466`).

### 1.2 What a member meets
- `slice/ai-accounts/src/places.ts:39`, `gateway-keys.ts:23-35`: with no lasting key the answer is `key_store_unavailable`, the same as for a store that is down. Its words say "Try again in a few minutes".
- `slice/ai-accounts/src/connect.ts:275`: `confirmKeyEntered` says "No key was found where one should be" also where nobody could look (`njyc51773`).
- **Entering the key at Cloudflare oneself doesn't work without the lasting key either:** `key_at_gateway` ends at the same `confirmKeyEntered`, which asks the keyholder. The keyholder's contract says that this "stays open to a team that will not give it"; that isn't so.
- `ui/ai/src/giving.ts:55, 197`: straight to the form for the AI key. `src/own.ts:257, 417`: an AI that isn't listed is saved at once; without the lasting key it stands as `to_be_typed`, `not_installed`, with the step by hand.

### 1.3 Found on the way: a pasted AI key would never be stored (raised as `n10ax16t9`)
`src/key-store.ts` (`giveToStore`) sends the key as `secret` in `POST .../provider_configs` and takes a success for stored. Cloudflare's reference, ["Add a provider key"](https://developers.cloudflare.com/api/ai-gateway/gateways/providers/methods/create/), says: "This request does not store the key: create the secret first, under the name the response's `secret_name` gives", in "the Secrets Store configured on the gateway". The stand-in in `test/workers/keys.cases.ts:16-37` stores it itself, so the cases pass. **The lasting key is of no use until this is mended, so it is piece 1.** The text raised is `notice-key-not-stored.md` beside this file.

## 2. The limit on the exchange with an AI (items 1306 to 1317)

| Part | Under it? |
|---|---|
| `fleet/keyholder` | No. Not on the list of item 1313, and nothing here is told to an AI |
| `slice/ai-accounts`, `slice/ai-catalog` | No, neither is on the list. `njyc51773` says of itself that it waits for Arch's word, and Port B's paper calls the packages held; item 1313's list names neither. **Port tells Arch in one line that it goes ahead** |
| `ui/ai`: `connect`, `giving`, `own`, `providers`, `back` | No: what a member reads about keys. `conversation`, `panel`, `keeper`, `stopped` aren't touched |
| `ui/ai`, notice `ndv3ngsqk` | **Yes, held.** It is of the words over what the assistant proposed. This unit doesn't touch or close it |
| `edge/words`, `ui/shell`, `dist/bundler`, `dist/installer` | No (`dist/ai-*` alone is on the list) |
| `fleet/agent`, `fleet/ai-tester`, `dist/ai-scorer` | Held, and unchanged: they use the keyholder's contract by parts that stay as they are |

So nothing of the unit is held back. What the limit does hold back is proving it: no real call by a pasted key (item 1135).

## 3. Whose key, and its rights

**An account's own key, not a person's.** Cloudflare: account tokens keep "working, even long after the user who configured the integration may have left" ([Account API tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/)). Making one takes the role Super Administrator or API Token Provisioning, and nobody can give more rights than they have themselves (same page).

| | The wide key (proposed) | The narrower key (the wide right declined) |
|---|---|---|
| Rights, by the page's words | AI Gateway: Edit; Secrets Store: Edit; both over the entire account | Secrets Store: Edit over the entire account; Individual AI Gateway: Write, over the one gateway |
| AI keys pasted here | stored | stored |
| An AI that isn't listed | Civicsmith tells the gateway of it | an administrator does that step in Cloudflare (`own.ts` has it already) |
| Whoever stole it | every AI gateway of the account, its logs, the AI keys kept there | that one gateway |

- Custom providers "belong to the account, so the token cannot create, edit, or delete them": [Authentication](https://developers.cloudflare.com/ai-gateway/configuration/authentication/), "What a gateway-scoped token can access". A secrets right "applies to every secret in the account" (same page), and never gives a secret's value ([access control](https://developers.cloudflare.com/secrets-store/access-control/)).
- API pages call the rights `AI Gateway Write` and `Secrets Store Write`, the dashboard and access pages call them "Edit". The screens use the dashboard's word.

**The button.** [API token template URLs](https://developers.cloudflare.com/fundamentals/api/how-to/account-owned-token-template/): `https://dash.cloudflare.com/?to=/:account/api-tokens&permissionGroupKeys=[...]&name=...` opens the account's form filled in, and asks which account where there are several. A person still has to press Create.
- Its table of short names has none for AI gateways or the secrets store. For an account's token it takes a permission group's id instead, "the most reliable option". **The two ids stand on none of Cloudflare's pages that I read** (it says they are in the permission reference; they aren't). They are read once by `GET /accounts/{id}/tokens/permission_groups`, with a token that has `Account API Tokens Read`; Cloudflare calls them "stable, canonical", so a constant is right.
- **This is the one thing the building waits for, and only an account can give it.** Until then the page's address is a constant with both ids named as missing, and `release.mts` refuses to build a keyholder with them missing (decided: better than shipping a guess). An id that is wrong isn't silent: the form opens and names what it couldn't fill in.
- The narrower key can't be filled in whole: "Resource scoping for account tokens is configured during token creation in the dashboard". Its button fills in the secrets right alone, and the steps say the rest.

## 4. What the member sees

### 4.1 Where
On "Connect an AI" (`/app/connect-ai/...`), inside the step "Give a key, or sign in", once "a key" or "at Cloudflare" is chosen and the team has no lasting key that works. It stands in place of the button for the AI key. A plan reached only by a sign-in, a program or the built-in AI never shows it. The same block stands on "Test an AI that isn't listed", once "it takes a key" is chosen for a new AI, and under "AI providers", for replacing it.

**An administrator** gets the steps (the lasting key is the team's: decided, by `y830vm` and since it stands for the whole account). **A project's owner or a member** who pastes a key of their own reads who can do it:

> **Your team can't keep an AI key yet.** An administrator has to set that up once, in about two minutes: {names}. Until then you can connect in another way.

### 4.2 The steps, word for word (new phrases `screen.ai.lasting-*`)

> **First, once for your team: let Civicsmith keep AI keys**
> AI keys are kept in your team's own Cloudflare account. To put them there, Civicsmith needs a key to that account. You make it on Cloudflare's own page. It takes about two minutes, and only once.
>
> **What this key can do**
> - It can add, replace and delete anything in your account's store of secrets. It can't read them.
> - It can change every AI gateway in your Cloudflare account, not only Civicsmith's. Cloudflare has no smaller right that lets Civicsmith add an AI that isn't on its list.
> - If the part of Civicsmith that keeps keys had a fault, or someone broke into it, they could reach all of those gateways: what their logs hold, and the use of the AI keys kept with them.
> - Only that one part of Civicsmith gets this key. The rest of Civicsmith and its installer never see it.
>
> *(fold)* **I don't want to allow every gateway**
> You can give a smaller key, for Civicsmith's own gateway alone. Everything works, except that you add an AI that isn't on Civicsmith's list by hand at Cloudflare. *(its steps, below)*
>
> 1. Open Cloudflare's page. If you have several accounts, choose the one your team's Civicsmith runs in. **[Open Cloudflare's page in a new tab]**
> 2. Check that it shows two permissions, "AI Gateway" and "Secrets Store", both with "Edit". If one is missing, add it.
> 3. Leave the expiry at "No expiration". Press "Review token", then "Create token".
> 4. Copy the key. It begins with "cfat_", and Cloudflare shows it only once.
> 5. Paste it here. **The key from Cloudflare** `[          ]` **[Send the key]**
>
> Your browser sends it straight to the part of Civicsmith that keeps keys. No other part sees it, and it is never shown again. *(today's `screen.ai.key-goes`)*
> You can send it until {time}.
> *(small)* Can't create a key there? Cloudflare lets only a Super Administrator, or a member with the role "API Token Provisioning", do so.

Steps 1 to 5 appear after the act "Set this up" (it asks for the password, as every connecting does), because the form's ticket lives 15 minutes and is made then.

**The smaller key's steps:**

> 1. Open Cloudflare's page, and choose your team's account. **[Open Cloudflare's page in a new tab]**
> 2. Check that it shows "Secrets Store" with "Edit", and nothing else.
> 3. Press "Add policy". Choose "Specified AI Gateways", then this gateway: `{gateway}` *(copies)*
> 4. Under "Individual AI Gateway" choose "Write".
> 5. Leave the expiry at "No expiration". Press "Review token", then "Create token", and copy the key.

### 4.3 After sending
The browser comes back to `/app/ai-connected`:

- **Done, wide:** "Your team can keep AI keys now. **[Go on, and connect an AI]**"
- **Done, smaller:** the same, and: "It has the smaller right. An AI that isn't on Civicsmith's list has to be added by hand at Cloudflare; the page for that AI shows how."
- **Nothing was kept** (the key used before, if any, still serves):

| Code | Words |
|---|---|
| `ticket-unknown`, `ticket-lapsed`, `token-malformed` | as for an AI key today |
| `key-not-accepted` | "Cloudflare doesn't know this as a working key of the account your team's Civicsmith runs in. Check that you chose that account, and made the key on the page that the button opens." |
| `no-right-to-store` | "This key may not use the account's store of secrets. Make one with the permission “Secrets Store”, “Edit”." |
| `no-right-to-gateway` | "This key may not change Civicsmith's AI gateway. Make one with the permission “AI Gateway”, “Edit”." |
| `store-unavailable` | "Cloudflare didn't answer. Send the key again in a few minutes." |

The address proves nothing, so the page asks how the key stands (`teamsKeyStore`) and says "Done" from that alone.

*Tradeoff:* sending a form leaves the page, so what was chosen on "Connect an AI" is gone and the member chooses the plan once more. Carrying it along would put it in an address.

### 4.4 Under "AI providers", for administrators: "Where your team's AI keys are kept"

- none: 4.2's heading and "Set this up".
- held: "In your team's Cloudflare account, since {date}." With the smaller right: 4.3's sentence. With an end: "The key to it ends on {date}. Make a new one before that." Acts: **Replace the key**; **Take the key away**.
- ended: "**Cloudflare no longer accepts the key.** AI keys that were kept already go on working. No new one can be kept, and none can be taken away, until you make a new one." Act: **Replace the key**.
- no gateway: "Your team's Civicsmith was installed without leave for AI gateways. An update can add it."

**Take the key away** says first: "Civicsmith forgets the key. AI accounts already connected go on working. No new key can be kept, and a key of an account you remove stays at Cloudflare until you delete it there. Delete the key itself at Cloudflare too: it is named “{name}”." with a link to `https://dash.cloudflare.com/?to=/:account/settings/api-tokens` (the address the account tokens page gives).

## 5. Where the key lives

**Decided: sealed in the keyholder's own storage, in one new Durable Object, `LastingKey`,** as tokens and test keys are (`seal.ts`: AES-GCM under a key derived for this one use). *Why not a secret of its Worker:* setting one takes leave to deploy to the account, which nothing that runs has (`mynezt`). *Why a new class and not `Place`:* `Place` is one object for each place and "stores nothing". No copy is installed, so no old one has to be brought along.

| State | What moves it on | What works |
|---|---|---|
| no gateway (`KEY_STORE` absent) | an update with leave for gateways | nothing with pasted keys |
| none | a form sent and accepted: held | the rest of the keyholder |
| held | a new key accepted: held anew; its end passed, or Cloudflare's 401 confirmed by one `verify`: ended; taken away: none | all; with the smaller right not `tellGateway`, `forgetAtGateway` |
| ended | a new key accepted: held; taken away: none | as none; keys stored before go on, since the gateway itself holds them |

- **Who sees it:** the keyholder's code, in memory, as it asks Cloudflare; nobody else. The main program learns only: the state, since when, its end, wide or smaller. No answer, log, address or error holds the key, its id, its length or a digest. Whoever controls the hosting account could replace the keyholder (`keyholderLimits`, told already before a key is given).
- **Accepting a key,** in this order, before the old one goes: (1) `GET /accounts/{account}/tokens/verify` ([page](https://developers.cloudflare.com/api/accounts/tokens/methods/verify/)): active, and its end. The account is the installation's own, so a key of another account, or a person's own key, is refused. (2) The account's store: `GET .../secrets_store/stores`; there is one for each account ([limits](https://developers.cloudflare.com/secrets-store/manage-secrets/)); where there is none, one is made. (3) `GET` the gateway: its store, and how it names secrets. Where it has no store, it is given that one by `PUT`, with all else restated as it stands. (4) `GET .../custom-providers`: refused with 403 means the smaller right.
- **Decided: no trial secret is written and deleted to prove "Edit".** A key with "Read" alone may be accepted and is then found out at the first AI key (`store-refused`). *Why:* the button fills in "Edit", and a trial write into a team's store, which holds 100, is a new risk for a rare slip.
- **A 403 later never ends the key** (a right is lacking); only a 401 that `verify` confirms does, so one bad answer doesn't.
- **Revoking:** the keyholder can't delete a Cloudflare key (that takes `Account API Tokens Write`, which it doesn't get). It forgets; the member deletes it there. The words say both.
- **A key rolled at Cloudflare** stops the old one: it shows as ended at the next use, and is replaced by the same steps.
- **Who may begin:** an administrator, in a session, with their password. **Decided: no receipt to confirm,** unlike a sign-in: the form changes the team's one key alone, its ticket serves once and is given to an administrator only, and a key of any other account is refused.

**Decided: the account and the gateway's name come from the installer; the store's id doesn't.** `KEY_STORE` becomes `{ account, gateway }`, bound in every new copy that has its gateways. Neither is a secret. *Why:* read from the pasted key instead, the account would be whatever the key belongs to, and a broken main program could have a team's AI keys sent to a stranger's account. The store's id would need a right the installer doesn't ask for. `KEY_STORE_TOKEN` goes away altogether: one way in, not two.

## 6. What each package changes

| Package | Change | Code | Tests | Contract now, and after |
|---|---|---|---|---|
| `fleet/keyholder` | piece 1 and 2 below | 330 | 420 | 47,521 → about 52,500 |
| `slice/ai-catalog` | `at-gateway.ts:127`: the new code reads as `not_installed` | 3 | 5 | 77,787, the same |
| `dist/bundler` | `KEY_STORE_TOKEN` out, `LASTING_KEYS` in; `key_store` is account and gateway | 8 | 8 | 30,631, the same |
| `dist/installer` | binds `key_store` where the gateways are made; `Unbound` loses `key_store`; without leave it is among the `declined` | 25 | 40 | 46,912 → about 46,500 |
| `slice/ai-accounts` | two acts, one look, one code, `njyc51773` | 110 | 160 | 87,702 → about 90,700 |
| `edge/words` | about 45 phrases, the new codes, three acts; `screen.install.unbound.key_store` out | 130 | 5 | 15,064, the same |
| `ui/shell` | one row in `src/brought.ts` (`lasting: "of"`) | 1 | 3 | **99,965: not a byte is added to it** |
| `ui/ai` | new `src/lasting.ts`; its place in four screens; the return | 230 | 170 | 11,386 → about 11,900 |

About 840 lines of code and 810 of tests; Port B guessed 500 in all, without 1.3, the installer and the tests. Every contract stays under 100,000 bytes. Nothing in `app/plane` changes: `compose.ts:1111` hands the keyholder's client on whole.

**`fleet/keyholder`, contract:**
```ts
export type LastingKeyState =
  | { readonly state: "no-gateway" } | { readonly state: "none" }
  | { readonly state: "held"; readonly since: string; readonly endsAt: string | null; readonly gateways: "every" | "one" }
  | { readonly state: "ended"; readonly since: string; readonly why: "refused" | "lapsed" | "unreadable" };
export type LastingKeyBegun = KeyBegun & {
  /** Cloudflare's page with both rights filled in, and the one for the narrower key; the gateway's name; the key's. */
  readonly pages: { readonly every: string; readonly one: string }; readonly gateway: string; readonly name: string;
};
export type LastingKeyAbsent = "lasting-key-absent"; // none, or one that ended
// Keyholder: lastingKey(), beginLastingKey(), dropLastingKey()
```
- `beginKey`, `keyHeld`, `dropKey`, `tellGateway`, `forgetAtGateway` may answer `lasting-key-absent`; `store-not-installed` now means that there is no gateway.
- `KeyReturned` gets a third form, `{ lasting: "true" }`, with `LastingGiveCode` for its refusals. It is put there and not in a type of its own, so that `ui/shell`'s contract, which names `KeyReturned`, stays word for word.
- `KeyholderVersion.keyStore` keeps its meaning: whether a key can be put there now.
- The false sentence of 1.2 goes; what is said of `KEY_STORE_TOKEN` becomes what is said of the lasting key.

**`slice/ai-accounts`:** `teamsKeyStore` (a look, for every member: the state above, and `decide`, who the administrators are); `beginKeyStore` (administrator, password; answers the pages, the names and the form); `removeKeyStore` (administrator, password). A new code `key_store_not_set_up` from connecting, connecting again and `confirmKeyEntered`: "Your team can't keep AI keys yet. An administrator can set that up under AI providers." `KeyStore.held` answers `null` for "can't be told" (refused as `key_store_unavailable`: `njyc51773`) and that code for a store not set up; `KeyNotFound` loses "or cannot say". Two new kinds of change, `key_store_begun` and `key_store_removed`, so the list of changes says who and when. No table is added: the keyholder holds the state, and nothing here copies it.

**Decided: "I will enter it at Cloudflare" needs the lasting key too,** and is led to the same steps. *Why:* without it Civicsmith can't look whether the key is there, and taking the member's word would tell of a connection that nobody saw. Typing each key by hand instead of making the lasting key is what Bob turned down (item 1301, option 3). *Tradeoff:* a team that won't make even the smaller key can't use pasted keys; a sign-in, a federated account and the built-in AI stay open to it.

**Decided: an AI that isn't listed asks for the lasting key before it is saved,** with "Go on without it" beside. One saved without stays "by hand", as today: a key made later doesn't tell the gateway by itself, since `x25wvn` lets the wide right be used only as an administrator adds or removes an AI. *Tradeoff:* to have it told after all, the AI is removed and added again.

## 7. Building, lowest first; each piece can be read by itself

1. **`fleet/keyholder`, a pasted key is truly stored** (1.3). Read the gateway's `store_id`, `secret_name_format`, `secret_name_prefix`; create the secret for the service `ai_gateway` alone; then the provider's key without `secret`; if that fails, delete the secret. On the naming `internal_id`, "a custom provider's keys are stored under its `id`", so that id is looked up first.
2. **`fleet/keyholder`, the lasting key:** `src/lasting-key.ts` (new: the object, accepting, its states), `browser.ts` (`/give-lasting`), `settings.ts`, `deps.ts`, `worker.ts`, `main-program.ts`, `client.ts`, `seal.ts`, `wire.ts`; `key-store.ts` and `own-ai.ts` are handed the key by the object and no longer by the settings. With it the one line in `slice/ai-catalog`, whose switch doesn't compile otherwise.
3. **`dist/bundler`, `dist/installer`,** with the words that go.
4. **`slice/ai-accounts`** with `njyc51773`.
5. **`edge/words`, `ui/shell`'s row, `ui/ai`.**

One branch, one landing: 2 and 3 each leave the other's types broken. One builder for 1 and 2 (about 750 lines), one for 3 to 5. A reader for each half; the texts of 4.2 are read by somebody new, since they say what a break-in could reach. It lands after joint 40 and `claude/br-provision-out`, whose `edge/words` it meets.

**For Arch to fold** (his to word): `gb4xz2` ("Where the keyholder keeps pasted keys is left out of a new copy" becomes: which account and gateway is told at the install; the key is the team's), and "(not built yet)" out of `7gsw18`, `x25wvn`, `gb4xz2`, `rkzt3a`. To change with it: `dist.md` 21 and 22, item 1279's readings 8, `OWED.md:207`.

## 8. Tests: new small files, all against stand-ins, no account

Each runs first by `pnpm -w once`, after its type check. The stand-in for Cloudflare moves out of `keys.cases.ts` into `test/workers/cloudflare.ts` and is made to behave as the pages say, **each answer with the page it is from**: it refuses a provider's key whose secret isn't there, never stores one by itself, and can lack the wide right.

**`fleet/keyholder/test/workers/lasting-key.cases.ts`** (with `test/lasting-key.test.ts`)
1. Every step of the table in 5, one case for each arrow.
2. The key given is stored only sealed; no answer, address or later answer of any request holds it or a part of it.
3. A key of another account, one that ended, one without the store's right and one without the gateway's each have their code, and the old key still serves.
4. No answer from Cloudflare at each of the four looks: nothing is kept, and the same form serves again.
5. The smaller key: `gateways` is `one`; a pasted key is stored; `tellGateway` says `gateway-not-granted`.
6. An account with no store gets one; a gateway with no store is given it, and every other setting of it is sent back as it stood.
7. A form sent twice, an older form after a newer, one after 15 minutes, one another keyholder made: each changes nothing.
8. A 401 that `verify` doesn't confirm ends nothing; one it confirms does; a 403 never.
9. Under another sealing key it is `ended`, `unreadable`, and a new one can be given.
10. Taken away while a pasted key is on its way: that key is stored whole or not at all.

**`fleet/keyholder/test/workers/stored-key.cases.ts`** (piece 1): both ways of naming secrets; a custom provider by its id; the second request refused leaves no secret behind; the secret is for `ai_gateway` alone; the store full; emptying a place still finds both.

**`slice/ai-accounts/test/workers/key-store.cases.ts`:** only an administrator begins and removes, with a password, and a member reads the state and who decides; each way that needs the lasting key says `key_store_not_set_up`; `null` is never "no key was found"; both changes are listed.

**`dist/installer/test/key-store.test.ts`:** a new copy with gateways is told account and gateway and no key; without leave, neither, and it is said; an update tells an older copy; no request of the installer makes or asks for a key.

**`ui/ai/test/lasting.test.ts`:** the steps stand in place of the key's button for an administrator, and the names for anybody else; a plan by sign-in never shows them; how far the key reaches is said before the button; the smaller key's steps; each way back with its words, "Done" only by what the program says; the three states under AI providers; the AI that isn't listed.

**Older cases that change,** to be mended before any run: keyholder `worker.cases.ts:28, 152-157, 214, 341-342, 363-364`, `world.ts:176, 217`, `keys.cases.ts:16-60, 89, 104, 132, 172, 213`, `own-ai.cases.ts:183-194`; `ai-accounts` `gateway-keys.test.ts:9-60`, `declared.test.ts:46`, `connecting.cases.ts:157-186, 378, 483, 491`, `own-ai.cases.ts:155-158`; `dist/installer` `check.test.ts:66-68`, `ending.test.ts:42-44`, `putting.ts:77`, `release.ts:50`; `ui/ai` `ai.test.ts:396-448` (its made-up answers gain the look); `ai-catalog` `own-ai.cases.ts:190, 305`.

## 9. What is checked once, in this order

`fleet/keyholder`, `slice/ai-catalog`, `slice/ai-accounts`, `dist/installer`, `edge/words`, `ui/ai`. Left to `ci`, as they always are: `dist/bundler`, `ui/shell`, and `app/plane`. Types alone for the other users of the keyholder's contract: `fleet/agent`, `fleet/ai-tester`, `slice/ai-use`, `slice/web-search`, `dist/ai-scorer`. The keyholder's contract changes, so `ci` counts its users' suites as changed too.

## 10. What only a real account can show

1. **The two permission ids** (3), needed before the button can work. Reading them is one `GET`; nobody has made it, and I haven't.
2. Whether the button's page truly opens filled in, in the account chosen; what its buttons are called that day.
3. That the smaller key can read the gateway, give it its store, and store a key there; and whether `GET custom-providers` answers it 403. If the list is open to it, the wide right is assumed and the first `tellGateway` says otherwise, as today.
4. With the smaller key and the naming `internal_id`: whether it may look up a custom provider's id. If not, keys of those providers can't be stored with it, and the member is told `store-refused`.
5. Whether a new secret can be used at once (Cloudflare's example shows the state "pending"), or the second request has to wait for it.
6. That the gateway then adds the stored key by its alias (`cf-aig-byok-alias`): the first trial of `OWED.md:263`, and it takes a call to an AI, which stays barred.
7. How soon a deleted key stops answering.

1 to 5 and 7 need no call to an AI. They belong to the trial installation, or to a try that Bob is told of first.

## 11. Questions for Bob

**None on intent.** His answer (item 1301), item 534 and `7gsw18` settle who makes the key, when, what is told and that the wide right may be declined. What remains was technical and is decided above.

**One thing is needed from whoever holds an account,** and it isn't a question: the two ids of 10.1. No worker may fetch them, since that uses an account.

**Readings that a member meets, for the pull request's body, for him to overturn:** (1) an administrator alone makes the lasting key; a project's owner and a member are told whom to ask. (2) "I will enter it at Cloudflare" needs it too. (3) An AI that isn't listed asks for it before it is saved, and can be saved without. (4) Taking it away leaves connected accounts working, and the member deletes the key at Cloudflare themselves.

## 12. Risks

- 1.3 shows that the keyholder's picture of Cloudflare was wrong once; the rest rests on pages too. Each stand-in's answer names its page, so a wrong one is found in one place.
- `PUT` on the gateway restates its settings. One that the page doesn't list could be lost; it is done once, only where the gateway has no store, and the settings are read back after it.
- The account's store holds 100 secrets for everything (open beta), so about 100 pasted keys at most in an account. Told today only as "refused it"; the words for a full store are `store-refused`'s.
- Cloudflare's page may rename its buttons. The steps name four; a wrong name misleads but breaks nothing.
