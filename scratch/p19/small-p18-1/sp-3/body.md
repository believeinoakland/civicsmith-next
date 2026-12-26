A project has one watch of an address, and it may be judged against a document withheld from a member. This mends what such a member was told, and four places around it.

## What it does

- **`slice/operations`**: `watchDocument` answers a watch the caller may not see as `WatchUnseen` (no id, `against: null`, the address alone) and no longer throws. `watchInvestigation` answers such a source `watch: null`, and doesn't tell of a stop the caller may not see: the watch stands again, judged against the document they named, as by `watchDocument`. `standAsked` no longer throws there either.
- **`slice/standing-acts`**: `reviseActUnseen` (new), by which a watch that stood for an investigation becomes one that a member asked for, though they may not see what it is judged against.
- **`slice/sweeps`**: `acceptStanding` answers `act: null` where the watch a proposal is taken up into is one the member may not see. The history and the proposal's row keep the uptake and the act.
- **`ui/intake`, `ui/document`**: where a member asks for such a watch, the screen says "Your team watches this address." and offers nothing more of it. Before, the button would have stayed as though nothing had been done.
- **`slice/following`**: `openFollowProposals` refuses the id of a proposal the caller may not see as a position, as it does one that names nothing. Two of its test cases take the id that `watchDocument` answers, and now assert that there is one.

## How it was checked

`pnpm check` passes for `slice/operations` and `slice/standing-acts` (on their final code, before main was last merged in; nothing merged since touches them), `slice/sweeps`, `slice/following`, `ui/intake` and `ui/document`. Each mend has a case or assertions of its own; the ones in the four slices run in workerd. `canon package-keys --check` passes. `ci` runs the rest.

## Contract changes, and who must act

- `slice/operations` `watchInvestigation`, `InvestigationSource`: `slice/projects` (no code yet) passes `null` on with no id, and asks a kept answer anew by each reader's own sight. The merge raises this one notice.
- `slice/operations` `watchDocument`, `WatchUnseen`: none; both screens are changed here.
- `slice/operations` `standAsked`, `proposedWatches`, `ProposedWatch`, `StoppedByMember`: words alone, none.
- `slice/standing-acts` `reviseActUnseen` (new), `ActState`, `makeAct`: none.
- `slice/sweeps` `acceptStanding`: none; no screen calls it yet. Whoever builds one says, where `act` is `null`, that the address is watched already.

They stand in `docs/engineering/slices/port/owed/sp-3.md`.

## Technical decisions (text for a harvest map §6 item)

**What a member is told of a watch judged against a document they may not see** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For the flaws `nhwrm78za` and `nbpxgks5x`. (1) They are told that the address is watched, with no id, and neither against what nor by whom. A refusal would deny what was done. *Tradeoff:* every user must handle an id that is `null`. (2) The write to a watch the caller may not see is a function of its own, `reviseActUnseen`, so that `reviseAct` keeps its promise. *Tradeoff:* one more item in that contract. (3) The history names the member who asked; only those who see the watch read it. (4) A stop the caller may not see isn't told, and the watch stands again for the document they named. *Tradeoff:* a member who can't know of the stop undoes it by having the investigation watched, as `watchDocument` already let them; whoever stopped it can stop it again. (5) `proposedWatches` counts such a watch for everybody, since the source is watched. *Tradeoff:* that the source isn't proposed tells as much as asking for the watch would.

## Left open

`q82mhe2b5` (on `8gg67j`), raised earlier, is near to this: whether a member may tell, from a watch that goes on, that something withheld is still named there. It is built as decided there (option 1). If Bob chooses otherwise, decision (5) is looked at again too. No new question is raised for him.

## Notices

Closed by this pull request:
- `nhwrm78za` (`slice/operations`), `nbpxgks5x` (`slice/sweeps`), `nexvbzeb9` (`slice/following`): mended.
- `nmdg8vjsh` (`slice/standing-acts`, on `72kdx3`): asks nothing of this code; the change is about a page's history.

Open, and not touched by this branch:
- `slice/standing-acts` `n6pep3v4n`, `nc1veya21`; `slice/following` `n728sn36y`: listing a less final document (item 715), which changes what a look brings in, not what is told of a watch.
- `slice/following` `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `n4xy4nd6h`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`: they need its contract changed, which wave 8 does; here only a position and two tests change.
- `ui/document` `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe`: settling contradictions, another part of that screen.
- Of packages that the two screens only use, none of whose code this changes: `intake/file-safety` `n3dq9nmbv`; `intake/gathering` `nrwahawp8`; `intake/interpretation` `n16etbncm`; `intake/acquisition` `n49q578sx`; `substrate/entities` `nwky52gwc`; `substrate/ties` `nf6my22qp`, `nnq934nwd`; `substrate/money` `n30564cdd`; `substrate/people` `n05pwe6th`; `slice/inquiry` `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`; `slice/contradiction` `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/case-facts` `nk9v8h8fs`, `ns23mdbj0`.

## Known faults

None is known in what this changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
