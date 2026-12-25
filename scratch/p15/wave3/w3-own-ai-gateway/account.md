# w3-own-ai-gateway: account

Branch claude/w3-own-ai-gateway in /home/user/w3-own-ai-gateway, three commits (02cb5a18, the merge of origin/main 034a6c8b, 993bade6), not pushed. `pnpm check` of the four packages passes on the merged tree; biome is clean on them; ui/entry, slice/assistant and slice/restore type-check. `canon merged --dry-run`: "The merge would raise no contract notice." `package-keys --check`: the lists are as the canon has them.

## Done
- slice/ai-catalog: contract.ts is the paper word for word, bound, but for the one change below; the paper is taken out of splits/contracts (slice-ai-accounts.ts and slice-ai-use.ts stand). New `src/at-gateway.ts` and table `own_ai_at_gateway`: name drawn and row written in the transaction that adds the AI; each ask to tell is written before it is made and taken off only by an answer that settles it. Telling and taking away are finished by `ai-catalog-upkeep`, each row by its own next instant. `CatalogNow.atGateway`. A name typed by an administrator stands in `own_ai.typed`.
- `own_ai` has a migration: a name given before becomes the administrator's (`typed`), an AI with none takes no key (it could take none before).
- slice/ai-accounts: `doorChanged`, `keysGone` (a place in the key store now keeps its plan, `key_place.plan`, by a migration); `AiAttention` has `gateway_name` and `left_at_gateway`, moved from the paper of slice/ai-use, since administrators had else been told of neither until that package has its code.
- edge/words: three refusals, the states and causes of `AtGateway`, what `removeOwnAi` answers, two kinds of attention. app/plane: `gateway: fleet.keyholder`.
- docs/engineering/slices/port/owed/w3-own-ai-gateway.md.

## Contract changes, with their users
- `AtGateway` (slice/ai-catalog): a fifth cause of `to_be_typed`, `put_back`. The paper had no true answer for an AI that came with a team's copy: what was told can't travel, since a name is one installation's and removing the AI in the new copy would take away what the old one put there. Users: edge/words (done).
- `AiAttention` (slice/ai-accounts): the two kinds, in the words of the paper of slice/ai-use. Users: edge/words (done), slice/ai-use (passes it on).
- The rest is the paper. Must act: none.

## Faults met and mended
- A key readied while the plan's door changed would have been waited for under the old name: `overtaken` refuses it (`key_store_unavailable`), in connecting and connecting again.
- `saveOwnAi` now waits for the gateway: one removed meanwhile answers `ai_unknown`, where it would have thrown.
- edge/words said "Refused by its provider" and "Its provider refused it." of accounts whose member left, whose sign-in ended or whose door changed: now "Has to be connected again" and "It has to be connected again."

## Notices taken (to close once the pull request has a number)
nn00y8wa1, nnd1cd54m, ne2r2j8zp, nb9m3nd98. Not this unit's, open on what it changes: n2ajsad55 and npkpqvx27 on app/plane (item 556). `canon notices --below` for the four packages names 76 in all, those four and two among them; I read the first 18 packages of that list alone, so whoever lands it runs it again.

## Tests
- Catalog, new: telling and the names; address and key use fixed; each answer's cause, the name given, refused and corrected; asked again by the same name; taking away (keys, five minutes, left, a day); removed while being told; a copy put back; the migration of `own_ai`. Cases that changed an address change the host now, since an address can't change; the refused forms of a name moved to `gateway_name_refused`.
- Accounts, new: no key before the gateway knows; a corrected name; the race above; removal after the keys, and what is left told once. The case of an account "that was" connected by a key and lost its name went: that can't happen any more. Its proof that such an account serves nothing is in the case of the corrected name.
- Not tested: `keysGone` for a place recorded before places kept their plan (taken as possibly the plan's own, unless an account has it).

## Technical decisions, each with its tradeoff
- What the gateway was told is export class `never`. An administrator of a copy put back gives a name by hand, or removes the AI and adds it again.
- `gateway-unavailable`, `keyholder-unreachable` and `answer-unreadable` count as unanswered; `request-unknown` as answered with nothing done. Asked again every 15 minutes without end, as the contract has it: a keyholder that never answers is asked 96 times a day for each such AI.
- An `ok` that comes after another ask's refusal makes the AI `told`, unless a name was typed, which stands.
- `doorChanged` also refuses an account that serves by a reference or a federated account while a key is being entered for it, as the contract says: it stops until its owner connects it again.
- The change `doorChanged` writes on each account is `connection_refused`, by the administrator, so the list of changes needs no new code.
- A name of the form `custom-civicsmith-own-` and 32 hexadecimal digits is refused from an administrator whichever installation drew it, and so is every door of `keyDoors`, listed or not.

## For the checkers
- Nothing was moved out of slice/ai-accounts here, so none of the lines of pull request 279's compacted builder was moved; I didn't look for them, and they stand for the unit that moves that package's code.

## Questions
- None for Bob that I see. Technical, on `x25wvn`: may a copy put back tell the gateway of its AIs by itself? Followed: no, since the entry lets the permission be used only as an administrator adds or removes an AI.
