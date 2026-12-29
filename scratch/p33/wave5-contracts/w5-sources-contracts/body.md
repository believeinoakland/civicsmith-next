The contracts of the pieces that `intake/sources` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 5; harvest map §6 items 525, 528, 529, 532 and 556). Documents alone: nothing under `packages/` changes.

## What it does

- **Three pieces, one more than drawn**, made from the contract as pull request 406 has it, with what `main` changed since:
  - `intake/inbox`: what arrives from people who aren't members, the senders behind it, their secrets and their answers;
  - `intake/sources`: who a source is, who gave each arrival, what shows a document genuine, consent and its withdrawal;
  - `intake/source-parts`: the source part of a team's copy, locked member by member, and its opening once the copy is put back. With it, `intake/sources` would have stood near 110 KB.
- **New in the contracts**, mostly for item 556:
  - the locked rows of each package (`inboxLocked`, `sourcesLocked`);
  - a source's answer as a kind of item of its own, with its table of states;
  - a consent in doubt, where an opened part brings a withdrawal (`ConsentEntry.doubts`, `settleConsent`);
  - the standing warning after a copy is put back (`sourcePartStanding`);
  - the day a response was withdrawn (`withdrawnOf`, item 546).
- **The classes of a table**, word for word in the page: `leaves_locked`, for rows that travel only locked in a complete copy, and `complete_copy_only`. `kernel/store` takes them in a job of its own, before this family's code.
- **What is owed**, by whom, and how the code is to be moved: `docs/engineering/slices/port/owed/w5-sources-contracts.md`.

Sizes in bytes, measured as the papers stand, and estimated as a contract bound to its code:

| Paper | Formatted | Bound, about | Checkers |
|---|---|---|---|
| `intake-inbox.ts` | 66,903 | 69,300 | one |
| `intake-sources.ts` | 87,383 | 89,800 | two |
| `intake-source-parts.ts` | 22,064 | 23,300 | one |

`intake-sources.ts` is so close to 90,000 that anything added to it means another cut first: the givers.

## How it was checked

By script, all 146 items of the source stand: 142 in exactly one paper, 105 of them word for word and 37 with a listed change, and four divided between papers. A blind check read the papers against the source and the canon. Its findings were mended in the papers or on the page, but one, which concerned documents outside this unit; the page has its text for the coordinator. Nobody has read the mends blind. After `main` was merged in, with no conflict, the papers were type-checked against its contracts, the papers of waves 3 to 5 and a scratch copy of `kernel/store` with the new classes: no error in any of the three. No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes once the pieces land is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`intake/sources` is divided in three: `intake/inbox`, `intake/sources` and `intake/source-parts`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) The locking of a copy's source part is a package of its own. *Tradeoff:* one package more. (2) The browser makes the lock from the passphrase, so the program never has it. *Tradeoff:* a new foundation, `found/part-locks`. (3) A copy has one unlabelled part for each active member, all of one length, by all that is held. *Tradeoff:* the copy grows with the team, and its maker learns that more than 4 MiB, or a fourfold of it, is held. (4) The latest act on an item governs, and what was expunged stays so whichever part is opened later. (5) A withdrawal by a known secret whose question isn't found counts as one of everything. *Tradeoff:* a mistyped question asks a member to record that, also in a team that never moved. (6) The warning about missing withdrawals never ends once a copy was put back. *Reading* of `j3d8gp`, wider than its words; asked of Bob as `q945n7yqb`. (7) Files still waiting in the inbox stay behind, and whoever asks for or signs a copy is told first. *Reading* of `5871np`; asked as `qkrdzdmzv`. (8) `attributionOf`, `restsOf` and `sourcesOf` leave out an arrival the reader may not know of; `withdrawalsWaiting` and `sameGiver` count it. (9) While nothing has bound the kind `answer`, `inbox` and `inboxItem` throw. *Tradeoff:* a test's world must bind it.

## Questions for Bob

All three are in the viewer. The papers follow the recommendation meanwhile.

- `qmxtm1q7x`, on `e7sb3z`: whether the key by which sources' secrets are known goes along in a copy, locked. The recommendation is yes, but the papers leave it out until he answers, since `5871np` says that a copy carries no secret.
- `qkrdzdmzv`, on `5871np`: (7) above.
- `q945n7yqb`, on `j3d8gp`: (6) above. The canon's words change only if he agrees.

## Left open

- Until `qmxtm1q7x` is answered, a source from before a move isn't known by their secret in another installation, and a member records what they say. The papers state this limit, and the page where a source answers says it to everyone.
- The source part of a copy is sometimes fetched twice, when its parts were made anew meanwhile.
- `ORDER.md`, `splits/README.md` and `splits/sources.md` don't have the third piece yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role, to be folded before a piece lands.
- Before the family's code lands: the two classes in `kernel/store` with `slice/export` and `edge/words`; a start for `intake/inbox` with a starter for tests' worlds; and the jobs that bring its users into step. `intake/source-parts` waits for `found/part-locks`, a change to `kernel/credentials`, and `slice/docket` answering for an away member. The page has the order.

## Known faults

None in the papers.

## Notices

None is closed by this pull request, and none was raised. The papers meet these in their words, and the pull request that brings the code closes them: `n4hm1vaqs`, `nrpr2h3xh` and `nttfhpd3y` on `intake/sources`; `n9ks6g4d0`, `nqbtwf5qa` and `nvfwbefak` on `intake/inbox`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
