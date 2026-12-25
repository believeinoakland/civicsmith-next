w3-ai-contracts: the contracts of slice/ai-catalog, slice/ai-accounts, slice/ai-use and fleet/keyholder, on paper. Committed on claude/w3-ai-contracts, not pushed. Nothing under packages/ changed.

FILES (/home/user/w3-ai/docs/engineering/slices/)
- splits/contracts/{slice-ai-catalog,slice-ai-accounts,slice-ai-use,fleet-keyholder}.ts; port/owed/w3-ai-contracts.md (what each builder must know, by piece; "Must act": none).

SIZES (formatted by biome; then with the binding counted by writing each ...Impl in)
- ai-catalog 73,980 / 74,901: one checker, 99 bytes to spare. ai-accounts 81,449 / 82,707: two checkers. ai-use 50,911 / 51,296. keyholder 46,726 / 47,209. None passes 90,000.

SHOWN BY SCRIPT (scratch: assign, build, verify .mjs; tc.sh)
- All 262 items of the source stand in exactly one paper; 230 word for word, 32 changed. All 66 of the keyholder's, 3 changed.
- tsc over the four papers in a scratch copy: no error in any of them. One elsewhere, an unused local in found/jurisdictions/src/combine.ts (843), reported because my scratch config turned `noUnusedLocals` on.
- Not run: any test, `pnpm check`, `canon merged --dry-run` (no contract changed).

CHANGED ITEMS (reason)
- The package is named beside an item now elsewhere: Unattended, AccountAbsent, RemovedAccount, FreeAmount, chooseAssistant, removeAccount, clearStop, AccountOrder, UseLine, shareCounts, AccountsForWork, AI_PROGRAM_LOAN_PURPOSE, MoneyNotMeasurable, setLimits.
- Divided: AiAccountsReach, AiAccountsStart, startAiAccounts; keepAwayReader and accountsForWork take their own piece's root.
- Item 534: OwnAi (`gateway` becomes `takesKey` and `atGateway`), saveOwnAi, removeOwnAi (answers `atGateway`), ListedPlan, Recipient, AiAttention (`gateway_name`, `left_at_gateway`).
- Password at the door: connectAccount, reconnectAccount, beginSignIn, ConnectCode. Only the first was named; the other two are the same act of connecting (7gsw18).
- AiChange (the catalog's kinds come from CatalogChange), ChangesAfter, aiChanges (order and mark).
- keyholder: KeyDoor (535), Keyholder (two methods), WorkerConfiguration (`keyStoreToken`).
- Users on main of what changes: app/plane, edge/words, slice/restore's test, and slice/assistant by types whose words stay. They act when a piece lands, not now.
NEW: catalog 22 items, accounts 11, use 5, keyholder 5; verify.mjs lists them.

DEVIATIONS FROM THE DRAWING'S LIST
- answerExploring, NothingAsked to ai-use: the question asked is kept there. CallCredential, OpenedSignIn to ai-accounts, which answers them; ai-use passes them on.

DECISIONS, WITH THE TRADEOFF
- The catalog draws a random name for each own AI (`civicsmith-own-` and 32 hex digits), which is the gateway's slug; by it alone the keyholder knows what Civicsmith made, and for which installation. Two AIs at one host have an entry each. Tradeoff: more entries in the account; how many it may have isn't stated.
- An AI once `to_be_typed` isn't told again by itself, since only adding or removing may set it off. Tradeoff: a team that grants the permission later types the name, or adds the AI anew.
- `takesKey` is fixed as the address is, for the same reason. Tradeoff: an AI whose host begins to ask for a key is added, and tested, again.
- What can't be taken away is `left` and told to administrators once, by its name. Tradeoff: it isn't tried again if the permission returns.
- A name an administrator types isn't checked against the address: without the permission nothing can read it.
- startTest keeps its password argument: the door would ask before "prices unstated" is refused, which its contract promises not to do.
- Connecting by the door: a call one package makes of another's act isn't asked (item 463 (3)); none makes one today. `OpSpec`'s comment doesn't list connecting among the acts that ask; 7gsw18 does ask it.
- aiChanges orders by instant, then package, then writing. Not taken in: an AI's own search on a plan; a test in a provider's program.

NOTICES taken on paper, open until the code lands: nn00y8wa1 (ai-catalog), ne2r2j8zp and nnd1cd54m (ai-accounts), nb9m3nd98 (ai-use), n98h2nca2 and nzwaqfq47 (keyholder). Seen, not this unit's to settle: n88fpz7rj, njc92xw4h (fleet/agent), nrqxn8dxj (fleet/ai-tester).

CLOUDFLARE, read 25 December 2026
- developers.cloudflare.com/ai-gateway/configuration/custom-providers/ : slug unique in the account, 409 (1003) when taken; `enable` false by default; deleting stops calls at once; base_url is the root domain.
- .../configuration/authentication/ : a permission for one gateway can't make, change or delete a custom provider; an account-wide token (Run, Read or Edit) works on every gateway, and "any such token can spend" the keys stored there. So the old sentence that the token makes no call through the gateway is gone for the wider one.
- /api/ai-gateway/custom-providers/ and its methods: create takes `AI Gateway Write` alone; list takes that or `AI Gateway Read`; an entry's `headers` may hold credentials.
- Not known: the status of a refusal for lack of the permission; whether base_url comes back as sent; whether two entries may share one; how many an account may have; what becomes of a key stored for a deleted provider. Nothing was tried with a real key.

POSSIBLE QUESTIONS FOR BOB (for whoever lands ai-catalog; built meanwhile as recommended)
- x25wvn, jg6v82: may an AI added as taking no key be changed to one that takes a key? Recommended: no, it is added again; the cost is another test.
- x25wvn: when a team grants the permission later, should Civicsmith tell the gateway of the AIs that wait for a name? Recommended: no, as the rule reads now.
Technical, for the canon: 41ck40, yq0xme and kafe1f reworded as the pieces land (words in the owed page).
