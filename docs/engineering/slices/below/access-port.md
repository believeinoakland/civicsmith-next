# Access: what the slices' level 0 needs of authority, credentials, instance and notice

Branch `claude/below3-access`. Rows of `contracts/integration-contracts-l0.md`, "Left open".

## Done

| Row | Item |
|---|---|
| authority: is a member active, whoever calls | `activeMemberReader`. Fits fetch's `FetchStart.activeMember` and bias's `BiasStart.active` as they stand. |
| authority: is a project hidden, and since when | `hiddenReader`: `{ hidden, lastHidden }`, `null` for an id that names no project. Fits ai-accounts' `HiddenReader`. |
| authority: **not in the table, added** | `joinedReader(project, member)`. The integration report says `positionReader` fills ai-accounts' `JoinedReader`; it does not: it takes a call's context and answers for the caller alone, while ai-accounts asks about a named member with no session. |
| credentials: replace a sealed secret | `replaceSecret`: same id, purpose, member and subject, in any call that may open it. |
| instance: who the team is | `setTeamDescription`, `teamDescription`, `teamDescriptionReader`. |
| notice: kinds | **Already met; no code changed.** See below. |

**Why `kernel/notice` needs no kinds.** Its contract has each package declare its own kinds as items of its own contract (`declareItemKind`), and a To-do kind names the ops that resolve it, which are the slices': the kernel cannot import them. Read against the item type and the judge, every item asked for can be stated:

- **Bias debt** (`slice/bias`): To-do, resolved by `resolveBiasDebt`; addressed to each member of `BiasDebt.to`, or `nobody_yet`.
- **Fallen measure** (`slice/bias`): Noticed, `setAside: false`, since `keepStatement` is the act that quiets it, offered as an option.
- **Export** (`slice/export`): Noticed, `setAside: false`, case `installation`, addressed to `administrators`. Its producer pages `exportNotices` and says the bound in the item's words (`ztvy8h`).
- **`aiAttention`** (`slice/ai-accounts`): exploring is a To-do resolved by `answerExploring`; what an owner can act on (limit, reconnect, stopped, re-tests off) is Status with that act; what is told once is Noticed, keyed by its `item`. Two cautions. A stopped account of another owner takes the stop itself as its subject, because `title: null` may not stand for a title withheld. `list_old` and `no_list` have no act, so by `13278s` they are shown in place and are not items.

## Tests

No old test on these subjects ran here: the old description's two (`member-roster/t34-settings`, R44 and R45) were ported as cases, less its history read, which no entry asks for. The old code had no replaceable sealed secret and no such readers.

Added 11 cases, dropped none: authority 3, credentials 4, instance 4. Extended 7 of the existing ones for the new fields, table and ops. Run once when finished: authority 105, credentials 105, instance 44, all pass. The dependents of credentials type-check. Biome is clean.

## Contract changes

All additive for callers.

- `kernel/authority`: `ActiveMemberReader`, `JoinedReader`, `HiddenReader`, `ProjectHiding` and their three makers. No users yet; for fetch, bias and ai-accounts.
- `kernel/credentials`: `replaceSecret`, `SecretReplaced`; `SealedSecret` gains `replaced` and `replacedBy`; `keepSecret`'s comment no longer says a secret changes only by a destruction and a new keeping. Users of the sealed secrets: fetch and ai-accounts, neither of which reads `SealedSecret`.
- `kernel/instance`: the description's types, bounds, codes, two ops and reader. No users yet; for bias.

Tables: `projects.hidden_at`; `sealed_secrets.replaced_at` and `replaced_by`, in their first step since nothing is installed; a new table `team_descriptions`.

**`slice/bias` must change its own type before its code.** Its `TeamDescription.kind` is one text or `null`; the canon lets a team pick several kinds and describe its own (`v74v0c`). It should take instance's shape. Done since: see V3 under Fixes.

## Notices

Four are open on `kernel/authority`: nc78gwx87 (`wtjztg`), nqt6y0q30 (`72kdx3`), n52rm1mm2 (`ec0aqr`), n6tb7mb4y (`kj10z9`). `below2-projects-port.md` already took them. None is cited in the package or changes its code, and I agree. They still want closing with the pull request. None is open on the other three.

## Decisions

1. **When a project was last hidden is a column, not read from the history.** A project hidden because its creation gave no setting has no entry there. *Tradeoff:* one more column. Its creation counts as making it hidden.
2. **`joinedReader` answers false for a deactivated member**, so work never goes on for one who has left. *Tradeoff:* it cannot tell "left the project" from "left the team"; `activeMemberReader` can.
3. **`replaceSecret` takes the opened secret, not its id.** Of two calls that opened one token, the first to replace it stands and the other gets `secret_replaced` and opens it again. *Tradeoff:* the token must be opened in the same isolate as it is replaced, which trading it requires anyway.
4. **The entry says when it was replaced and in whose call**, and the encryption is bound to both. `kept` and `keptBy` stay the first keeping's.
5. **The scheduler may replace a member's own where the purpose names its class**, as it may open it; the owning package answers for whose work it serves.
6. **The warning before a description goes public is enforced:** the op refuses `public_unwarned` unless the screen says it was shown, at each save of a public one. *Tradeoff:* the old op left it to the screen. Members only is the default.
7. **A stranger is told `null` for a members-only description**, the same as for none.
8. **Bounds:** own kind 120 characters, as before; focus 100 things of 200 each, a list where it was one text; purpose 100,000, where it was 4,000. Earlier descriptions are kept, and no op reads them.

## Questions

All technical, each to be followed by a fold; the code follows the recommendation.

- **`y830vm`** says "nothing else is an administrator's" and omits saying who the team is, which `v74v0c`, `58segb`, `8b7npp` and `n304vg` give to administrators. *Recommend* adding it to the list.
- **`vkm3zt`** does not name the description among what `kernel/instance` owns. *Recommend* adding it and linking `3yw02d`.
- **`58segb`** says "as long or short as it likes", and a row has a limit. *Recommend* leaving the entry: 100,000 characters is a technical bound no one should meet.

## Fixes

From `access-verify.md`: five fixed, one not a fault of the code and left to a fold.

- **V1, fixed.** `openSecret` compares the nonce after the decryption, and opens what stands where the secret was replaced meanwhile. The new case opens a secret during its replacement; it failed before the fix.
- **V2, fixed.** Setting a hidden project hidden again keeps the instant, as `ProjectHiding` says. The case on hiding now does so; it failed before the fix. `slice/ai-accounts` still words it "last set hidden"; its shape fits and it needs no change.
- **V3, fixed in `slice/bias`.** Its `TeamDescription` takes `kinds` and `ownKind` in place of `kind` (`v74v0c`). `teamDescriptionReader` now type-checks as its `TeamDescriptionReader`, tried in a throwaway file. Instance's answer also carries `seenBy`, which bias does not declare: its builder should pick the fields its op answers.
- **V4, rejected as a fault of the code.** `v74v0c`, `sc094c`, `58segb`, `8b7npp` and `n304vg` each give the act to administrators, so refusing it would break five specific steps. `y830vm` and `vkm3zt` want the folds recommended under Questions; this task may not fold.
- **V5, fixed.** The case that alters each column alters `replaced_at` too; it fails when `entry.replaced` is taken out of `identityOf`.
- **V6, fixed.** The header of instance's contract is wrapped.

Contract changes in these fixes:

- `kernel/credentials`, `openSecret`: comment only, saying what a replacement meanwhile does. Users: `slice/ai-accounts` names it; no signature changed.
- `kernel/authority`, `ProjectHiding`: comment only, saying that the instant does not move. No contract imports it; `slice/ai-accounts` declares its own like it.
- `slice/bias`, `TeamDescription`: `kind` becomes `kinds` and `ownKind`, so that instance's reader fits. No other contract uses it.
- `kernel/instance`: the header rewrapped, nothing else.

Tests run once when finished: authority and credentials, all pass. Bias and instance type-check; instance's tests were not run again, as only a comment changed. Biome is clean.
