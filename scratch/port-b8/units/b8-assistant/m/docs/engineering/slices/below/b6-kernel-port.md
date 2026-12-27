# The kernel's rows of what the packages must change

Branch `claude/s-b6-kernel`. The rows of `../contracts/integration-contracts-intake.md`, "Decided on 22 December", that name the kernel. Nothing pushed, no fold.

## Made
- **`kernel/provenance`:** nothing was left of its two rows. The homes `claude/s-b5-kernel` built agree with `jar177` and `ep3cxn` as folded, with the reading in `integration-below5.md`, decision 5 (a member has one home for each set of projects). "The later marked as repeating the earlier" is `intake/capture`'s (`Of two documents whose rendition digests agree`). The sweep travels in the full export, for administrators only (`y1p6hn`). Changed here: a row about a document limited to a project kept from AI is absent to a run over another of its projects.
- **`kernel/grammar`** (`a7ncz0`): a kind says whether an id in its *earlier* form carries a slug. An `INFO` id is now opaque with none, and `INFO-2025-0420-open-data` still reads. Before, one flag served both forms, so that id would have been refused. `kernel/store` and `kernel/record` compare the new part when they match a kind.
- **`kernel/record`:** it allocates whatever form the kind declares, so an opaque kind already gave opaque ids; a case now proves it, and that an old id replays. `focusOf` names every project a hold on which covers a bundle, and its reader is shown the restriction the bundle was created with, released since or not.
- **`substrate/norms`** (its half of the row, needed for it to compile): a norm answers the projects it was restricted to. A policy is so covered by a hold on the project whose confidential material it came from.
- **`kernel/credentials`, `kernel/authority`** (`f1tz9m`): a wrong one-time password at the founder's claim counts with refused sign-ins, from the same caller and on the claim itself. Too many pause it.
- **`kernel/authority`, `kernel/ops`** (`c93069`): the sight of an assistant's run says whose material is kept from AI (`Sight.keptAway`). The record and provenance leave out what is limited to one of those projects, whatever else the run sees. `materialForAi` answers the same for a package that sends material to an AI outside an assistant's call.
- **`g3cdbq`:** its four citations already carry its present title, and no kernel contract speaks of AI programs outside Civicsmith. Every citation in the eight packages was compared with the canon; two old titles were found and rewritten (`f1tz9m` in authority, `t144kd` in norms).

## Tests
Each changed package once, all passing: grammar 62, store 157, ops 73, record 187, provenance 116, authority 114, credentials 131, norms 171. Biome is clean on them. Dependents were type-checked only.
- Old tests: the only one about these rows is that a claim is under the sign-in window (`credentials/t35-signin`, R38 R1). Kept, inside the new case, but for two parts: refused sign-ins as `admin` paused a claim, and a short password was counted (decisions 1 and 2). Old `keptAway` and hold tests prove the settings themselves, which are `slice/ai-accounts`' and `slice/action`'s.
- Added 11: grammar 1, ops 1, record 3, provenance 1, authority 4, credentials 1.
- Changed, because the canon now says otherwise: norms' case that a restricted policy names no project; the record's cases of `focusOf`, whose answer is a list. The kind's shape in grammar gained a part. No other assertion was touched.

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| grammar `declareIdKind`, `IdKind` | optional fifth argument `legacySlugged`; the kind carries it | store, record (done); capture should give it |
| record `FocusReader`, `focusOf` | answer a list, empty for none; the reader is also given the creation's restriction | norms (done); **`slice/network`**, `slice/action` when written |
| ops `Sight` | optional `keptAway`; one that overlaps `projects` throws | authority, record, provenance (done); whoever applies a restriction itself |
| authority `MemberSecrets` | gains `claiming`; `ClaimAttempt` new | credentials (done) |
| authority `claim` | gains `sign_in_paused`; with no seam registered it answers `secrets_unready` whatever was typed | the claim's screen, the installer |
| authority `materialForAi`, `MaterialForAi`, `MaterialKeptAway` | new | `slice/assistant`, `slice/ai-accounts` |
| credentials `SignInPaused`, `AttemptSignIn`, `AttemptThrough` | words: the claim is among them | none |

The whole tree type-checks (67 of 67).

## What others must change
- **`intake/capture`:** declare `INFO` with `declareIdKind("INFO", "opaque", "sequential", false, true)`, so that ids already written stay valid (`y3v11t`).
- **`slice/network`:** `focusOf` answers a list. A record belongs to a project's week where the list holds it. That now takes in a policy captured from the project's confidential material (decision 3).
- **`slice/ai-accounts`:** `keepAwayReader`'s type is unchanged. Its words (`keepFromAi`, `ProjectKeptAway`) should say that a project's "no AI" covers what is limited to it beside other projects.
- **`slice/assistant`, with `intake/acquisition`'s transcriber:** both calls ask `materialForAi` with the document's projects, read in the scheduler's call, which sees them all. The project the work is for is not enough.
- **`slice/find`, `slice/content` and any other projector:** `restrictedTo` is applied with `Sight.keptAway` as well.
- **The coordinator:** `../BELOW.md`'s row of 22 December stands "To do" for what is done here; I left it, since other branches edit the same line.
- **The composition root:** gives `materialForAi` to those packages.

## Notices taken
- Provenance: `nf80vgy30`, `nj4srk0e2`, `n1g2g7y5a` (all met before; checked).
- Record: `nwv1k69w1`, `n97hnwsrq`. Grammar: `n6v75be6a`.
- Credentials: `navgbwebr`. Authority: `ny7h8z571`, `n9qjzag43`.
- Norms: `ndj7wd5mm`, `ntyay36en`; and, needing no change, `n1eebsvx2`, `n1r5g6dcb`, `n69z2c8ct`, `nd1g6q6jx`, `nexd8g0gy`, `ng5bg22bj`, `npkzfay4c`, `ntg0v3jzw`, `nx7edeag5`, `nxh4q2hvy`. Ops: `nhx3v3gfw`, the same.

## Decisions, each with its cost
1. **The claim is an account of its own in the counts,** beside the caller's. *Cost:* before the claim is made, a stranger who keeps typing wrong ones can hold the founder off, as anyone can a member's sign-in (item 326 (a)). Counting callers alone would give a guesser with many addresses no limit. The old program counted the claim as the account `admin`; the founder now chooses any handle.
2. **A right one-time password takes its count back** even where the handle or the new password is refused: it was not a wrong guess. *Cost:* the old program counted those too; whoever holds the right one-time password can already claim.
3. **One list serves the hold and the weekly seal.** *Cost:* the hidden project's own seal lists its confidential policies too. They are its members' work, and only a digest is sealed; two reads would let the hold and the seal drift apart.
4. **A released policy stays under the hold:** it was still captured from that material, and a purge can't be undone. *Cost:* it waits for the hold's release.
5. **`keptAway` travels with the sight** (`ckmj2n`), rather than each package asking authority. *Cost:* it is optional, so a producer that forgets it leaves nothing out. Only authority produces sight.
6. **For a run under any keep-away, provenance asks the document,** not its row, since a row may name fewer projects than limit the document. *Cost:* one more read for each document.

## Questions
- **Technical, `dcw5xt` against `a7ncz0`:** a restricted policy's id (`STD`) still counts, which the norms contract states as a limit. *Recommend:* make `STD` opaque with its earlier form still read, as `INFO` is, before anything is installed.
- For Bob: nothing.

## Fixes
What the blind verifier found (`b6-kernel-verify.md`), each checked against the canon and the code. Nine fixed, one left to the coordinator, none rejected.
- **V1, fixed.** A creation may name what it was captured from (`Creation.capturedFrom`). The record adds every project those bundles are limited to, seen by the creator or not, and shows the creator only those it sees. Norms names every document its passages lie in. Tests: record and norms, a document of two projects.
- **V2, fixed.** The same change: the policy is limited to B too, so a run over A does not find it. Same tests.
- **V3, fixed.** Where some project's material is kept from the caller, a receipt is absent unless the caller may read every document whose facts it states. The receipts gain a column for a page's document (step 4), since the row did not name it. The page's case was real too, and so was a file cut from such a part. Once the file's own document is open to the team, so are the facts, as the contract said.
- **V4, fixed.** `MaterialForAi` says that the projects must be every one, that `BundleView.restrictedTo` is cut to the caller's sight, and that the scheduler's call reads them all.
- **V5, left to the coordinator.** Real, older than this change, and stated in the norms contract as a limit. See Questions.
- **V6, fixed.** One authority case runs both races and reads what the seam was told.
- **V7, fixed in this report.** The notices are listed below and the question that was out of date is gone. `3d7khy` is a question below.
- **V8, fixed.** The test has its citation again.
- **V9, fixed.** Every comment line this branch lengthened past 120 columns is wrapped. No words changed.
- **V10, fixed.** The header names the reader.

### Contract changes of the fixes
| Item | Change | Reason | Contracts that use it |
|---|---|---|---|
| record `Creation` | optional `capturedFrom` | V1, V2: only the record knows the whole restriction | none in its types; `slice/bias` names `restrictedTo` in a comment |
| record `RestrictionUnseen`, `RestrictionMalformed`, `RestrictionMisplaced` | words: they cover `capturedFrom` | the same | none |
| provenance `Unpacked`, `ServedWithPage` | words: when the receipt is absent | V3 | none |
| authority `MaterialForAi` | words | V4 | none |
| norms `declareNorm`, `RestrictionRefused` | words: a project the member does not see | V1 | none |

Dependents of record and provenance type-check.

### Tests of the fixes
Run once, all passing: record 188, provenance 117, authority 115, norms 172 (one more each). In ops, credentials and grammar only comments changed, so their tests were not run.

### What others must change
- **`intake/capture`, and whoever creates a document from another limited one** (a file cut from a container, a page's part): give `capturedFrom`. Otherwise a file cut from an archive limited to A and B, kept to A, is itself read by a run over A although B says "no AI", and a hold on B misses it. A redacted copy is not one of these: it may be seen more widely than its original.
- **`slice/assistant`:** a file may be read with no receipt of it. That means its origin is kept from the run, not that it has none.

### Notices, ready to close with this branch
Beside those under "Notices taken":
- Provenance, requirement: `nqj8tx34z` (`tm1shf`) and `nwxqe2nfw` (`aax7vk`), whose words now say what the code does. `n8kqcg0z6` (`jar177`) stays open until `3d7khy` is decided.
- Credentials, requirement: `ngkqkmx29` (`a2kr29`) and `nmdpfb9xe` (`a48ekq`). Ops: `njbez0keh` (`a48ekq`). The merged contract and code already have the 31 days, the median of 28 days, ten attempts and five times, and the week after.
- Contract notices, needing no change. A notice cuts a long text short, so this rests on the part it shows and on the types, which check:
  - record: `n22tvkvsf`, `n27qx6f77`, `ngjrt5xs6`, `njy7vw506`, `nq877k1tw`, `ns3fnhz4r`, `nsj2kgbwe`, `n7dp2h1rg`
  - provenance: `n1kk3aef2`, `nepptrcep`, `nfe4zajsz`, `nm56mxfvp`, `npbt5mrjp`, `nqg3fa7tt`, `nrgfm829c`, `nxhzxy29g`
  - authority: `n34a15em2`, `n9rby9khw`, `nz66zcxex`, `nhdb4khfv`
  - credentials: `n8h558m2k`, `ndtcrm06z`, `nq7zqym4c`
  - norms: `nj5dhqsp3`

### Decisions of the fixes, each with its cost
1. **The member is never told that the policy has another project.** *Cost:* B's members see the policy and may release it, and the declaring member is not warned.
2. **To a caller with something kept away, a receipt whose container or page is no longer held is absent.** *Cost:* an assistant loses the origin of such a file. The record cannot tell what was purged from what is hidden.

### Questions of the fixes
- **For the coordinator, `3d7khy`:** telling whoever may act on a document that still holds the bytes the ground and date of a removal elsewhere is not built, and no package cites it. *Recommend:* give it to `kernel/provenance` as a unit of its own. `expungeDocument` knows the digests and the ground, and would keep a row for each digest that names no document.
