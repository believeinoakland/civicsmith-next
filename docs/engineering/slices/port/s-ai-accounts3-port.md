# AI accounts: unattended work on every plan, keys given to providers' own programs, and nine more programs

23 December 2026, branch `claude/s-ai-accounts3`. No provider was called and no account was used. Programs were downloaded and run only inside containers with no network, against a stand-in for the provider.

## Done
1. **Items 376 and 378.** Every plan states, once for each of its ways, whether unattended work is `allowed` (with a condition where there is one), `ruled_out` or `not_clear`. The last says why: two meanings, silent, not read, or not judged to this standard. A list that leaves it out is malformed. Only `ruled_out` refuses, with the words. An account shows its own answer, so the member sees it where they switch such work on. No provider is named in code, and no value is loaded: the values are `UNATTENDED-RESULT.md`'s, for the list's keeper. The "ruled out" tests use invented words.
2. **A key given to a program** (item 313): `openKey` of `fleet/provider-programs`, and the way `program_key` of `slice/ai-accounts`. The key goes from the browser to the keyholder's form, and by `curl` into a file of the program's own user. The host never reads it.
3. **Nine programs**, 19 → 28. All nine have something usable.
4. **The §6 text of `s-ai-accounts2-port.md`** is corrected. This unit's is below.

## The programs
| Provider: program | Connects by | How far known |
|---|---|---|
| DeepSeek: DeepSeek Harness 0.3.0-rc.4 | sign-in; the member brings back an address | run |
| Moonshot: Kimi Code 2.10.2 | sign-in, code shown | run |
| OpenCode 2.6.7 | sign-in, code shown | run, sign-out too |
| Poe: Poe Code 20.0.8 | sign-in; an address brought back | run |
| Factory: Droid 1.39.0 | sign-in, code shown; or key | run, both |
| JetBrains: Junie 26.12.2 | **key alone**: it signs in only on its own screen | run |
| StepFun: Step Code | sign-in, page only | **read**: its download host is blocked in this session |
| Xiaomi: MiMo Code | sign-in, code pasted | **read**: the same |
| Warp: Oz CLI | sign-in, page only; or key | **read**: the same. Its tools can't be turned off |
| Amp, Cursor, Devin, Tabnine | sign-in, as before; now also a key | the key's name was read in their documents |

"Run" is against the stand-in, never with an account. Running them changed five adapters that had been written from documents: Junie would not have started at all; Droid ignores its tool switches over the protocol, and does have a sign-in; DeepSeek still offered a tool; Kimi's failed sign-in ends as if it had worked; OpenCode's sign-out needs an id.

## Tests
| Package | Before | Now |
|---|---|---|
| `slice/ai-accounts` | 240 | 245 |
| `fleet/provider-programs` | 97 | 119 |
| `fleet/keyholder`, `dist/ai-list` | 101, 56 | the same; one of the 56 is passed over, since this machine has no `ssh-keygen` |

None dropped or weakened. The test of `whilePresent`'s form became two for `unattended`; `presence.cases.ts` is now `unattended.cases.ts`.

## Contract changes
| Item | Users |
|---|---|
| `ListedPlan.unattended` (required), `Unattended`, `UnattendedBy`, `TermsRead`, `AiAccount.unattended`, in place of `whilePresent`, `WhilePresent`, `PresenceWords` | `dist/ai-list` |
| `while_present_only` → `unattended_ruled_out`; `ChooseDetail.whilePresent` → `ruledOut` | `slice/assistant` |
| `ConnectWay`, `SignInWay` + `program_key`; a plan that names a way twice is malformed | `dist/ai-list` |
| provider-programs: `openKey`, `KeyOpened`, `OpenKeyCode`, `ProgramFacts.takesKey`; `signInEnds` may be `null`; `SignInEnd` + `address-pasted`; `way-not-offered` | `fleet/keyholder`, `slice/ai-accounts` |
| `fleet/agent`: `AiAsked.door` | `slice/assistant` |
| `slice/assistant`: `attendRun`, `ATTENDED_MINUTES`, `RunWait` + `member` | none yet |

## Notices taken
- `slice/ai-accounts`: `nc480bns6`, `ng41fq43d`, `nmdp5rkb5`, `nvyv5200j` (built or cited anew); `n21z4bdk9`, `nts61db2s`, `nx7w29x9a` (nothing to change).
- `slice/assistant`: `n7zs5pg99` (built). `fleet/agent`: `n4y4t14gh`. `fleet/keyholder`: `nape0yq5j`, `n9g77fn55`. `fleet/provider-programs`: `njz5xardn`, `nakas2p8x`. `dist/ai-list`: `nje6jp26x`, `nacw2nb9d` (all nothing to change).
- **Left open:** `nfq5styyf` (`dist/ai-list` still tells Bob by e-mail; `OWED.md` says the means is undesigned), and the other notices of the assistant and its worker, which came with other units' folds. None was marked closed in the canon: this unit was told not to fold.

## Decisions
1. **A key's place is a kept file, put in the program's environment by a shell.** *Against:* whether the key is good shows only at the first answer. *For:* nothing of ours reads it, and nothing is asked of a provider before.
2. **A key in a program can't be lent to a project,** as a sign-in in one can't: what opens it is sealed to its member. *Against:* `qbsdjh` lets a member lend their own API account (question 1).
3. **Whether the member is there is said by the page that shows the run** (`attendRun`), once a minute, and holds for three. *Against:* a lost message stops such a plan's work early; it never goes on too long.
4. **OpenCode's sign-in is taken out of its database,** which holds conversations too. *Against:* a token renewed in an answer that is cut off is lost, and the member signs in again.
5. **Droid is asked by its own lines, not the protocol,** so that its tools are off. *Against:* its answer comes whole, not in pieces.

## Questions and what others owe
1. *Technical, `qbsdjh`:* may a key given to a program be lent? *Recommend:* yes, later, by sealing what opens it anew for each project lent to. Today it is refused `not_lendable`.
2. **Before Step Code, MiMo Code and Oz are offered,** run each against the stand-in, where `static-openapi.stepfun.com`, `mimo.xiaomi.com` and `app.warp.dev` can be reached. Given how the others went, expect faults.
3. **The list's keeper:** `UNATTENDED-RESULT.md` gives no page for a "silent" row, and the list needs the pages read. **The images:** DeepSeek Harness and Kimi Code need `--build-arg NODE=node24`.

## Text for a harvest map §6 item

**Unattended work as a property of every plan, keys given to providers' own programs, and nine more programs** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-ai-accounts3-port.md`). It carries out items 313, 376 and 378. (a) *Every plan states its answer once for each way of connecting, and a list that leaves one out is refused whole.* *Tradeoff:* one plan not judged holds up the list, against a gap nobody sees. (b) *Amp, Cursor, Devin, Tabnine, Factory, JetBrains and Warp can be given a key inside their own program.* *Tradeoff:* a wrong key shows only at the first answer, and such a key can't yet be lent to a project (`qbsdjh`). (c) *The own programs of DeepSeek, JetBrains, Kimi Code, OpenCode, Poe, StepFun, Xiaomi, Factory and Warp are added.* JetBrains' takes a key alone. *Tradeoff:* nine more programs to follow as they change. (d) *A run counts as attended for three minutes after the page showing it last said that its member is there.* *Tradeoff:* a lost message pauses work on a plan that allows none unattended. *Not proved:* no account was used. Six of the nine were run against a stand-in; StepFun's, Xiaomi's and Warp's were only read, and are to be run before they are offered.
