# From w8-following, for the pull request of w8-following-family

Title of this part: slice/following: what members follow, and the policies the team watches, written anew. Branch claude/w8-following (ba163936b), which stands on claude/w8-follow-readings and changes nothing beyond it but its own package, its page of what is owed and the lockfile. `origin/main` wasn't merged in.

## What it does

- `slice/following` is written from its contract; `src/later.ts` is gone and every item is bound. It keeps what is followed, how, for which project, who is behind it, its last day and its history; the watch of every policy from a public address; what is proposed for following; and the act that takes out words that may not be held. It fills the slot of `slice/follow-readings`, and tells members what changed and what isn't read.
- One table (`MOVES`, src/state.ts) moves a follow or a watch; one place (`src/tellings.ts`) says what a settled reading is told as, for the items, `changesUntold` and `toldOtherwise` alike.

`contract.ts`: 62,578 bytes.

## How it was checked

- `pnpm check packages/slice/following` passes on the last code. Biome passes and the key list is current.
- A blind check read the code against the contract before it read the builder's account: ten findings, nine mended. The tenth is the known fault below. Nobody but their writer has read the mends.
- The builder's tradeoffs and open points were then held against the contract: none but that fault lets a promise fail.
- `merged --dry-run` on the branch: no notice that who must act isn't stated. It would raise one contract notice, of `slice/follow-readings`' change, on `slice/register-imports`.
- Not run: `app/plane`, `tools/world-following`, `edge/words` and the users, which are the landing's.
- No case shows: the codes of `WhyNothingRead` as items, but for `unreachable`; `overdue`; a register's `rows_changed` compared here (it is shown by a stated interest); `differs_untold`; `heldChange` by an override; an `asked` that throws; the takeover of a follow by its own member (it is shown on a policy's watch).

## Known fault, open until its owner is mended

A promise fails, so nothing of the family merges before it is met (BUILDERS.md, rules 6 and 7).
1. `substrate/norms`, `normOf` and `versionInForce` (`n9b2p9a74`), take a call's context, and no read answers how a norm stands without one. This package makes a context by a cast (`OF_THE_TEAM` of `src/policies.ts`), though `kernel/ops` promises that only `admitCaller` makes one, and against `rzqj80`. It serves those two reads alone, and what it learns is told only to a call that sees the policy. Mend: an internal read, applying no sight, of a norm's kind, who declared it, the documents its text rests on, the norm superseding it, and whether that version was in force on a date, with the reason; `null` for one not held. The cast then goes. On `main` nothing gives this yet.

## Contract changes, and who must act

Since claude/w8-follow-pieces (reasons in docs/engineering/slices/port/owed/w8-following.md):
- `FollowingStart.fetching`, new: `app/plane` and `tools/world-following` give the handle of `intake/fetch`, in the landing. Without it a member's browser couldn't be kept by the acts that put them behind a follow.
- `FollowChangedCode` has `reads_otherwise`, new: `edge/words` needs its words, in the landing.
- The unit's "Must act" says `none`, since the family brings the users into step. What changed against `main` is the family's to state: `edge/words`, `ui/find`, `ui/intake`, `ui/subjects`, `app/plane`, `slice/plans`, `slice/registers`.

## What the landing must do for it

- `app/plane`: the start's place, its holds, readers and the order of the rebuilds are on the page. The root joins `standingBehind` with that of `slice/standing-acts` and registers `FOLLOW_TEAM_TEXT` with `slice/find`. `registerFollowReader` of `substrate/time` is filled by the start itself. No forgetter.
- `edge/words`: the page has the sentences proposed for `reads_otherwise`, `other_project` and `words_expunged`, what comes with each code, and the codes that nobody meets, so without words. Its tests run once then.
- The ids of the five kinds of item (`following-1` to `-5`) and the kind of work (`follow`) were not held against the lists of `edge/words`: the landing must.
- After it: `ui/intake`, `ui/find` and `ui/subjects` say why a reading reached nothing (`Follow.failing`).

## Decisions, for harvest map section 6

**How `slice/following` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A follow is a row and a document of the record, written in one transaction, and the row answers every question; a takeover and a new last day write no new version. *Tradeoff:* what is followed is held twice. (2) An act that puts a member behind a follow keeps their browser before its transaction. *Tradeoff:* a refusal inside it leaves the browser kept. (3) An address is read against the registry's names, the names of its query's fields among its words but for a register's answer for one identifier. *Tradeoff:* one search for each word, and a name made of an address's own words stops that follow. (4) A policy is superseded only while its successor, or what superseded that, hasn't ended, and only where the successor is open to all or limited to exactly the same projects, since a machine may be kept away from one project more. (5) Every policy the feed of norms told of is judged once a day. *Tradeoff:* a watch may be made or ended a day late, as the contract allows. (6) A watch whose text is gone goes on with another of the policy's texts from a public address. (7) One settled reading gives at most one item for what was compared and one for what is gone, several pages with their number. In doubt a change counts as untold. *Tradeoff:* a member may be told twice, never not at all. (8) What isn't read is one item for each follow, a second reason in its detail. (9) What belongs to no project asks the hold of the whole store, so that any hold in the team stops the confidential ground.

## Notices

Each open one was read. Met by this piece, to be closed by the landing's number:
- Flaws: `n78qx3m7p` (`over` in `followWordsExpungedUnderHold`; `slice/watches` has it for its notes), `npsqh258p` (`other_project` at `acceptFollow`), `nm7bt8c7x` (`Follow.failing` and `PolicyWatch.failing` say why and where it led).
- Requirements that ask nothing more of the code: `n4xy4nd6h` (`331bs0`), `ncayvgnvg` (`3gq50j`), `n728sn36y` (`3ztv17`). `n3kk52dev` (`mwn6jz`): what relies on a follow is asked under the reader's own sight, by the slot that `slice/watches` fills.
- `nvxazjeqv`: `slice/follow-readings` tells of a file released later by an entry of its own, and this piece makes an item of each.
- `nexvbzeb9` (`openFollowProposals`) is met by the code, but no longer stands among the open notices, so there may be nothing to close, and it couldn't be read.

Left, and why:
- `n9b2p9a74` (`substrate/norms`, `normOf`): the fault above, in a package beneath.
- `nakhwgshs` (`SecondLook`): stands on `slice/following`, and is met by `slice/watches`.

`canon notices --below packages/slice/following` named these and no other; it is asked anew before the landing. New on `slice/follow-readings` since its piece ended, from what `main` now gives: `n80c2fzma` (`importSourceRows`), `nf7t4253g` (`importSourceLines`) and `nzqnww5qg` (`identifiersHeld`, in place of the cast `NOBODY`). They bear on that piece's known faults, and are taken there once `main` is merged in.

## Left open

- No question for Bob was raised: none was met.
