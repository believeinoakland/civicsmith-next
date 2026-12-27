# The discussion session: handoff

As of 27 December 2026, 03:11 UTC, for **Arch #18**, from **Arch #17** (`session_018BhcegGZWFg4AjDEzV1QfH`). `main` holds every pull request up to 987, by GitHub, but 935, a draft; 988 is open. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); how the port builds and lands, in [`HANDOFF.md`](HANDOFF.md), which is older than this page: for the order, this one holds.

## The sessions

Arch alone watches them, and the two ports don't write to each other (Bob: "Arch will be the sole session watching both").

- **Port #25** (`session_018BhceeJEABVR49faWuQ39m`), the main chain:
  1. `slice/case-signing`, which publishes what can't be taken back: joined with `main` (965 is on it) and in a fresh blind reading. It lands first.
  2. `slice/filings`: the second half is written, on `claude/six-filings`. It needs 935, and what 935 changes in `intake/withholding` (`forgetAsItCame`, `PassageGoing.words`, `asItCame.head`); with it `ncg7qyzzt`, `n4fh9ga3g`, and items [899](rulings/899.md) and [905](rulings/905.md).
  3. `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, the assistant (`claude/six-assistant`); last the installer, not begun.
  4. Also its: six packages of pages that hand on the note that something went (after 935); `nkw8ahdeq` (`slice/registers`) and `nb9gm35mw` (`intake/attestations`), on what stays of an expunged document's file; on `slice/citing`, `concludeQuestion` lets a rule that binds the office but didn't apply be named, against item [960](rulings/960.md), which waits for `qyfhfkyty`.

  What shares only lists with case-signing it may land without asking.
- **Port B #5** (`session_018BhcegAvAg2q1kWY5tmMPT`), the repairs:
  1. **935 whole** (items [930](rulings/930.md), [931](rulings/931.md)): `ci` was green at `60fc1ec10`; the faults of its reading are being mended, then one last short reading. It mends `n36ptdmte`. No `files: false` may stand in a package that reads from documents (item [525](rulings/525.md)).
  2. Then the slices that hand the note on; `slice/contradiction` (`claude/sm-b4-s2`, taken over from Port B #4); `n8rz1eg7e` (`slice/action-dates`); `nghpmpx7h` (`substrate/money`). `app/plane` calls `registerSentLetters` last of all, in a pull request of its own.
  3. 982 is merged; `nv0f7djw4`, a small PDF that keeps the reader at work, is left of it, and `ci` raised `n8rmq8axk`, since its page doesn't say who must act.
  4. The telephone rule for a kept row (`nv1vmzgtd`, and the second reports of `n45qf3qcc` and `nq7gh8sab`); `nzxggwxxq`; what was read from expunged documents (`nedtcxjvg`); last `nnnrew9xp`, closed days.
- **Port B #4** (`session_018BhcedpBCJyzLgpHHJ36Bo`) winds down, at Bob's word: give it nothing. 988 (`n58n2vqn6`, `slice/case-checks`), open, is its last. It still tells what is left of `nnp66pceb`.

**After the main chain, before the trial installation** (Bob, item [954](rulings/954.md)): [the comparison of like cases](../engineering/slices/port/owed/like-cases.md), six units, and [what a government is held to](../engineering/slices/port/owed/held-to.md), six more.

**The order of merges is Arch's** (Bob: "You make the decisions about what to merge first"). What is ready goes; the main chain before a repair; of two changes to one package, the second takes `main` in first. Now: case-signing, and 935. Twice on 26 December two pull requests passed alone and failed together on `main`. If it happens a third time, bring Bob the question of GitHub's merge queue, as he was told.

**On nobody's list:** many notices on the changed words of `5871np` and `vkn739`, a few on `t0cxsk`; changed rules, none a flaw.

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions, never committed. If your context has none, read all of this repository's memories, and ask him.
- **The environment's settings,** which Bob makes; ask for no value in chat: [`setup/README.md`](setup/README.md).
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers.
2. One short message to Port #25 and to Port B #5: you have taken over, and the next free item.
3. Number what has merged since. **Next free item: 974,** and 982 (merged 03:08 UTC) and 987 come first: each has its decisions in its description. Items [968](rulings/968.md) to [972](rulings/972.md) are pull requests 984, 985, 971, 965 and 986, and [962](rulings/962.md) to [966](rulings/966.md) are 977, 967, 981, 980 and 951: say which number you mean.
4. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to 03:06:45 UTC on 27 December. **Two after it aren't recorded or folded yet,** both "As recommended.", so option 1: `qrqbta6rm`, on `bwh1tx` (03:08:52), an owner facing removal votes like any other, and all owners see the same; `q7a6fn02k`, on `xr88q9` (03:09:28), a poor scan of a sent letter gives way to the letter's approved words without the removed lines, as is built with 935. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qxpa8yp9k` are only not marked applied.

A fresh worker makes each recording. Its pull request subscribes this session: end that at once with `unsubscribe_pr_activity`.

## Folds

Every contract is folded; waves 1 to 14 are complete. Without code on `main`: `case-signing`, `filings`, `counsel-packets`, `plans`, `plan-replies`, `assistant` and the installer. **Waiting for their code:** `0c0fxw`, `xr88q9` and `ej45e4`, with 935 and filings; `qx9bnd`, for `nxxtarr6c`; `thntxt`, with the assistant; item 973's, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`. **To fold:** `1zf3sf`'s acts, with `ui/wizards` (item [972](rulings/972.md)).

**To make one:** a worker makes it from the family's page under `port/owed/`. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` where a list is out of date; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)). Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**One question is open in the viewer:** `qyfhfkyty`, on `ghfdbc`, whether every finding against an office must name what it is measured against. Recommended: option 1, yes; then `none_cited` comes out in seven packages, with the flaw on `slice/citing`. He often answers in chat: then record it in his words with `canon answer ... --as architect`. Look in the viewer again before every reminder. His "As recommended." means the recommendation in the viewer's text.

**To put to him,** from item [973](rulings/973.md): whether a document that states a person's race or the like beside their name still travels whole with a case. His rulings behind `vdyj3p` and `rjqgja` say yes, and his answer to `q5aw0bnq8` no.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), bare figures in a draft; [936](rulings/936.md), the keyed digest for every removed document with a copy still held, and that a member who brings a removed file in again may tell; [945](rulings/945.md) (3); [966](rulings/966.md) (7); [967](rulings/967.md).

- **"update port state"** comes often: a fresh worker each time, six to eight minutes.
- **Promised to him:** a short design on the repeated reads when a case is judged (some 7,900 database statements, 97% of them repeats), once `slice/case-signing` is on `main`. To go in it: reading one escalation takes some 16,000 statements (0.3 s) and ending one 59,000 (1.2 s), nearly all from reading the same determinations again through `slice/action-keeping` and `slice/determinations`. And every cut of a package first (528): `substrate/norms`, `substrate/analysis` and `intake/interpretation` have next to no room.
- **First tries of a real AI** (item [952](rulings/952.md)): the harness is on `claude/ai-first-tests`, with Port #25. No real call before Bob says so; he hasn't chosen between a key and a plan.
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
