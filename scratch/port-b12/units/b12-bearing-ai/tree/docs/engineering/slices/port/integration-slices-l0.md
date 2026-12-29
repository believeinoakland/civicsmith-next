# Integration: the slices' level 0, the implementations

Two stages: `slice/looks`, `slice/bias` and `slice/export` first; then `slice/guides`, `intake/fetch` and `slice/ai-accounts`, with `main`. Where they differ, the second holds.

## The first stage: `slice/looks`, `slice/bias` and `slice/export`

22 December 2026, branch `claude/slices-l0`. `claude/s-looks` (`7efdf7f`), `claude/s-bias` (`7aeae28`) and `claude/s-export` (`658bbc0`) merged in that order without a conflict. `tsconfig.json` already refers to all three, and `pnpm install` left `pnpm-lock.yaml` as merged. `main` has since moved to `711a7ef` (pull requests 156 to 159: harvest map items 322 to 330, provider facts, `fleet/file-scanner`) and is not merged in; a trial merge shows no conflict.

## How it was checked

- The whole tree type-checks (66 tasks). Biome is clean on the three packages and `kernel/provenance`.
- No tests were run. No package was changed by two of the branches, and nothing was changed here; each branch reports its own passing. `ci` runs the rest, those of the packages that use `kernel/provenance` among them.

## Changed here

Nothing in code. No report lists a change another package must make now. `kernel/provenance` gained `registeredHome` on the looks branch: an addition, so no user has anything to do.

## Technical questions decided (text for a harvest map §6 item)

1. **Who replays the corpus' cascades in the meaning scope** (`tnxf4b`): `slice/inquiry`, by one consumer for the whole scope, as survey D has it (`survey/d-inquiry-understanding.md`, "Registers"). *Tradeoff:* until it is written, a document withdrawn from use flags no bias set, nor anything else in that scope, that cites it. It must stand before a team uses bias sets.
2. **A page of the frontier never stops short because it passed over hidden rows** (`jkjtqp`): saying so would tell that something was hidden. *Tradeoff:* a page after a long hidden run may be slow; it is not measured.
3. **Where a look was made in a document stays when its words are expunged** (`arfayn`, `5hfczm`): the row must say what was looked at. *Tradeoff:* a sheet's name taken from a purged document is still read by the scheduler and the operator, never by a member.
4. **A person's title holding a digit is withheld from a rendering in an open standard** (`wj58gn`, `vkn739`), and every other title is given. *Tradeoff:* an address written without a digit would pass, and a harmless "Ward 3 councilmember" is left out, against losing every title, which `7bexns` needs to say how people are related.
5. **The renderings keep the versions of the standards they have.** The event log, the fiscal data package, the open contracting release and Popolo are to be checked against their published specifications before the first release, the fiscal one first. *Tradeoff:* until then a strict reader may refuse a file. The full export does not depend on them.

## Left for other packages

| Package | Change |
|---|---|
| `slice/inquiry` | Replays cascades for the meaning scope (1 above); registers its work with `slice/bias` |
| `slice/assistant`, `slice/understanding` | Register their work, and the order, with `slice/bias` |
| Whoever keeps the team's account of itself | Its reader, for `slice/bias` |
| `substrate/organisations` | A read of lines by a set of entities, so that rendering people does not read every line for each part. Speed only |
| A `tool/` program (item 315) | Takes an export, in the order of `Holder` in `packages/slice/export/test/workers/support.ts` |
| Composition root | `LOOKS_READINGS`, `BIAS_READINGS`, `EXPORT_READINGS` and a test that `readingsUnready` is empty; `nameExporter` and both file stores; the readers and randomness `slice/bias` takes; the three slots of `slice/looks` |
| Whoever may reach the sites | The check in 5 above: they are outside this session's network |

Limits the canon does not state, to be placed with the others: a rendering leaves out what its standard has no form for, listing each by id, and never gives the words for what was bought (`export-port.md`, decisions 6 and 7). Only the holder of the root of trust meets them.

## For Bob

No new question, so there is no `FOR-BOB-slices-l0.md`. Three already with him touch this code, and each is kept in one place: whether leads travel in an export (level 0's question 7), who reads a capture that brought nothing in (question 3), and a file no scanner can clear (`57ccjg`).

## The second stage: `slice/guides`, `intake/fetch`, `slice/ai-accounts`, and `main`

22 December 2026. `claude/s-guides` (`e805a7c`), `claude/s-fetch` (`2154e3a`) and `claude/s-ai-accounts` (`516f025`) merged in that order without a conflict. `origin/main` (items 322 to 334) then merged, with four conflicts, all in `kernel/provenance`.

### Changed here

`main` lets the same bytes have several homes, one for each circle of readers (items 322 (a), 331 (e)), which the slices were written without.

| Package | Change |
|---|---|
| `kernel/provenance` | `registeredHome` is now `registeredHomes`: every home, with no sight, and how many rows could not be read. Only `slice/looks` uses it |
| `slice/looks` | A row keeps every home a capture had at the look. A test for it, and one for text held back in one home and in use in another |
| `intake/fetch` | What is wanted, asked, held, declined or signed is kept by capture *and document*, and read only by who may see that document. `NoArchiveSave` gains `with_page` and `redacted`, for the two routes `main` added. Tests for both |
| `slice/export` | Its `files` are `ExportedFiles`, captured or published: `kernel/store` gained derived files, which no exported row names |

Without the change to fetch, a confidential copy's address could have gone to a public archive because someone asked for a save of the team's own copy.

### How it was checked

- The whole tree type-checks (67 tasks). Biome is clean on the four packages.
- Tests were run only for the four packages changed here: `kernel/provenance` 115, `slice/looks` 97, `intake/fetch` 192, `slice/export` 81, all passing. `ci` runs the rest.

### Technical questions decided (text for a harvest map §6 item, after the first stage's five)

6. **A look at bytes with several homes is seen by whoever may see its authority and any one of the homes** (`jkjtqp`, `jar177`). *Tradeoff:* a reader of the team's copy sees a look that another circle's capture made, if they may also see the act it was made under; asking for every home would hide looks at public material from the team, and so tell it that a hidden copy exists.
7. **A look counts as naming something purged only when every home the capture had then is purged** (`arfayn`, `jar177`), for withholding it and for expunging its words. *Tradeoff:* words kept with a look stay readable to the readers of the remaining home, who expunge them by naming the look.
8. **A revisit is counted on the last look while the two share one home** (`5j76j9`, `jar177`). *Tradeoff:* someone who sees only a home gained since is not told of the revisit; a new row would have told the others that a hidden home came or went.
9. **Each home is attested for itself** (`2vvmf0`, `jar177`). *Tradeoff:* the same bytes may be timestamped twice, against telling one circle what another asked.
10. **A page's part and a redacted copy have no archive save of their own**: the page's save stands for the part, and nothing outside served the copy. *Tradeoff:* a part an archive's save of the page misses is not saved.

The units' own decisions, with their tradeoffs, are in `guides-port.md` (13), `fetch-port.md` (12) and `ai-accounts-port.md` (13).

### `slice/ai-accounts` does not yet meet items 332 and 333

They were ruled while it was being built. It is merged as it stands: nothing uses it yet, and no team has it installed. **It must be changed before anything is built on it or a team connects an account.** Today `src/connect.ts` trades a sign-in's code for a token, seals it through `kernel/credentials`, renews it, and `AccountsForWork.credential` gives it to the package making the call. The canon now asks:

| Entry | What must change |
|---|---|
| `mwzw51` | Civicsmith's main program never holds a token. A key is held by Cloudflare's store and added to each call there |
| `wrnn3d`, `1yvbjm` | A subscription connects through its provider's own program, run for the member, and otherwise through the keyholder; a member is told the keyholder's two limits first. Both are new programs. The survey of providers is `../survey/h-provider-programs.md` |
| `pc2n6f` | The first call with a token carries Civicsmith's opening statement; that it was sent, and any reply, is recorded; an objection is shown to the account's owner, and use goes on |

Contract first: `SignIns`, `ConnectWay`, `CallCredential`, `AccountsForWork.credential`, the sealed purpose. Four citations of `1yvbjm` in its code and tests keep the old title until then, so that nothing says they were met. Its notices for these four entries stay open.

### Left for other packages

| Package | Change |
|---|---|
| `slice/ai-accounts`, `slice/assistant`, the keyholder, the providers' programs | The section above |
| `found/jurisdictions` | Marks a kind that follows a procedure and has no guide yet (`vh1bas`, its notice `naeph4f6b`); then `ProfileGuides` gains a `missing` state |
| `slice/guides` | An act that expunges a guide's text, a review, a reason or a proposal, in the shape of `slice/looks`' `expungeWords` (`9vk4q9`, `etn4a5`). It adds an act to the contract, so its contract comes first |
| `intake/capture` | Calls `armAttestations` after its commit; gives `fetchPart` its plan and `openVisit` the page's earlier visit; calls `forgetDocument` and `cutAddress`; owes attestations for each document it registers |
| `slice/assistant` | Its guide check answers synchronously and never throws on a long text; it gives `choose` the context its op's handler was given, and learns that `UseAsked.present` is gone |
| `fleet/ai-tester`, screens | `UseTotals.callsWithoutTokens`; `Estimate.tokens` may be `null` |
| Composition root | `GuidesStart.randomness`, `GUIDE_WORK_KINDS`, `GUIDES_READINGS`; fetch's network (no redirect followed, no browser header, compression undone), signing key, `forgetDocument`, `FETCH_READINGS`; `AiAccountsStart.projects` and `custody`, `AI_ACCOUNTS_READINGS` |
| The first installed copy | One page, one Drive link, one archive fallback and one timestamp: `intake/fetch` was tried against none of them |

No new question is Bob's, so there is still no `FOR-BOB-slices-l0.md`.
