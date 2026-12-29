# Access: verification

Commit `4b0c970`, read against the canon, the contracts and "Left open" of `contracts/integration-contracts-l0.md`. The packages' own tests were not run. Three new probes were run in workerd: two show the behaviour in V1 and V2; the third (a secret replaced in the scheduler's call after its member was deactivated: `secret_destroyed`, nothing written) found nothing wrong. The builder's report (`below3-access-port.md`) was opened with the other files, so this check was not fully blind; every finding rests on the source named, not on that report.

## Findings

### V1 (defect) A secret replaced while it is being opened is handed over all the same
- **Where:** `packages/kernel/credentials/src/sealed.ts:366-369` (`openSecret`).
- **What:** after the decryption is awaited, `openSecret` judges again whether the secret was destroyed or the session ended, but not whether the secret was replaced meanwhile. The caller receives the old secret after `replaceSecret` has answered. `replaceSecret` compares the nonce at the same point; `openSecret` does not.
- **Evidence:** probe: `replaceSecret` is started, and `openSecret` in the same call context up to 7 microtasks later. In all 8 of those interleavings the opening finished after the replacement had answered, was accepted, and revealed the old secret. Started 8 or more microtasks later, it revealed the new one. No test opens a secret while it is replaced.
- **Breaks:** the purpose `replaceSecret` states (`contract.ts:772-781`): what replaced the secret stands, for a token "its other end trades for the next". The holder would present a token already traded, which a provider may refuse. Comparing the row's nonce after the await and, where it differs, opening the new one would close it.

### V2 (gap) Setting a hidden project hidden again moves `lastHidden`
- **Where:** `packages/kernel/authority/src/projects.ts:202-207`; `contract.ts`, `ProjectHiding`.
- **What:** the contract says "the instant it was last made hidden". A second `hidden` setting on a project already hidden makes nothing hidden, but moves the instant. `slice/ai-accounts` words it as "last set hidden", which the code does answer, so the two contracts differ. No test sets a hidden project hidden again.
- **Evidence:** probe: a project hidden at creation, set hidden again five seconds later: `lastHidden` goes from `09:30:00` to `09:30:05`.
- **Breaks:** `ProjectHiding`'s promise as worded. No harm was found in the one planned user, since a hidden project's account cannot be opened to others. Either keep the instant where the project was hidden already, or say "set hidden"; and test it.

### V3 (gap) The reader of who the team is does not fit the slot it was asked for
- **Where:** `packages/kernel/instance/contract.ts`, `TeamDescription`; `packages/slice/bias/contract.ts:569-576`.
- **What:** `slice/bias` declares `{ kind: string | null, focus, purpose }`; instance answers `{ kinds, ownKind, focus, purpose, seenBy }`. `teamDescriptionReader` cannot be registered with `registerTeamDescription` as it stands. Instance's shape is the one the canon supports: a team may pick more than one kind, or describe another.
- **Evidence:** the two types; bias requires `kind`, which instance does not answer.
- **Breaks:** the row for `kernel/instance`, asked by bias; `v74v0c` on bias' side. Change bias' type, or have the composition root map it, before bias' code is written.

### V4 (gap) The closed list of an administrator's powers does not hold the act added
- **Where:** `packages/kernel/instance/src/instance.ts`, `administers` (cites `y830vm`) and `setTeamDescription`.
- **What:** `y830vm` lists an administrator's powers and ends "Nothing else is an administrator's". Saying who the team is is not among them, while `v74v0c`, `sc094c`, `58segb`, `8b7npp` and `n304vg` give it to administrators. `vkm3zt` likewise does not name the description among what `kernel/instance` owns.
- **Evidence:** `canon show y830vm,vkm3zt`.
- **Breaks:** `y830vm` and `vkm3zt` as written. The code follows the five steps, which are specific to the act; the two entries need a fold, not the code.

### V5 (gap) No test shows that the instant of a replacement is bound to the encryption
- **Where:** `packages/kernel/credentials/test/workers/sealed.cases.ts`, the case that alters each column of a row.
- **What:** `identityOf` now binds `replaced` and `replacedBy`. The case alters `replaced_by` but not `replaced_at`, so dropping `entry.replaced` from the identity would pass every test.
- **Evidence:** the `at(id)` helper has no statement on `replaced_at`.
- **Breaks:** `sb2bzx` (`2nzkzj`): a promise the package makes of every column its entry states, shown for all but one.

### V6 (standard) A header comment was left unwrapped
- **Where:** `packages/kernel/instance/contract.ts:2`, 148 characters.
- **What:** the line was edited in place and not rewrapped; the lines around it keep to 120. Biome does not wrap comments, so nothing reports it.
- **Breaks:** `vg78jc` in spirit only; cosmetic.

## Checked, nothing found

- **Hidden projects:** `hiddenReader` and `joinedReader` are made only from authority's hold, and no op answers them, so no caller reaches them. An id that names nothing answers `null`; a sight that is not `discoverable` reads as hidden.
- **Active members:** only a stored `1` reads as active. A handle nobody holds, and any other value, read as inactive; a read the store refuses throws.
- **Replaced secrets:** another package, another member and a class the purpose does not name are refused. The first of two replacements stands, a destruction or an ended session meanwhile wins, and nothing of the old one is left in the row.
- **Who the team is:** the public is told `null` for a members-only description, as for none; the warning is asked at every save of a public one; an administrator's standing is judged before what is given.
- **`kernel/notice`:** the row is met without a change. Each package declares its own kinds (`declareItemKind`), and a To-do kind names the ops that resolve it, which the kernel cannot import. `resolveBiasDebt`, `keepStatement`, `exportNotices` and `answerExploring` exist in the slices' contracts for the kinds to name.
- **Workers safety:** no state between requests in the new code; clock and randomness are the ones passed in.
- **Titles of the entries newly cited** agree with the canon, read one by one: `canon stale --local` could not run here (it needs `npm ci` in `tools/canon`).
- No old ids, old comments, TODOs or foreign SQL were brought in.
