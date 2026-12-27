# The discussion session: handoff

As of 27 December 2026, 14:03 UTC, for **Arch #20**, from **Arch #19** (`session_018BhceeGP2Sd29aP4oaY5Tx`). **Bob is away** since 05:19 UTC. `main` holds every pull request up to 1100 but 1014 and 1097, which are open. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); how the port builds and lands, in [`HANDOFF.md`](HANDOFF.md) and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md).

## The sessions

Arch alone watches them. Bob, 27 December, going away: "Tell all development sessions to continue development. But its essential that the watch when their context gets to 50% or above. When it does they can refresh themselves and cleanly close out the work their doing so that the refreshed session can continue." So `get_session` on each about once an hour (`send_later`): one Port and one Port B at work, none past 50% without closing, none idle.

- **Port #29** (`session_018BhcedKXm9omxjhxY9Nthj`), the main chain, in Bob's order. **Port #28** (`session_018BhcefVcYFUjQ9xvsXBX7A`) finishes 3b-3 and 8a beside it, and stops.
  1. **The evidence decides** ([`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md), items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)); its units, and what is on `main`, stand in [`HANDOFF.md`](HANDOFF.md). 7a-2 and 7b are in since. **3b-3 comes first,** with `expungeFromDeterminations` held against `qx9bnd`, then 8a. Open: 3b-4 (`claude/br-3b4`), 10a (`claude/br-10a`, the package `ui/matter`, `pp80yv`, item [1069](rulings/1069.md)), 8c (`claude/br-8c`). Then 8b, 9b, 6b-2 and the rest of that page.
  2. Then `ui/action`, the rest of `ui/matter`, `ui/wizards`, last the installer.
  3. Asked of it, and standing: `ny2tzx20h` (settled: a case never states what no held paper shows any more) and `np3zwz5dp`, with 6b-2; `pursues` on `EscalationListed`, in 8b; two functions of `slice/filings` for `slice/counsel-packets`, and `nf5h9r8w4`, in 9b; "removed" in `slice/action-dates`, with 8c; `njh17h8dw` (a case that opens a project's thinking is refused over an old reason). Whoever opens `slice/docket` shortens its comments first.
  4. It tells Arch before 3b-3 lands, and as each of 3b-3, 3b-4, 8a, 8b and 9b has landed: pass that on to Port B.
- **Port B #9** (`session_018BhcefDbNabu8zzAyrveSu`), the repairs and more. `ui/ai` (`claude/sm-b9-panel`) and the assistant without the tools for plans (`claude/sm-b8-aide`, continued on `claude/sm-b9-aide`), behind what the main chain has ready. When the assistant's pull request opens, it writes for the fold of `thntxt`. Then `slice/plans` and `slice/plan-replies` with those tools, after 3b-3, 3b-4, 8a and 8b; `nzeddt6dh` after 3b-3 and 8a, and `n78cx7s93` after 9b, in `slice/counsel-packets`; `registerSentLetters` in `app/plane` (`n3127b7gv`), after 8a. `nnnrew9xp` waits for Bob (`qanphsb1e`). **Port B #8** (`session_018Bhcego1q1uiXXCt618C4k`) lands 1097 (`substrate/analysis-proposals`: `n58czv8kk`, `nwd92j0qk`) and stops.
- **Nobody's yet:** `n7jbxzpjs` (with 1014, after unit 6), `nw7g5vgd9` (after the assistant).

**After the main chain, before the trial installation** (Bob, item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), contracts written, read and folded (items [1057](rulings/1057.md), [1058](rulings/1058.md); `claude/sm-b8-like`), six units, with `nv1kw2js3` in unit 6 (a published list of private persons by race covers who they are, item [984](rulings/984.md)), and [what a government is held to](../engineering/slices/port/owed/held-to.md). B9 goes with unit 13. Pull request 1089 changes units 2 and 3: `claude/sm-b9-like` has the words.

**The order of merges is Arch's.** What is ready goes; the main chain before a repair. **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and only then is auto-merge turned on (item [1005](rulings/1005.md)).

**1014 waits for Bob's own word:** the permission check refused its merge. Its last commit is read without fault, but it conflicts with `main` in the contract of `slice/case-checks` since 1030: that is mended once he has spoken. Nobody merges it for him, and nothing waits for it.

**Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. After a fold that retitles, whoever changes a package runs `canon package-keys` on it (`slice/determinations`, `slice/success-records` and `ui/ai` are out of date). A flaw notice stands on its first package alone: tell the others.

**On nobody's list:** many notices on changed rules (`5871np`, `vkn739`, `t0cxsk`, items 984 to 986); none a flaw.

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions, never committed. If your context has none, read all of this repository's memories, and ask him.
- **The environment's settings,** which Bob makes; ask for no value in chat: [`setup/README.md`](setup/README.md).
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers.
2. One short message to Port #29 and to Port B #9 (or their successors): you have taken over, and the next free item. Then the hourly look (above).
3. Number what the ports have merged since, beginning with 1097. Everything up to 1100 is numbered but the open ones (1014, 1097) and the handoffs. **Next free item: 1070.** The index of §6 says which item is which pull request; say which number you mean.
4. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to 05:10:51 UTC on 27 December; none since, at 14:03.

A fresh worker makes each recording. Its pull request subscribes this session: end that at once with `unsubscribe_pr_activity`. A worker's worktree under `.claude/worktrees` is taken away once its branch is on `main`. The old repository is cloned at `/home/user/neobobkrause/civicsmith-copy` by `add_repo` (read), for the maps.

## Folds

Every contract is folded; waves 1 to 14 are complete. Without code on `main`: `plans`, `plan-replies`, `assistant`, `substrate/analysis-proposals`, `ui/matter` and the installer. **Waiting for their code:** the folds of items 995, 1010, 1014, 1015, 1017, 1018, 1023 and 1046, as far as their units aren't in; `xr88q9` and `ej45e4`, built in filings, until `app/plane` calls `registerSentLetters`; item 973's, 1057's, 1058's and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`. **To fold:** `1zf3sf`'s acts, with `ui/wizards` (item [972](rulings/972.md)); once 1097 is in, `substrate/analysis` no longer carries `vq7txc` and `fahg3b`, which it has by its group `7xjgn8` alone: see what Port B writes; `thntxt`, with the assistant.

**To make one:** a worker makes it from the family's page under `port/owed/`. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` where a list is out of date; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)). Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer,** each decided meanwhile as its text says, told to him in chat, and nothing waits:

| Question | On | What | Built | This session's view |
|---|---|---|---|---|
| `qggegaq87` | `x2qz0s` | A password reset link by one administrator for another | Allowed | **Not allowed:** it gets around the vote, and puts a vote under another's name |
| `qkm4h3vs8` | `m8t6ry` | A hidden document of the same team shows otherwise | Nobody is told | **Tell a member who may see both** |
| `q37s8m4vz` | `dd0nv6` | A public "not followed" on an unnamed source's unproven document | No | Agreed |
| `qfyvrj1mv` | `m8t6ry` | Does a published case say why it states no outcome | No | Agreed |
| `qxq2d4wdk` | `vs0tsj` | An act undone by the office is a cure | Yes (item [1014](rulings/1014.md), `csy192gka`) | Its own |
| `qhkday6kv` | `c6wr2r` | The founder can be voted out as an administrator | Yes (item [1001](rulings/1001.md), `csxebj54w`) | Its own |
| `q3gmgt43r` | `yf9zdg` | Whoever is voted on erases the reason meanwhile | No | Agreed |
| `qk0wcfwf2` | `kjhgd2` | A new edition itself says that a rule's outcome changed since the last | Yes | Agreed |
| `qfa275cgc` | `c02xkd` | A member's own words that a rule *was* followed are refused too | Yes (item [1018](rulings/1018.md)) | Agreed |
| `qr4zaw5t4` | `c02xkd` | What a letter says where the law sets a day and no outcome can be stated yet | Facts, rule and demand, under a heading of Civicsmith's | Agreed |
| `qaybmzecf` | `v2vz12` | A letter told a breach, and the evidence later shows none: must the team write again | No, it is shown | Agreed |
| `qkq4hb6d3` | `jehzrp` | Must a case exist before a letter may carry the statement ("Actions are based on cases") | No, as built | Its own |
| `qanphsb1e` | `rctqk2` | Two sites to allow, for the state's and the grand jury's closed days | No; only he can | **Allow them** |
| `qvd0sm1xw` | `xr88q9` | A short passage, such as a name, in a letter already sent: only where filled in, or everywhere | Only where filled in, and the member is told | **The member picks the other places** |
| `qgd915vf8` | `7kx8wp` | A list that can come to "not followed" but never to "followed" | Nothing is published; the eight lists stay drafts | **Its option 1:** an outcome names the part of the rule it speaks of |
| `qea7gb1zf` | `3j86ah` | Where a member reports a fault in a list | Later; the screen offers no report | Agreed |
| `qg10p41t7` | `84v8v9` | A defense packet quotes the team's own challenged words, though they accuse somebody | Yes, as a quotation of what was said (item [1046](rulings/1046.md)) | Agreed |
| `qcg4d7rms` | `8g2s0y` | Corrected numbers by race or the like in a later edition | Never; nothing of it is built | **Only where nobody is singled out** |
| `qfahwq7eq` | `mhtmea` | Rule 14 of the 23 that every AI is told, reworded: the evidence decides, not a member | Unchanged | Agreed: reword it |
| `qs9wxebng` | `ssvp3f` | "Overdue" where nobody recorded that the law was in force that day | Yes, with the doubt beside it | Agreed |

Besides: his approval of `cakxx5xdx`, on `70jx38` in the Foundation (the evidence decides, not a member), and his word on 1014. If he agrees with a question, mark it applied by its fold. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md); and on 27 December [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md) with [1014](rulings/1014.md). Also [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1061](rulings/1061.md). **Not told:** [1062](rulings/1062.md) to [1069](rulings/1069.md).

- **"Update port state"** comes often: a fresh worker each time, some four to eight minutes. Last done 05:28 UTC on 27 December.
- **First tries of a real AI** (item [952](rulings/952.md)): the harness is on `claude/ai-first-tests`, with the main chain's session. No real call before Bob says so. He has a prompt for ChatGPT on making an OpenAI key with a spending limit. Then come two steps at Cloudflare, by `tools/ai-first-tests/README.md` there: the key under an alias, and a gateway token that may only run.
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. This session recommends it: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the pass marks; the signing keys; the procedure guides.
