# The discussion session: handoff

As of 26 December 2026, 18:12 UTC, `main` with every pull request up to 908 but 888 and 904, which are open, by **Arch #15** (`session_018BhcecBZ1pkGVq7eACfatw`). One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md). **How the port stands, its branches, its order and what lands after what stand in [`HANDOFF.md`](HANDOFF.md),** and aren't repeated here.

## The sessions

- **Port #23** (`session_018BhceezHvZxr4SZu7TpQ5m`) has the main chain of landings, by [`HANDOFF.md`](HANDOFF.md). *Beside it:*
  - unit A on `slice/case-checks` (`claude/sm-23-a`), before `slice/case-signing`: the seven faults of its two late commits, `n6ks9bw8x`, names in small letters (item [890](rulings/890.md), "Since"), and who must act on `caseStates` (`nkt1v63kk`);
  - unit B, the finding against an office (`nnp66pceb`), after A **and after Bob's answer to `q0zry0zrk`**;
  - unit M, with J, L and Port B's X in it. Unit L (`claude/sm-22-l`) lets a duty go with the copy of its law, against item [892](rulings/892.md): **M undoes that first,** and has a duty adopted from a contract's clause stay too (item [902](rulings/902.md));
  - `slice/filings`: **it must be changed for item [899](rulings/899.md) before it lands,** contract and code, by `scratch/p22/runs/say-six-filings-join2.txt` on `claude/p22-scratch`. That text has letters already sent emptied too, which isn't settled ("To settle", below).
- **Port #22** (`session_018Bhceer4LJ92To82zpmQx6`) finishes `slice/success-records`, then stops. Unit K is on `main` (item [900](rulings/900.md)).
- **Port B #1** (`session_018BhcegKj1EgVTmKtMV5wac`) finishes 888 and unit V, then stops.
- **Port B #2** (`session_018BhcedE2NdB7SmU4kW4U9S`) took over from it. *Its list:*
  - `nep78n9wa` (which laws a request for records goes by), pull request 904, open; `slice/action-dates` waits for it;
  - `nrsw9aafg` is done, by pull request 907 (item [901](rulings/901.md));
  - `nn1h913mj`, what a member is told has moved under a determination: `substrate/time` is done, by pull request 908 (item [903](rulings/903.md)); then the rest, after `slice/success-records`. Its design B, approved by Arch #15, is `scratch/port-b2/runs/HANDOVER-design-nn1h913mj.md` on `claude/port-b2-scratch`, **with the mark of item [891](rulings/891.md) added** (`fgqh1e`), whose reading (3) has changed;
  - item [882](rulings/882.md), a correction told from a later edition, by [its page](../engineering/slices/port/owed/882-correction-or-edition.md): after 888, since both change `substrate/norms`;
  - unit X (`nmsnp2n9k`, `n6zrg9fhd`), on `claude/sm-b2-x`, for unit M;
  - after V, the last kept texts given to the assistant: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch #15 alone watches the port and Port B, and the two don't write to each other.** Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 18:09:10 UTC on 26 December are recorded, and folded where the canon had to change. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qa6bjj7rd` (436, 491, 874, 875, 881) are only not marked applied; for the last three nothing was folded. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 904.** You give the numbers out. Every pull request merged up to 908 is numbered, or holds no decision of its own (883, 898, 899, 900, 902 and 903 are items [893](rulings/893.md) to [898](rulings/898.md)). 906 to 908 are items [900](rulings/900.md), [901](rulings/901.md) and [903](rulings/903.md). Next are 888, 904 and 909, each once it has merged, with its item's text in its description.
4. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` after 903; 906 to 908 change none of it. **Wave 13 is complete.**

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 13 | all | |
| 14 | `determinations` | `success-records`, `action-keeping`, `action`, `litigation-holds`, `action-dates` |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant` |

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Waiting for their code:** `te0cnm` (items [892](rulings/892.md) and [902](rulings/902.md)), with unit M; `0c0fxw` and `xr88q9` (item [899](rulings/899.md)), with `slice/filings`. **Two are retired when code lands:** `8tgk19` with `slice/litigation-holds`, `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**Notices owed,** beside those that `HANDOFF.md` gives a unit:

- `n41ymbjzx` (`slice/content`, `readContent`): the assistant is given the words of a standard whose text is kept inside the team (`5cajqx`). It exposes something. 888 closes it, and names the notices on other packages with the same flaw.
- `nxh1d8dm8` (`substrate/norms`, `normsChangedAfter`): what goes from a norm when its document is deleted is told to nobody, so a judgment may stand on it unflagged. 906 landed past it; it goes with the second unit of `nn1h913mj`.

**To settle:** *(1)* what becomes of a letter already sent when a document it quotes is expunged: emptied like any other, the copy kept of what was sent included, or left as it was sent, as a published edition is (item [899](rulings/899.md); `xr88q9` says that it is open). Settle it before `slice/filings` lands. *(2)* Item [896](rulings/896.md) leaves "Tele. 5512000" readable until a member covers it. Whether the word "Tele." says what the number is, by which `vkn739` would have it found, is Arch's to look at.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**One question is open in the viewer,** as of 26 December, 18:12 UTC: `q0zry0zrk`, on `nh6ewp`, whether members are asked, as they conclude a finding, if it says that an office broke a duty. Unit B of Port #23 waits for it. The last he answered are `qnje2dew5`, "option 2" (item [899](rulings/899.md)), and `qf6yh0hh1`, "As recommended." (item [902](rulings/902.md)).

- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
