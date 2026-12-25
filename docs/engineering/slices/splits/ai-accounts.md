# Splitting `slice/ai-accounts`

> **Mended on reading all the drawings together, 24 December 2026.** Little here is left to write anew ("Order", below; item 557): be88f960 took the compacted builder's lines off, 6f1fa67f wrote them anew.

**In short.** Yes, into three, one upon another. `slice/ai-catalog`: which AIs there are, which may be used, and what is kept from all of them: about 65 KB. `slice/ai-accounts`: whose accounts there are, how each is connected and set: about 74 KB. `slice/ai-use`: which account serves a piece of work, what it took, and what waits for its owners: about 54 KB. Today 168 KB. Two pieces can't do it: every part of the middle rests on the catalog, and is asked by the use.

**Worst cost.** An account is shown to its owners with how much of each limit is used, and only `ai-use` knows that. So `ai-accounts` asks upward by a slot. Until it is filled, no limit can be told, and nothing serves.

**27 of 34 files change an import**, 20 of them in the three `dist` packages that make, score and ship the list. Those then read 66 KB in place of 168, and nothing about accounts.

## The pieces

| Piece | Holds | Contract, KB: assigned + head and new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/ai-catalog` | the list held and its reader; AIs allowed; checks required and written; a team's own AI and its tests; what is kept away from AI | 53.6 + 11.9 = **65** | 119 | one slot |
| `slice/ai-accounts` | accounts, connecting, sign-ins, settings, limits as set, loans, order and ranking; who was told of a recipient; the choice at setup | 65.1 + 9.3 = **74** | 213 | `ai-catalog`; one slot |
| `slice/ai-use` | holds, calls counted, explorings asked, the name a member goes by with a provider, what was marked seen | 45.3 + 8.3 = **54** | 132 | both |

All three live in the head, in one store, so one transaction can span them. `ai-catalog` is named so since `dist/ai-list` has the other name.

## What crosses

**`ai-catalog` to `ai-accounts`:** 25 names, most of them plain types (a plan, a way, money, a day). **To `ai-use`:** 17. New promises, about 4 KB: the list held and one plan of it; `offered(ai, work, how it is connected)`, every reason an AI is not; `modelGone(tx, …)`; its changes, to be listed with the accounts'.

**`ai-accounts` to `ai-use`:** 26 names, and about 5 KB of new promises:
- `mayPay(ctx, work)`: the accounts available to a member, in the order they are used, each with what keeps it from serving. The ranking is judged here, once.
- `presents(ctx, account, …)`: what an account presents for one call.
- `noteTrouble`, `stopAccount`, `noteOpening(tx, …)`: what became of it, written on the account.

**Slots.** In `ai-accounts`: how much of a limit, a loan and the free amount is used (filled by `ai-use`). In `ai-catalog`: what a new list, or the end of a team's own AI, does to accounts (filled by `ai-accounts`): the built-in one is given, a loan ends, accounts on a removed plan go.

**No cycle:** catalog, accounts, use. `AiAccountsRoot` becomes a handle for each.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Choosing: judging, then holding room, with nothing awaited between | `ai-use` alone writes. It waits first, then asks both others in the same instant; so every promise it asks there must answer at once and never by a promise |
| Counting a call that stops an account, or carried the opening | `ai-use`'s transaction, with `stopAccount` and `noteOpening` in it |
| Trouble: a credential refused, no credit, down | `ai-use` calls `noteTrouble`, and `modelGone` in the catalog, in one transaction |
| Removing a team's own AI with every account on it | the catalog's transaction; the accounts go through its slot |
| A new list taken | the same |
| Setting limits | `ai-accounts` alone; what was used counts since it is asked, not copied |
| Removing an account | `ai-accounts` alone. An open hold serves nothing more, since `credential` asks the account again |
| Keeping material from AI | the catalog alone; asked again at each call |

## Facts with one holder

**`ai-catalog`:** what the list says; whether an AI is offered, and why not; which checks are in force; what is kept away. **`ai-accounts`:** whether an account can serve; who owns it and may set it; the order accounts are used in; what an account presents. **`ai-use`:** how much was used; what room is left; what a piece of work costs; which act paid what; what waits for whom.

## Who uses it

| User | Then |
|---|---|
| `dist/ai-list` (13 files), `dist/ai-scorer` (6), `dist/bundler` (1) | `ai-catalog` alone |
| `slice/assistant` | 8 names from `ai-use`, 6 from `ai-accounts`, 5 from `ai-catalog` (1 file, 1 test) |
| `slice/plans` | `ActEstimate` from `ai-use` |
| `ui/document` | `myAi` from `ai-use` |
| `ui/entry` | `chooseAssistant`, `ownersAi` from `ai-accounts`; keeping away from `ai-catalog` |
| `slice/restore` (a test), `app/plane`, `edge/words` | all three |

## Which cut disturbs fewest

Taking the use off the top: 5 files. Taking the catalog out from under: 24, but each only by the name it imports from, and it is the cut that helps its users. If `ai-accounts` answered the catalog's names on, only some 5 files would change; I would not, since `dist` would go on resting on accounts.

## Order, and what is not known

**Order:** `ai-catalog`, `ai-accounts`, `ai-use`. What a compacted builder had written was taken off and written anew before the split (pull request 387, 24 December 2026), so the code is moved, on the conditions of item 557: each piece is read whole, the moved code as closely as new; every flaw found is mended before it lands; that builder's last lines (about 10 here, 4 in `fleet/provider-programs`) are written anew from the contract; and a part that doesn't hold up is written anew, not patched.

**Not known**
- `ai-accounts` stands at 74, with little room below 75.
- `aiChanges` lists changes of settings and of accounts in one order, by page. After the cut they are in two tables; the catalog gives its own by instant and they are merged. The page's mark must hold a place in both.
- Settings stand in three tables by who set them, each with settings of more than one piece. They divide by name; which goes where I took from the ops, not from the rows.
- The canon needs two more entries, and the package's keys divided.

**For Bob:** nothing.

## What item 534 adds, for the contract job

Civicsmith itself tells the team's gateway of an AI the team brings (`x25wvn`; [item 534](../../../harvest/rulings/534.md)). None of it is in the sizes here.

- **`slice/ai-catalog`** (`OwnAi`, `saveOwnAi`, `removeOwnAi`): saving a new AI that takes a pasted key has the keyholder tell the gateway, and `gateway` is filled in from its answer, or typed by the administrator where the team declined the permission; removing the AI has it taken away again; and an address once saved is refused a change, where `saveOwnAi` takes one today.
- **`fleet/keyholder`:** two new promises, to tell the account's gateway of an address (scheme and host alone, item 499 (a)) and to take away what it told, never to change one, and to touch nothing Civicsmith didn't make; with an answer of its own where the permission isn't there. Its comment on `keyStoreToken` changes: `AI Gateway Write` over every gateway of the account in place of `Individual AI Gateway Write` for the one, what whoever took it could then reach, and that a team may keep to the narrower one. `keyholderLimits` stays.

## Full assignment

Bytes, comments and citations included. Checked by script: 262 items, none missing, none doubled. With the present head and headings (4167 bytes) they add up to the file, 168131 bytes.

**What is added to each piece, KB (estimates):**

- `ai-catalog`: opening words 1.0, imports 1.9, binding 4.9, the list held, a plan of it 0.7, whether an AI is offered for a work 1.3, slot: what a new list, or an own AI's end, does to accounts 0.9, its changes, for one list of changes 0.6, a model gone 0.4, handle 0.2
- `ai-accounts`: opening words 1.0, imports 3.1, slot: what was used of an account 1.6, what an account presents for a call 1.0, trouble, a stop, and the opening said 1.4, the accounts that may pay, in order 1.2
- `ai-use`: opening words 1.0, imports 1.8, binding 4.9, counts shared, by its own consumer 0.6

### `slice/ai-catalog`: 95 items, 53556 bytes assigned, about 65 KB in all

- ids and names (1197): `AI_TEST_ID` 150, `AiTestId` 58, `AiId` 246, `AiProviderId` 238, `AiPlanId` 162, `Day` 80, `Money` 263
- who owns an account (468): `OwnerGiven` 468
- the list of AIs: facts with their page and date (23474): `Fact` 718, `ListedWords` 264, `ConnectWay` 1958, `PlanSignIn` 518, `SignInEnd` 696, `wayLimits` 487, `doubtfulWords` 633, `PlanTerm` 719, `Metered` 137, `PriceLine` 384, `TermsRead` 258, `Unattended` 1290, `UnattendedBy` 142, `ListedPlan` 2816, `PrivacyCheck` 685, `CheckAnswer` 479, `TeamCheckId` 225, `CheckId` 144, `ListedStanding` 713, `OwnSearchGiven` 529, `AdapterSettings` 604, `AskedBy` 841, `ListedForm` 589, `ListedAi` 1906, `TypicalUse` 407, `MoneySpan` 137, `Span` 122, `SharedResult` 1088, `UnreadEntry` 563, `AiList` 758, `ListMalformed` 1203, `ListFormatUnknown` 146, `readAiList` 1315
- what the composition root gives (1988): `SecretForm` 407, `SignedList` 156, `ListSource` 334, `AdapterServed` 146, `SendToService` 945
- binding (577): `keepAwayReader` 577
- codes shared by the ops (1063): `ArgumentsMalformed` 107, `ReasonMissing` 219, `PlanUnknown` 91, `AiUnknown` 106, `OwnerCode` 540
- connecting (371): `LimitsNotTold` 248, `NameMalformed` 123
- which AIs may be used (5978): `NotAllowedAbove` 244, `allowAis` 1072, `CheckLocked` 263, `CheckUnknown` 94, `requireCheck` 960, `CheckStanding` 671, `TeamCheckAnswer` 392, `TeamCheck` 430, `WordsMissing` 144, `writeCheck` 559, `removeCheck` 453, `answerCheck` 696
- keeping material away from AI (1927): `KeptAway` 416, `keepFromAi` 1044, `keptFromAi` 467
- what a member is told first (429): `Recipient` 429
- looking (3911): `ListState` 622, `NotOffered` 1625, `CatalogEntry` 370, `aiCatalog` 1012, `aiResults` 282
- what was used, and what it cost (562): `UseTotals` 562
- a team's own AI that is not listed (10768): `OwnAi` 1600, `AddressRefused` 96, `AdapterUnknown` 106, `saveOwnAi` 1082, `removeOwnAi` 371, `estimateTest` 589, `TestRunning` 87, `startTest` 2306, `TestNotKnown` 157, `AiTest` 1568, `aiTests` 387, `TestAbsent` 119, `ResultsUnsealed` 149, `ServiceUnavailable` 154, `aiTestHolds` 541, `stopTest` 446, `sendTestResults` 551, `switchRetests` 459
- what the assistant's seam asks (843): `Estimate` 843

### `slice/ai-accounts`: 119 items, 65069 bytes assigned, about 74 KB in all

- ids and names (321): `AI_ACCOUNT_ID` 256, `AiAccountId` 65
- what AI is used for (605): `AiUse` 605
- who owns an account (282): `AccountOwner` 282
- what the composition root gives (6707): `KeyPlace` 290, `KeyStoreUnavailable` 186, `KeyStore` 954, `gatewayKeys` 1023, `ProviderUnavailable` 148, `RouteNotInstalled` 228, `SignInRefusedByProvider` 213, `SignInWaiting` 111, `FederatedAccount` 650, `SecretReference` 295, `ReferenceUnreachable` 157, `ReferenceCheck` 383, `JoinedReader` 310, `HiddenReader` 581, `AiAccountsReach` 1178
- binding (7519): `AI_ACCOUNTS_PACKAGE` 324, `AI_ACCOUNTS_READINGS` 390, `AI_PROGRAM_SIGN_IN_PURPOSE` 520, `AI_PROGRAM_LOAN_PURPOSE` 525, `AiAccountsRoot` 136, `AiAccountsStart` 1248, `startAiAccounts` 3539, `SuggestionsReader` 450, `suggestionsReader` 387
- codes shared by the ops (660): `AccountAbsent` 339, `AccountCode` 321
- an account (10027): `Connection` 490, `AccountUses` 1347, `Exploring` 438, `OpenedTo` 769, `LoanLimit` 388, `Loan` 520, `AccountStop` 332, `AccountHealth` 759, `AccountLine` 341, `AccountWithLimits` 359, `RemovedAccount` 413, `OpeningGiven` 764, `FreeAmount` 779, `AiAccount` 2328
- the founder's choice at setup (1984): `AssistantReach` 491, `AssistantChosen` 245, `AssistantAlreadyChosen` 159, `chooseAssistant` 1089
- connecting (12330): `WayNotOffered` 94, `PlanNotOffered` 135, `FederationAbsent` 170, `FederationTaken` 121, `ConnectionGiven` 863, `Connecting` 348, `ConnectCode` 308, `connectAccount` 2419, `reconnectAccount` 859, `KeyNotFound` 140, `confirmKeyEntered` 595, `SignInId` 111, `SignInShown` 837, `SignInFor` 220, `SignInWay` 224, `beginSignIn` 1311, `SignInAbsent` 163, `SignInLapsed` 121, `SignInBrought` 670, `AtProvider` 438, `finishSignIn` 1353, `removeAccount` 830
- an account's settings (9269): `NotConnected` 147, `WarningUnaccepted` 302, `switchAccount` 355, `WarningChanged` 136, `acceptWarning` 579, `setAccountUses` 711, `switchSuggestions` 580, `setExploring` 334, `NothingAsked` 164, `answerExploring` 689, `AisMismatched` 129, `setAccountAis` 321, `NotOpenable` 386, `openAccount` 815, `NotLendable` 499, `PaymentNotTold` 238, `NotLent` 83, `lendAccount` 1454, `endLoan` 483, `NotStopped` 83, `clearStop` 781
- lists of accounts (3637): `ListMismatched` 158, `AccountOrder` 509, `orderAccounts` 510, `TeamBeforeProject` 322, `rankAccounts` 1291, `addTeamAccount` 847
- which AIs may be used (654): `preferAi` 654
- limits (5616): `Amount` 222, `AccountLimit` 1375, `LimitUsed` 611, `LimitStanding` 960, `LimitMalformed` 130, `LimitsAlike` 125, `MoneyNotMeasurable` 525, `setLimits` 550, `NothingFree` 157, `LimitMissing` 126, `payPastFree` 835
- what a member is told first (630): `agreeToRecipient` 630
- looking (3589): `OwnersAi` 1327, `ownersAi` 498, `AiChange` 1052, `ChangesAfter` 132, `aiChanges` 580
- what the assistant's seam asks (1239): `AccountStopped` 267, `OpeningFor` 226, `Opening` 344, `openingStatement` 402

### `slice/ai-use`: 48 items, 45339 bytes assigned, about 54 KB in all

- limits (473): `MyBudget` 473
- looking (2173): `ServedBy` 522, `myAi` 1651
- what was used, and what it cost (8161): `UseLine` 515, `SpanMalformed` 125, `aiUse` 919, `AttentionItem` 147, `AiAttention` 4971, `aiAttention` 1008, `markAttentionSeen` 476
- a team's own AI that is not listed (475): `shareCounts` 475
- what the assistant's seam asks (34057): `UseHoldId` 155, `Room` 682, `UseAsked` 2258, `EndUserId` 269, `FalseAlarms` 707, `Chosen` 2350, `ProjectKeptAway` 278, `MemberNotServed` 138, `NoAccount` 227, `AccountOff` 223, `UseSwitchedOff` 374, `UnattendedRuledOut` 545, `SuggestionsOff` 213, `LimitReached` 353, `FreeAmountUsed` 374, `NoCredit` 201, `RoomTaken` 299, `PayerNotAgreed` 311, `ProviderDown` 190, `RecipientNotTold` 236, `NoAiOffered` 390, `PickNotOpen` 140, `ChooseCode` 507, `ChooseDetail` 1397, `ActEstimate` 564, `OpenedSignIn` 307, `CallCredential` 1197, `CallAllowed` 607, `OpeningSent` 397, `CallMade` 1431, `ProviderTrouble` 531, `HoldAbsent` 179, `AccountsForWork` 14883, `NotAnswered` 220, `NotThisAccounts` 265, `QuestionHidden` 290, `accountsForWork` 369
