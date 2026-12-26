# The discussion session: handoff

As of 26 December 2026, 19:00 UTC, `main` with every pull request up to 921 but 913 and 919, which are open. Written by Arch #15 (`session_018BhcecBZ1pkGVq7eACfatw`) and brought up to date by **Arch #16**, on the same account. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md). **How the port stands, its branches, its order and what lands after what stand in [`HANDOFF.md`](HANDOFF.md),** and aren't repeated here.

## The sessions

- **Port #23** (`session_018BhceezHvZxr4SZu7TpQ5m`) has the main chain of landings, by [`HANDOFF.md`](HANDOFF.md). *Beside it:*
  - unit A on `slice/case-checks` (`claude/sm-23-a`), before `slice/case-signing`: the seven faults of its two late commits, `n6ks9bw8x`, names in small letters (item [890](rulings/890.md), "Since"), and who must act on `caseStates` (`nkt1v63kk`);
  - unit B, the finding against an office (`nnp66pceb`), **may begin**: Bob has answered (item [904](rulings/904.md)), and [its page](../engineering/slices/port/owed/904-against-an-office.md) is written. It lands after A;
  - **the order for signing:** `claude/sm-23-a`; then `claude/sm-23-e` (not pushed yet), which keeps the text of a standard that is sold out of a case where a leg cites its document and no leg names it (the second report of `nnp66pceb`); then `slice/case-signing`;
  - `nkx9tt3h6` (`substrate/obligations`), with `claude/sm-22-l` or M, and `nskt0cra0` (`app/plane`), in M;
  - what 904 (federal requests) asks of `slice/action`, `action-keeping`, `action-dates` and `plan-replies`: `port/owed/flb2-foia.md`, "Must act". `slice/action-dates` lands after `nxbavn8mg`, since it shows those dates; what pull request 914 asks of it is in `port/owed/flb2-d.md`, "Must act";
  - unit M, with J, L and Port B's X in it. Unit L (`claude/sm-22-l`) lets a duty go with the copy of its law, against item [892](rulings/892.md): **M undoes that first,** and has a duty adopted from a contract's clause stay too (item [902](rulings/902.md));
  - `slice/filings`: **it must be changed for items [899](rulings/899.md) and [905](rulings/905.md) before it lands,** contract and code, by `scratch/p22/runs/say-six-filings-join2.txt` on `claude/p22-scratch`. A letter already sent loses the passage too, in the team's own copy, with a note, the day and the original's fingerprint.
- **Port #22** (`session_018Bhceer4LJ92To82zpmQx6`) has stopped; all it had is merged or with Port #23.
- **Port B #1** (`session_018BhcegKj1EgVTmKtMV5wac`) has stopped. It landed pull requests 888 (item [906](rulings/906.md)) and 915, unit V (item [914](rulings/914.md)).
- **Port B #2** (`session_018BhcedE2NdB7SmU4kW4U9S`) took over from it. *Its list:*
  - `nep78n9wa` is done, by pull request 904 (item [907](rulings/907.md)), and 911 has every word for a telephone count (item [909](rulings/909.md)); `nf5xgbknc`, how the days of such a request are counted, is done, by pull request 914 (item [913](rulings/913.md)); `nxbavn8mg`, the closed days that a receipt waits on, is still to be mended in `found/jurisdictions`;
  - `nrsw9aafg` is done, by pull request 907 (item [901](rulings/901.md));
  - `nn1h913mj`, what a member is told has moved under a determination: `substrate/time` is done, by pull request 908 (item [903](rulings/903.md)); then the rest, which may begin now that `slice/success-records` is on `main`. Its design B, approved by Arch #15, is `scratch/port-b2/runs/HANDOVER-design-nn1h913mj.md` on `claude/port-b2-scratch`, **with the mark of item [891](rulings/891.md) added** (`fgqh1e`), whose reading (3) has changed;
  - item [882](rulings/882.md), a correction told from a later edition, by [its page](../engineering/slices/port/owed/882-correction-or-edition.md): pull request 913, open;
  - unit X (`nmsnp2n9k` alone; `n6zrg9fhd` went with pull request 915), on `claude/sm-b2-x`, for unit M;
  - `ntcysax42` (`intake/text` `keptFrom`: a second copy of a kept standard, once the first is expunged), being built, with what it can't catch said in the contract; `nn54fvwh1` (`slice/determinations`), now;
  - `nea9st6mn` (`substrate/time`, work that doubled with each limit) is done, by pull request 921 (item [915](rulings/915.md));
  - now that V is in, the last kept texts given to the assistant: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`, `nec5t75vb`, in one unit, by V's one rule and against a full list of readers;
  - the build cache is done: 877, 882, 894 and 917 are in, and Bob's question, which he asked twice, has its answer. In the five code runs that held 917 and had finished by 26 December, none gave the cache up, and every earlier pass found was used again; before it, 9 of 17 did (item [912](rulings/912.md)). Five runs is a small sample.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch alone watches the port and Port B, and the two don't write to each other.** It assigns Port B's repairs: notices on nobody's list go there where they touch no package that Port #23 has open. Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 18:43:50 UTC on 26 December are recorded, and folded where the canon had to change. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qxpa8yp9k` (436, 491, 874, 875, 911) are only not marked applied; for the last three nothing had to be folded. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 916.** You give the numbers out. Every pull request merged up to 921 is numbered, or holds no decision of its own: 917 (with 918), 914, 915 and 921 are items [912](rulings/912.md) to [915](rulings/915.md). Next are pull requests 913 and 919, each once it has merged, with its decisions in its description. Item and pull request numbers run close together: say which you mean.
4. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` after 912. **Wave 13 is complete.**

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 13 | all | |
| 14 | `determinations`, `success-records` | `action-keeping`, `action`, `litigation-holds`, `action-dates` |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant` |

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Waiting for their code:** `te0cnm` (items [892](rulings/892.md) and [902](rulings/902.md)), with unit M; `0c0fxw`, `xr88q9` and `ej45e4` (items [899](rulings/899.md) and [905](rulings/905.md)), with `slice/filings`; `ghfdbc`, `nh6ewp` and `xmn9ry` (item [904](rulings/904.md)), with unit B. **Two are retired when code lands:** `8tgk19` with `slice/litigation-holds`, `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**Notices owed,** beside those that `HANDOFF.md` gives a unit:

- `nxh1d8dm8` (`substrate/norms`, `normsChangedAfter`): what goes from a norm when its document is deleted is told to nobody, so a judgment may stand on it unflagged. 906 landed past it; it goes with the second unit of `nn1h913mj`.

**To settle:** nothing. What stood here is settled by items [905](rulings/905.md) and [909](rulings/909.md).

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**No question is open in the viewer,** as of 26 December, 18:50 UTC. The last he answered is `qxpa8yp9k` (item [911](rulings/911.md)), "As recommended."

- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
