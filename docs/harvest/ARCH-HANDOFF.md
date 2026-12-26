# The discussion session: handoff

As of 26 December 2026, 19:30 UTC, `main` with every pull request up to 926; 927 is open. Written by **Arch #16** (`session_018BhceetqmC1yjDNhG3iEyb`). One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md). **How the port stands, its branches, its order and what lands after what stand in [`HANDOFF.md`](HANDOFF.md),** and aren't repeated here.

## The sessions

- **Port #23** (`session_018BhceezHvZxr4SZu7TpQ5m`) has the main chain of landings, by [`HANDOFF.md`](HANDOFF.md). `slice/action-keeping` is in, by pull request 923 (item [918](rulings/918.md)), and unit A, by 919 (item [917](rulings/917.md)). *Beside the chain:*
  - unit B, the finding against an office (the first part of `nnp66pceb`), by [its page](../engineering/slices/port/owed/904-against-an-office.md) and item [904](rulings/904.md);
  - `claude/sm-23-e`: the text of a standard that is sold stays out of a case where a leg cites its document and no leg names it (the second part of `nnp66pceb`), with `n43xr942b` (`slice/case-judging`, `checkCaseDocument`);
  - **B and `claude/sm-23-e` both land before `slice/case-signing`:** the second would otherwise publish what can't be taken back;
  - `nesz30c95` (`intake/withholding`, the copy of a letter that was sent), on `claude/sm-23-g` (not pushed yet), before `slice/filings`; and `n4fh9ga3g` (`slice/action-keeping`, the entry of a sending names that copy), with `slice/action`;
  - `nkx9tt3h6` (`substrate/obligations`), with `claude/sm-22-l` or M, and `nskt0cra0` (`app/plane`), in M;
  - what each piece of the chain must do for what has landed since: `slice/action`, `action-dates` and `plan-replies`, in `port/owed/flb2-foia.md`; `action-dates`, in `flb2-d.md` and `flb2-r5.md` too; `slice/filings`, in `w14-action-keeping.md`; `slice/escalation`, in `flb2-h5.md` (each under "Must act");
  - unit M, with J, L and unit X in it. X (`nmsnp2n9k`) is done, on `claude/sm-b2-x` at ca9b404f6, and may go in. Unit L (`claude/sm-22-l`) lets a duty go with the copy of its law, against item [892](rulings/892.md): **M undoes that first,** and has a duty adopted from a contract's clause stay too (item [902](rulings/902.md));
  - `slice/filings` lands only with items [899](rulings/899.md) and [905](rulings/905.md) in it, contract and code. A letter already sent loses the passage too, in the team's own copy, with a note, the day and the original's fingerprint.
- **Port #22 and Port B #1 have stopped;** all they had is merged or handed over.
- **Port B #2** (`session_018BhcedE2NdB7SmU4kW4U9S`) has only the last kept texts left, on `claude/sm-b2-kept`: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`, `nec5t75vb`. It takes nothing new.
- **Port B #3** (`session_018BhcecCfEwXP3qA4Usms1a`) has, in this order:
  1. `ntx0e1d8n` (`substrate/calendar`: an office taken for the City's by its title) with `n7sxsedpa` (`slice/action-keeping`: an office corrected to another), pull request 927, before `slice/action-dates`. Until it lands, it alone changes `src/for-office.ts` of `slice/action-keeping`;
  2. the second unit of `nn1h913mj`, what a member is told has moved under a determination, with `nxh1d8dm8` and the mark of item [891](rulings/891.md) (`fgqh1e`, `njyba7fef`), whose reading (3) has changed. The design: [`flb2-y-what-moved.md`](../engineering/slices/port/owed/flb2-y-what-moved.md);
  3. points 2 to 4 of `n81025sf8` (`found/jurisdictions`: facts of a profile that don't say whose they are); point 1 is met (item [920](rulings/920.md));
  4. `slice/find`, `slice/contradiction` and `slice/contradiction-acts`, which tell the assistant whether a document names an entity without asking `keptFrom`: by the one rule of pull request 915 (item [914](rulings/914.md)), after the last kept texts. The first two have almost no room in their contracts.
- **The build cache:** in the five code runs that held pull request 917 and had finished when it was looked at on 26 December, none gave the cache up (item [912](rulings/912.md)). Five runs is a small sample.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch alone watches the port and Port B, and the two don't write to each other.** It assigns Port B's repairs: notices on nobody's list go there where they touch no package that Port #23 has open. Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 19:19:12 UTC on 26 December are recorded, and folded where the canon had to change. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qxpa8yp9k` (436, 491, 874, 875, 911) are only not marked applied; `qp61ywgwg` (920) is folded as `9nx9n3`; for 874, 875 and 911 nothing had to be folded, and for 920 nothing has been. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 922.** You give the numbers out. Every pull request merged up to 926 is numbered, or holds no decision of its own; 913, 919 and 923 to 926 are items [916](rulings/916.md) to [921](rulings/921.md). Next is pull request 927, once it has merged, with its decision in its description. Item and pull request numbers run close together, and some are equal: say which you mean.
4. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` after pull request 926. **Wave 13 is complete.**

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 13 | all | |
| 14 | `determinations`, `success-records`, `action-keeping` | `action`, `litigation-holds`, `action-dates` |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant` |

Ten packages of `slice/` are left without code: the three of wave 14 and the seven beside them.

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Waiting for their code:** `te0cnm` (items [892](rulings/892.md) and [902](rulings/902.md)), with unit M; `0c0fxw`, `xr88q9` and `ej45e4` (items [899](rulings/899.md) and [905](rulings/905.md)), with `slice/filings`; `ghfdbc`, `nh6ewp` and `xmn9ry` (item [904](rulings/904.md)), with unit B. **Two are retired when code lands:** `8tgk19` with `slice/litigation-holds`, `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**To settle:** nothing. What stood here is settled by items [905](rulings/905.md) and [909](rulings/909.md).

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**No question is open in the viewer,** as of 26 December, 19:25 UTC. The last he answered is `qp61ywgwg` (item [920](rulings/920.md)), "As recommended."

- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **Proposed to him, not answered:** judging one case once makes about 7,900 database statements, some 97% of them repeats, and takes 0.35 to 0.5 s (Port B #2's counts). Arch proposed on 26 December that a short design comes to him once `slice/case-signing` and `slice/escalation` are on `main`.
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
