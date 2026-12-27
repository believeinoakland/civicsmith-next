# The discussion session: handoff

As of 27 December 2026, 07:22 UTC, by **Arch #18**. `main` holds every pull request up to 1027, by GitHub, but 1014, and 1033 and 1034, documents both. Open too, all with code: 1028 (`found/rule-questions`), 1029, 1030 (the cut of `slice/case-checks`), 1031 (`nkt2rzrjt`) and 1032 (the cut of `slice/determinations`). **Pull request 1014 waits for Bob's word** (item [1014](rulings/1014.md) is another matter): the permission check refused its merge. Its last commit was read without fault; by GitHub it now conflicts with `main`. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); how the port builds and lands, in [`HANDOFF.md`](HANDOFF.md), whose chain is in the same order.

## The sessions

Arch alone watches them, and the two ports don't write to each other (Bob: "Arch will be the sole session watching both").

Bob, 27 December, away: "Tell all development sessions to continue development. But its essential that the watch when their context gets to 50% or above. When it does they can refresh themselves and cleanly close out the work their doing so that the refreshed session can continue."

- **Port #26** (`session_018BhcegpRA9n3KSAxbGLuaL`), the main chain, at half its context by its handoff (1034): Port #27 takes over, and #26 finishes the branches that [`HANDOFF.md`](HANDOFF.md) names:
  1. `slice/case-signing` has landed (991, item [980](rulings/980.md)).
  2. `slice/filings` has landed (998, item [1003](rulings/1003.md)). `ntxpxn199` has to be settled before `app/plane` calls `registerSentLetters`.
  3. **Then the evidence decides** ([`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md), item [995](rulings/995.md)): nine of its eleven jobs, with jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md) in them. Unit 3a has landed (1026, item [1013](rulings/1013.md)); 1a is 1028. `slice/norm-answers` is a package more, `twrmqr`. **Tell its builders** what item [1010](rulings/1010.md) asks: harm can still be said to measure zero once a rule reads as never broken (3b-4), and "no breach" isn't open on an undetermined outcome (job 8). **And what item [1014](rulings/1014.md) asks,** which `HANDOFF.md` doesn't have yet: a cure is a later act that followed the rule, or the act undone by the office, by its own document, told as "undone" (3b-4 and job 8, whose contracts are being written, and wherever a case tells a cure).
  4. Then `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, the assistant (`claude/six-assistant`); last the installer, not begun.
  5. Also its: six packages of pages that hand on the note that something went.
  6. The flaws `nwf3867d3` (`slice/run-kinds`), `ne4qycd8t` (`slice/web-search`) and `n58czv8kk` (`substrate/analysis`).
- **Port B #6** (`session_018BhcedioVDbsu6ue5ZyAux`), the repairs:
  1. **935 has landed** (item [981](rulings/981.md), with [930](rulings/930.md) and [931](rulings/931.md)). No `files: false` may stand in a package that reads from documents (item [525](rulings/525.md)).
  2. The slices that hand the note on have landed (1013, item [1007](rulings/1007.md)), with `n8rz1eg7e` and `nghpmpx7h`; so have the screens (1019, item [1006](rulings/1006.md)). `app/plane` calls `registerSentLetters` last of all, in a pull request of its own; it waits also for `ncxgxxaj9` and `neg6msza3`, both in 1029, open.
     **Now the two cuts** of `civicsmith-states-breach.md`, jobs 2 and 5: `slice/determinations` into `slice/breach-effects` (1032, open), and `slice/case-checks` (1030, open), whose new package `slice/case-check-forms` has its entry, `k4c3mz` (`c22md84g2`), as `slice/breach-effects` has, `f2sm77` (`cxrh3a01t`, looked over and right); and jobs 1 and 2 of `repeated-reads.md`, as before.
  3. The PDFs that keep the reader at work have landed (1002, item [1009](rulings/1009.md)); `nkt2rzrjt` (`found/redaction`) is in 1031, open.
  4. The telephone rule for a kept row has landed (992, item [983](rulings/983.md)), and so have the receipts' digests (1000, item [988](rulings/988.md)). What was read from expunged documents (`nedtcxjvg`); last `nnnrew9xp`, closed days.
  5. The flaws `nb711pwe9` and `n30sb1md6` (`slice/action-keeping`) are met by 1025 (item [1011](rulings/1011.md)), `nk605np49` (`slice/import`) by 1021 (item [1012](rulings/1012.md)); both mended the type check of `slice/filings` on `main`. `njmnczmqp` is met by 999, `ncaq60bhb` by 994, and `n5d9tr7mw` and `n0tw934wq` by 1015 (item [1002](rulings/1002.md)).
  6. The votes have landed (1016, item [1008](rulings/1008.md)), with `ng18f7qjq`, `nec51mt2e` and `ngfq61qks`.
- **Port B #4** (`session_018BhcedpBCJyzLgpHHJ36Bo`) has stopped. 988, its last, is merged, and `nnp66pceb` is closed.

**After the main chain, before the trial installation** (Bob, item [954](rulings/954.md)): [the comparison of like cases](../engineering/slices/port/owed/like-cases.md), six units, and [what a government is held to](../engineering/slices/port/owed/held-to.md), six more.

**New, and Arch assigns:** `nv1kw2js3` (`slice/case-facts` and eight more, with `ui/case`): a published list of private persons by race covers who they are (item [984](rulings/984.md)); with unit 6 of like cases. A flaw notice stands on its first package alone: tell the others.

**Key lists:** the folds of item 995 put the lists of `slice/determinations` and `slice/success-records` out of date; 998 has brought the other four into step. Whoever changes either package runs `canon package-keys` on it before the merge, or `ci` refuses.

**The order of merges is Arch's** (Bob: "You make the decisions about what to merge first"). What is ready goes; the main chain before a repair; of two changes to one package, the second takes `main` in first. **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and it merges then (item [1005](rulings/1005.md)). The look comes before auto-merge is turned on, since auto-merge doesn't look.

**On nobody's list:** many notices on the changed words of `5871np` and `vkn739`, a few on `t0cxsk`, and those of the folds of items 984 to 986; changed rules, none a flaw.

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions, never committed. If your context has none, read all of this repository's memories, and ask him.
- **The environment's settings,** which Bob makes; ask for no value in chat: [`setup/README.md`](setup/README.md).
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers.
2. One short message to the porting session (#26, or #27 once it runs) and to Port B #6: you have taken over, and the next free item.
3. Number what has merged since 1026, at 06:54 UTC; by 07:19 UTC no code had. **Next free item: 1015.** Items [1011](rulings/1011.md) to [1013](rulings/1013.md) are pull requests 1025, 1021 and 1026, [1006](rulings/1006.md) to [1009](rulings/1009.md) are pull requests 1019, 1013, 1016 and 1002, [1002](rulings/1002.md) and [1003](rulings/1003.md) are pull requests 1015 and 998, and items [997](rulings/997.md) to [1000](rulings/1000.md) are pull requests 1001, 1006, 997 and 1012, [987](rulings/987.md) to [989](rulings/989.md) are pull requests 995, 1000 and 999, [980](rulings/980.md) to [983](rulings/983.md) are pull requests 991, 935, 994 and 992, [977](rulings/977.md) to [979](rulings/979.md) are 982, 987 and 988, [968](rulings/968.md) to [972](rulings/972.md) are 984, 985, 971, 965 and 986, and [962](rulings/962.md) to [966](rulings/966.md) are 977, 967, 981, 980 and 951: say which number you mean.
4. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to 05:10:51 UTC on 27 December. `qjkha8p9e` is item [996](rulings/996.md). `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qxpa8yp9k` are only not marked applied.

A fresh worker makes each recording. Its pull request subscribes this session: end that at once with `unsubscribe_pr_activity`.

## Folds

Every contract is folded; waves 1 to 14 are complete. Without code on `main`: `counsel-packets`, `plans`, `plan-replies`, `assistant` and the installer. **Waiting for their code:** the folds of items 995, 1004, 1010 and 1014; `xr88q9` and `ej45e4`, built in filings, until `app/plane` calls `registerSentLetters`; `thntxt`, with the assistant; item 973's and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`. **To fold:** `1zf3sf`'s acts, with `ui/wizards` (item [972](rulings/972.md)).

**To make one:** a worker makes it from the family's page under `port/owed/`. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` where a list is out of date; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)). Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**The evidence decides whether a rule was broken** (his words, item [995](rulings/995.md)), and Civicsmith states what it shows. Decided and folded; it is built next, now that filings has landed. Never write "Civicsmith decides", nor that a member does. The hold on whatever lets a member pick an outcome or word a breach ends only with those jobs: `ui/matter`'s act of judging (`claude/ui-matter`, `src/making*.ts`) is made in job 10, not before.

**Seven questions are open in the viewer,** each decided meanwhile as its text says. `q3gmgt43r`, on `yf9zdg`: whether somebody whose removal is being voted on may remove the reasons given against them. `qkm4h3vs8`, on `m8t6ry`: whether one project is told that a hidden document of the same team shows otherwise. `qfyvrj1mv`, on `m8t6ry` (in place of `qaertdbvf`): whether a published case says why it states no outcome. `qggegaq87`, on `x2qz0s`: whether an administrator may make a password reset link for another. `q37s8m4vz`, on `dd0nv6`: whether Civicsmith states in public that a rule was broken where the only proof is a document from an unnamed source that nothing shows to be genuine. `qxq2d4wdk`, on `vs0tsj`: whether an office that undoes what it did has put the breach right. It was decided so, and is folded (item [1014](rulings/1014.md)); if he agrees, mark it applied by `csy192gka`; if not, the second kind of cure comes out of six entries. And `qhkday6kv`, on `c6wr2r`, whether he agrees that the founder of a team can be voted out as an administrator like any other. It was decided so while he was away, and is folded (item [1001](rulings/1001.md)); if he agrees, mark it applied by `csxebj54w`; if not, the sentence goes back and the program needs one check. One change waits there for his approval: `cakxx5xdx`, on `70jx38` in the Foundation, which still says that a member makes every determination. He often answers in chat: then record it in his words with `canon answer ... --as architect`. Look in the viewer again before every reminder. His "As recommended." means the recommendation in the viewer's text.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), bare figures in a draft; [936](rulings/936.md), the keyed digest for every removed document with a copy still held, and that a member who brings a removed file in again may tell; [945](rulings/945.md) (3); [966](rulings/966.md) (7); [967](rulings/967.md). **Not told yet:** [995](rulings/995.md) (1) to (5); [984](rulings/984.md) (1), (3) and (4); [986](rulings/986.md), what is built more narrowly; [1003](rulings/1003.md) (8), what a member writes of an act goes with the passage it changes; [1005](rulings/1005.md), the merge queue can't be had, and what is done instead; [1010](rulings/1010.md) (1) to (4), an escalation ends as restored by a cure alone, which changes what he had agreed to in 598 (b) and 763 (c) and (d), with item 1014's second kind of cure.

- **"update port state"** comes often: a fresh worker each time, six to eight minutes. Last done 03:15 UTC on 27 December.
- **Each thing is worked out once** (item [993](rulings/993.md), [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md)): jobs 1 and 2 go to Port B #6 now; 3 to 6 go into the rebuild of item 995. Who keeps the lists that Civicsmith publishes isn't decided (item [994](rulings/994.md)).
- **First tries of a real AI** (item [952](rulings/952.md)): the harness is on `claude/ai-first-tests`, with Port #25. No real call before Bob says so. He is preparing an OpenAI key with a spending limit, and tells Port #25 when it is in Cloudflare's gateway.
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
