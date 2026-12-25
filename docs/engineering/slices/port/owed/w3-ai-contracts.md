# `w3-ai-contracts`: the contracts of the three pieces of `slice/ai-accounts`, and of `fleet/keyholder`, on paper

The papers are `docs/engineering/slices/splits/contracts/slice-ai-catalog.ts`, `slice-ai-accounts.ts`, `slice-ai-use.ts` and `fleet-keyholder.ts`. Bound to their code: 76,313, 82,749, 51,296 and 47,490 bytes. `slice/ai-catalog` and `slice/ai-accounts` each need two checkers. No contract on `main` changes here, and each point below holds on `main` once the piece's code has landed.

## Met

On paper, for the units that move the code to make true:

- `slice/ai-accounts`: "Connecting an AI account takes the password among its arguments": `connectAccount`, `reconnectAccount` and `beginSignIn` declare `asksPassword`, and `password` leaves their arguments. `startTest` of `slice/ai-catalog` doesn't: it promises that an AI whose prices aren't stated is refused before the password is asked of, and the door asks before the act runs.

## Owed by others

- `kernel/ops`: `OpSpec`'s comment leaves connecting an AI account out of the acts that ask for the password (`7gsw18`): flaw notice `nh3xcx104`. The door already serves such an act. The comment is true of `main` until connecting declares `asksPassword`, so it is mended with the code of `slice/ai-accounts`.
- `dist/installer`, `dist/bundler`: the keyholder's `KEY_STORE_TOKEN` is asked for with `AI Gateway Write` over the account, or, where the team declines that, `Individual AI Gateway Write` for the one gateway, and whoever is asked is told both (`7n78m9`). `main` has neither.
- `edge/words`: with the pieces, the codes `address_fixed`, `key_use_fixed`, `gateway_name_refused`, `accounts_registered`, `use_registered`; the states of `AtGateway` with its four causes; what `removeOwnAi` answers (`atGateway`); and `gateway_name` and `left_at_gateway` of `AiAttention`. Its one file of codes, `slice-ai-accounts.ts`, is divided as each piece lands.
- The screen of `jg6v82`, whichever package builds it: it asks whether the AI takes a pasted key; where `atGateway` is `to_be_typed` it says how the custom provider is made in Cloudflare's dashboard, for the scheme and host alone, and asks for its name; and it gives the password to the door for connecting, and among the arguments for a test.

## Owes

For every builder of the family:

- Order: `fleet/keyholder`, then `slice/ai-catalog`, `slice/ai-accounts`, `slice/ai-use`. Until `slice/ai-use` has its code it goes on passing its items on from `slice/ai-accounts`, which keeps them, and `accountsHeld` and `UseOfAccounts` come with `slice/ai-use`'s code and not before.
- The dependency turns round as `slice/ai-catalog` gets its code: `slice/ai-accounts` then depends on it and drops its 95 items at once, passing none on. Any user that still takes one from the old name changes its import in that pull request.
- Settings, by name. The team's (`team_setting`): `allowed`, `retests`, `kept_away` and every check, suggested or the team's own, to `slice/ai-catalog`; `assistant` to `slice/ai-accounts`; `counts` to `slice/ai-use`. A project's (`project_setting`): all of it, `allowed`, `kept_away` and the checks, to `slice/ai-catalog`. A member's (`member_setting`): the checks to `slice/ai-catalog`; `prefers`, `ranking`, `suggestions` to `slice/ai-accounts`.
- Marks (`mark`): `list_ran`, `shipped_judged` to `slice/ai-catalog`; `built_in_given`, `keyholder_asked` to `slice/ai-accounts`; `counts_through` to `slice/ai-use`; `upkeep_ran` is each one's own.
- Other tables: `team_check`, `team_check_answer`, `list_held`, `gone_model`, `own_ai`, `own_ai_test`, `own_ai_test_text` to `slice/ai-catalog`; `account`, `listed`, `loan`, `order_rule`, `key_place`, `keyholder_connection`, `program_sign_in`, `sign_in`, `opening`, `told` to `slice/ai-accounts`; `use_hold`, `ai_call`, `explore_ask`, `end_user`, `seen` to `slice/ai-use`. `change` and `project_change` stand in both of the first two.
- `outcome.ts`, `shapes.ts`, `platform.ts`, `marks.ts`, the running of statements in `state.ts`, `maySet` and `placeIn` of `owners.ts`, and the exact money of `money.ts` know nothing of one piece and are written where they are used.

For the builder of `fleet/keyholder`:

- `tellGateway` gives up its requests to Cloudflare in time for its promise that an ask makes nothing more than five minutes after it was made; the catalog's taking away rests on that.
- Create with `enable: true`: Cloudflare's default is `false`. A slug that is taken answers 409 (code 1003): find the entry by exact slug in the list (`search`, then compared), and compare its `base_url` by origin and `enable`; never `PATCH`. Take away by the id found under the exact slug; none there is `ok`.
- Not known from Cloudflare's pages, and not guessed: with what status a token without `AI Gateway Write` is refused (403 is the likely one); whether `base_url` comes back as it was sent; whether two providers may have one `base_url` (no rule against it is stated; only the slug must be unique); how many an account may have; and what becomes of a key stored for a provider that is deleted. The two rules that rest on the first are in one function, so that the first real answer mends them.
- Its `CLAUDE.md`: the line "A provider the gateway doesn't know by itself is told to it at the installation" names the installer, and "What the store's credential can do" names the wider permission and its two requests.

For the builder of `slice/ai-catalog`:

- What the gateway was told is a table of its own, by the drawn name (`OwnAiName`): the AI, its state, since when, the cause, and its asks. A row is written in the transaction that adds the AI, before anything is asked. An administrator's own name stands with the AI.
- What the keyholder's answers become: `ok` is `told`; `gateway-not-granted` is `declined`; `store-not-installed`, `not-installed`, `keyholder-absent`, and a start given no client, are `not_installed`; `gateway-refused` and `address-not-public` are `refused`; `gateway-changed` is `changed_there`. `gateway-unavailable`, `keyholder-unreachable`, `answer-unreadable` and `request-unknown` leave it as it is, to be asked again. Taking away: `ok` is `gone`; `declined`, `not_installed` and `refused` are `left`.
- When each ask to tell was made, and whether it was answered, is kept with the row, written before the ask. `gateway-unavailable` counts as unanswered, since Cloudflare may still do it. A name is taken away only when none made in the last five minutes is out or unanswered. An answer of `ok` to `forgetAtGateway` before that proves nothing.
- `removeOwnAi`: its transaction with `planGone`; then `settled`, which takes the keys out; then, where `keysGone` says so, the gateway's name. Otherwise it answers `to_be_taken_away`, and `ai-catalog-upkeep` asks `keysGone` again; a day after the removal it is `left`. With no keyholder's client it is `left` at once.
- A name given with a new AI is `gateway_name_refused`: today's `saveOwnAi` takes one.
- `listTaken` is `endLoansBy` and `giveBuiltIn`, in the transaction that takes the list. `retests_off`, `test_done` and the list's own state are read by `slice/ai-use` through `CatalogNow`.
- `changes` goes by `(at, write_order)` and needs an index by owner and `at`.

For the builder of `slice/ai-accounts`:

- `aiChanges`: ask each side for one more than the page, merge by instant with this package's first, and cut. The mark holds the last change shown: its instant, the side that holds it, and its name there. From a mark of its own at T: its own after that one, the catalog's `noLaterThan` T. From a mark of the catalog's: the catalog's `after` it, its own made before T. A mark whose change is gone, as a purge leaves it, is malformed, as today.
- `keysGone` of `AccountsOnPlans` reads `key_place` for the accounts of the plan, removed ones too: a place not yet emptied, or whose form hasn't lapsed, says no.
- `noteCall` ends every kind of `health`, `no_credit` too, as `count` does today, unless the call `failed` or was made before the trouble.
- `counts_shared` is written by `noteCountsShared`; the setting itself is `slice/ai-use`'s, and `OwnersAi.sharesCounts` asks the slot.
- `mayPay` is `sequenceFor` with the first half of `judge`; `keptBy` lists every cause, since `credential` goes by some of them only: a switch, a warning and a use turned off end nothing under way.
- `isMeasurable` and `goesPast` stay here, and `limits.ts` else goes to `slice/ai-use`. `doorChanged` reaches an account whose key is due (`key_due`) too.
- `confirmPassword` leaves the start; the tests ask at the door, or register a check of passwords (`registerPasswordCheck`).

For the builder of `slice/ai-use`:

- It writes what a call or a trouble did in its own transaction, with `noteCall`, `stopAccount`, `noteOpening`, `noteTrouble` and the catalog's `modelGone` in it. `noteCall` is for a call's first report alone, and `stopAccount` once for each call.
- `choose` waits first: `ready`, the member's place, the team's days. Then `mayPay`, `now` and its own tables in one go, and holds.
- `credential`: `forWork`, then `presents`, then `forWork` again; another `connecting` begins it anew, and `account_absent` from `presents` for an account that `forWork` still gives is `hold_absent`.
- A plan's free amount is added up by `use_hold.plan`, where `limits.ts` joins `account` today.
- `answerExploring` and `NothingAsked` come here from the drawing's list of `slice/ai-accounts`, since the question asked stands in `explore_ask`. `CallCredential` and `OpenedSignIn` go the other way, since `presents` answers them; `slice/ai-use` passes them on, so `slice/assistant` keeps its import.

Who takes a new handle in its start, and whose tests must start a new piece:

- `slice/ai-accounts` takes `AiCatalogRoot`; `slice/ai-use` takes `AiCatalogRoot` and `AiAccountsRoot`. Each fills the slot beneath it by itself.
- `app/plane`: `startAiCatalog`, `startAiAccounts`, `startAiUse`, in that order; `keepAwayReader` takes `AiCatalogRoot`, `accountsForWork` takes `AiUseRoot`, `suggestionsReader` keeps `AiAccountsRoot`; the three declarations and the three readings in its lists; the keyholder's client in both `AiCatalogReach` and `AiAccountsReach`; `fetchList`, `tester` and `send` move from the accounts' reach to the catalog's, and `send` goes to `slice/ai-use` too.
- `slice/restore` (`test/workers/whole.ts`) starts all three. The tests of `slice/ai-accounts` start `slice/ai-catalog` beneath, and, once `slice/ai-use` stands, a stand-in for `UseOfAccounts`. Those of `slice/ai-use` start both. No other package's tests start any of them.

## For the canon

- `41ck40` and `yq0xme`: each ends "Until `slice/ai-accounts` is split, this package only passes on items of that one, and implements the same entries." That sentence goes as each one's code lands.
- `kafe1f`: once all three have landed: "Whose AI accounts there are, how each is connected, set, limited and lent, in what order they are used, and what a recipient is told." Which AIs are allowed and what is kept away are `41ck40`'s, use and cost `yq0xme`'s. The entries the three implement are then divided among them.

## Must act

- `slice/ai-accounts` * -> none: no contract on `main` changes; the papers are documents.
- `slice/ai-catalog` * -> none: the same.
- `slice/ai-use` * -> none: the same.
- `fleet/keyholder` * -> none: the same.
