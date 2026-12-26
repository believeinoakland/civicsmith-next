# The discussion session: handoff

As of 26 December 2026, 20:25 UTC, `main` with pull requests 933, 934, 936, 937 and 938, and its `ci` passes. Written by **Arch #16** (`session_018BhceetqmC1yjDNhG3iEyb`). One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md). **How the port stands, its branches, its order and what lands after what stand in [`HANDOFF.md`](HANDOFF.md),** and aren't repeated here.

## The sessions

- **Port #23** (`session_018BhceezHvZxr4SZu7TpQ5m`) finishes three things and starts nothing new:
  - pull request 940 (`claude/sm-22-m`: unit M, with J, L and X in it), by item [925](rulings/925.md): the key of an expunged table gives way to a stand-in, the same in every package;
  - `claude/sm-23-e` (a sold standard's text stays out of a case; the second part of `nnp66pceb`, with `n43xr942b`), by item 925: the digests that `substrate/norms` keeps are keyed by a secret of the team's copy, and the item's three conditions hold;
  - the mends of `slice/plans` (`claude/six-plans`), which must ask `linksSeen` of `slice/watches` ([`flb2-links.md`](../engineering/slices/port/owed/flb2-links.md), item [928](rulings/928.md)).
- **Port #24 then takes over, started by Bob.** Its handoff is on `main` ([`HANDOFF.md`](HANDOFF.md), pull request 936). Newer than that page: pull request 935 and `claude/sm-23-g` are Port B #3's whole.
- **Before `slice/case-signing` lands,** since it publishes what can't be taken back: `claude/sm-23-e`; unit B, the finding against an office (the first part of `nnp66pceb`), by [its page](../engineering/slices/port/owed/904-against-an-office.md) and item [904](rulings/904.md); and `n45k6r0ge` (`slice/renditions`).
- **What each piece of the chain must do for what has landed since:** `slice/plan-replies`, in `port/owed/flb2-foia.md`; `slice/filings`, in `w14-action-keeping.md`; `slice/escalation`, in `flb2-h5.md` and `w14-action-dates.md` (each under "Must act"). `slice/filings` lands only with items [899](rulings/899.md) and [905](rulings/905.md) in it, contract and code, and with `n4fh9ga3g` (`slice/action`: the entry of a sending names the copy without the passage), which waits for 935.
- **Port B #2** (`session_018BhcedE2NdB7SmU4kW4U9S`) has only the last kept texts left, on `claude/sm-b2-kept`: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`, `nec5t75vb`. It takes nothing new.
- **Port B #3** (`session_018BhcecCfEwXP3qA4Usms1a`) has:
  1. 935 whole (`claude/sm-23-g`, with `nesz30c95`), with `nyvvgkc2t` (`kernel/passages`) and `nzqt6b68z` (`kernel/provenance`) as units K and P. The design is approved by Arch: `scratch/port-b3/units/design/kernel-gave-way.md` on `claude/port-b3-scratch`. They land as one, only after Bob has answered `qqwqxsgwr`, and `slice/filings` after them;
  2. pull request 941, the second unit of `nn1h913mj` (what a member is told has moved under a determination), being read blind once more;
  3. `n45k6r0ge`, on `claude/sm-b3-arch`;
  4. then `slice/find`, `slice/contradiction` and `slice/contradiction-acts`, which tell the assistant whether a document names an entity without asking `keptFrom`: by item [914](rulings/914.md). The first two have almost no room in their contracts;
  5. last `nnnrew9xp`: the closed days of the County, the state and the districts (item [927](rulings/927.md)).
- **The build cache:** in the five code runs that held pull request 917 and had finished when it was looked at on 26 December, none gave the cache up (item [912](rulings/912.md)). Five runs is a small sample.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch alone watches the port and Port B, and the two don't write to each other.** It assigns Port B's repairs: notices on nobody's list go there where they touch no package that Port #23 has open. Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 19:19:12 UTC on 26 December are recorded, and folded where the canon had to change. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qxpa8yp9k` (436, 491, 874, 875, 911) are only not marked applied; `qp61ywgwg` (920) is folded as `9nx9n3`; for 874, 875 and 911 nothing had to be folded. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 930.** You give the numbers out. Pull requests 933, 934, 937 and 938 are items [926](rulings/926.md) to [929](rulings/929.md). Item and pull request numbers run close together, and some are equal: say which you mean.
4. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` after pull request 938. **Waves 1 to 14 are complete.**

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 14 | all | |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant`, and the installer (`dist/installer`) |

Eight packages of the 183 are left without code: those seven of `slice/`, and the installer.

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Waiting for their code:** `qx9bnd` (item [925](rulings/925.md)), with 940 and `claude/sm-23-e`; `te0cnm` (items [892](rulings/892.md) and [902](rulings/902.md)), with 940; `0c0fxw`, `xr88q9` and `ej45e4` (items [899](rulings/899.md) and [905](rulings/905.md)), with `slice/filings`; `ghfdbc`, `nh6ewp` and `xmn9ry` (item [904](rulings/904.md)), with unit B. **One is retired when code lands:** `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**To settle:** (1) `nxxtarr6c` (`kernel/passages`), raised from `claude/sm-23-e`, asks that `OnceExpunged` allow a package to keep plain digests; by item [925](rulings/925.md) it is to allow keyed ones alone. (2) Whether the first condition of item 925, that no answer says whether a digest matches, leaves room for `xxcn1b`: a document deleted from a published case as unlawful to hold is refused when it is brought again, and `slice/public-docket` knows it by a plain digest.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**One question is open in the viewer,** as of 26 December, 20:25 UTC: `qqwqxsgwr`, on `xr88q9`, whether the team may keep a letter it sent that a member brings in again after a passage was removed from its own copy. The question recommends option 1 (not kept); Arch advised him option 2, kept as a new document after a warning. 935 waits for his answer. The last he answered is `qp61ywgwg` (item [920](rulings/920.md)), "As recommended."

- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **Proposed to him, not answered:** judging one case once makes about 7,900 database statements, some 97% of them repeats, and takes 0.35 to 0.5 s (Port B #2's counts). Arch proposed on 26 December that a short design comes to him once `slice/case-signing` and `slice/escalation` are on `main`.
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
