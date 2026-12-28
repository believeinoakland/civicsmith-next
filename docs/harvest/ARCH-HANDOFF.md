# The discussion session: handoff

As of 27 December 2026, 16:20 UTC, for **Arch #20**, from **Arch #19** (`session_018BhceeGP2Sd29aP4oaY5Tx`), which has stopped. Written for a session that has nothing but this repository, the canon and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**No session runs, and none has work in hand.** Work was brought to a close. Bob, 27 December, to Arch #19: "we should stop taking on new work. The focus should be on finishing up what's been started." `main` holds every pull request up to 1117; none was open when this was written but the one that brings this page. **Next free item: 1111.** Bob's answers of 27 and 28 December after 15:11 UTC are folded and marked applied, as items 1086 to 1110; the table "Open in the viewer" below is out of date by them. Every merged pull request with code has its item, up to 1115 (item [1082](rulings/1082.md)).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. Bob's private rules must be in your context, and the environment's settings in place: [`setup/README.md`](setup/README.md). If either is missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to 01:21:34 UTC on 28 December.
3. Look on GitHub whether any pull request is open, and at the heads of the branches named in the two handoffs.
4. Then give Port #30 and Port B #10 their go, each in one short message: that you have taken over, the next free item, and what each does first. Bob starts all three from [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md), you first.

## What comes first, in this order

Details, branches and notices stand in the two handoffs; only the order is here.

- **(a) The day of an act** (`ng9bjrcz0`, with `n3e2qxnzh`). Civicsmith's statement, and so letters and cases, name an act by its day in UTC and not by the day in the law's place: an evening in Oakland gets the next day's date. It is mended before anything is sent. Small; not begun.
- **(b) Unit 6b-2,** what a case is held to: written in part and not proven. **Until it is on `main`, no case may be published from a copy of the program,** since it could rest on a paper that can't be published.
- **(c) Unit 8b,** escalations, with one known gap; then **9b,** the statement in a letter; and the small unit by which a member's reason takes no mark of a machine's draft (`nam4kt4v4`, `nnqmt961s`, `ng69xdpjq`, `n79cffr60`).
- **(d) Bob's two answers of 27 December, built:** the founder is never voted out (item [1083](rulings/1083.md); a flaw notice on `voteAdministratorRemoval` of `kernel/members`), and nobody removes the reasons given in an open vote (item [1084](rulings/1084.md); flaw notices on `expungeMemberWords` of `kernel/members` and `expungeWords` of `kernel/authority`). One small pull request holds both. The tests of what stands above the two packages run again.
- **(e) Port B:** `slice/counsel-packets`, unit B (`nzeddt6dh`, with `nb9920f73`); the assistant's tool for `substrate/analysis-proposals` (`n1jr9mq6e`); the call of `registerSentLetters` in `app/plane` (`n3127b7gv`), which can begin, since 8c is on `main`; after 8b `slice/plans`, then `slice/plan-replies` with the assistant's parts for plans. The text for the contract of `slice/plans`, `contract.B.diff`, is lost, and is written anew from `paper.md` and `left.md` on `claude/port-b8-scratch`. After 9b, `n78cx7s93`. The contract of `slice/contradiction` stands at 100,054 bytes, over its limit: whoever opens it shortens it first.
- **(f) Then** `ui/action`, the rest of `ui/matter`, `ui/wizards` and the installer. After them, before the trial installation (Bob, item [954](rulings/954.md)), [like cases](../engineering/slices/port/owed/like-cases.md) and [what a government is held to](../engineering/slices/port/owed/held-to.md), whose contracts are written (items [1057](rulings/1057.md), [1058](rulings/1058.md)).

(a) to (c) are the main chain's; who takes (d) is yours to say. What isn't started, like (a) and (f), waits for Bob's word that new work may begin: his prompts give it for (a) to (e) if he sends them as they stand. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says.

**Nobody's yet:** `nw7g5vgd9` (what waits for the owner of an AI account is in no queue; a design is written), `n7jbxzpjs` (a timestamp held over an archive isn't shown for a file cut from it), `ng2cn4z21`, and what [`br-10e.md`](../engineering/slices/port/owed/br-10e.md) owes.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing. Bob starts each successor until he says otherwise.
- **The order of merges is Arch's,** the main chain before a repair. **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and only then is auto-merge turned on (item [1005](rulings/1005.md)). A merge that the permission check refuses waits for Bob's word.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it. Out of date now: the list of `substrate/analysis`, and the title of `wd1f1s` where `slice/escalation` cites it.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`. A worker's worktree is taken away once its branch is on `main`. The old repository is cloned by `add_repo` (read), for the maps.
- **The port state page** is a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md). "Update port state" comes often: a fresh worker each time.

## Folds

Every contract is folded. Without code on `main`: `plans`, `plan-replies` and the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6b-2, 6c, 8b, 9b and 12; `xr88q9` and `ej45e4`, built in filings, until `app/plane` calls `registerSentLetters`; those of items 973, 1057 and 1058 and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To fold:** with 6b-2, the sentence for `c02xkd` on what a case does with an old reason that says whether a rule was followed (`njh17h8dw`): the text asked for leaves it out and says so, the program refuses the case, and nobody has settled which; with 8b, the sentences for `kx7enk` and `62dj9f`, once its code is read. Both stand under `scratch/p29/units/` on `claude/p29-scratch`, `br-6b2` and `br-8b`, `for-arch.md`. With `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). **8b takes `wd1f1s` as it reads now** (item [1085](rulings/1085.md)): the system never offers the reason for opening an escalation.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer,** eighteen, each decided meanwhile as its text says, and nothing waits but what a list says beyond the drafts (`qgd915vf8`):

| Question | On | What | Built | This session's view |
|---|---|---|---|---|
| `qggegaq87` | `x2qz0s` | A password reset link by one administrator for another | Allowed | **Not allowed:** it gets around the vote, and puts a vote under another's name |
| `qkm4h3vs8` | `m8t6ry` | A hidden document of the same team shows otherwise | Nobody is told | **Tell a member who may see both** |
| `q37s8m4vz` | `dd0nv6` | A public "not followed" on an unnamed source's unproven document | No | Agreed |
| `qfyvrj1mv` | `m8t6ry` | Does a published case say why it states no outcome | No | Agreed |
| `qxq2d4wdk` | `vs0tsj` | An act undone by the office is a cure | Yes (item [1014](rulings/1014.md), `csy192gka`) | Its own |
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

**His approval of `cakxx5xdx`** waits, on `70jx38` in the Foundation (the evidence decides, not a member). If he agrees with a question, mark it applied by its fold. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md). **Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first.

- **First tries of a real AI** (item [952](rulings/952.md)): the harness is on `claude/ai-first-tests`, with the main chain's session. No real call before Bob says so. He has a prompt for ChatGPT on making an OpenAI key with a spending limit; then come two steps at Cloudflare, by `tools/ai-first-tests/README.md` there.
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the pass marks; the signing keys; the procedure guides.
