# What Port B can clear while S waits

Read on 2 January 2027, about 13:30 to 13:50 UTC, by reading alone: main deb280fe05, S 9868f8517b, P1 104cb4ee3a, P2 4aec47ac25, 1426 (claude/arch47-ai) 1fbfa8d4d4, B2's three new branches (claude/br-b2-figure, -judge, -pages) and its older ones. Nothing was run, taken, closed or raised. What a branch changes was read from its merge with main (`git merge-tree`), since P1 and P2 hold 1418 already. **Sizes are guesses.** What "met" means for P1, P2 and 1426 is their own list, not checked again here; "built on br-b2-..." means read by its writer alone.

**232 are open** (notices-order.md had 322; 64 of today's aren't on that page).

| Whose | Open |
|---|---|
| P1, closes with it | 33 |
| P2: 47 close with it, 3 stay open for a rest | 50 |
| B2 (Port), 4 of them in its unit 7 | 36 |
| Port's packages, in no landing yet: 5 after P1, 3 after P2 and S | 8 |
| S (2 close, 1 stays half open) | 3 |
| 1426 | 6 |
| The AI flow with T, which may not begin | 17 |
| Gate unit 10 | 3 |
| Wait for a real AI | 38 |
| Landing Y | 12 |
| Wait for something else (Bob 1, court orders 2, others 6) | 9 |
| Arch: 3 to close or word anew, 1 rule to settle | 4 |
| **Ours** | **13**: 10 free now or in part, 1 after P1, 2 after S |

## Three things to know first

1. **S and B2 mend the same sentence.** `nbazc03t2` and `nms45spe3`: both sm-b35-five and br-b2-figure change the comment of `recordReceipt` in kernel/provenance contract.ts, in different words. They will conflict. One line to Port #53: S has it, B2 leaves it out.
2. **The weights aren't on one scale.** Port B counts 5 as the heaviest. P2's and the walks' notices count 1 as the heaviest: "Weight 5, a remark in the code alone", "Weight 4, a comment", "Weight 1, a leak, on main". So "3 and over" can't be read off the number; below it goes by what the notice says.
3. **Most of what weighs isn't free.** All that is untrue of a government or lets something hidden out lies in packages that P1, P2, B2 or S change. Free in whole are the PDF readers and the reading ladder (`found/formats-pdf`, `fleet/pdf-worker`, `found/reading`), and `substrate/entities`.

A mend behind an unchanged contract makes only its own package's suite due (tools/build-cache/README.md, "What a pass rests on"); `worker.md` adds the packages that use the changed behavior.

## The units that are ours

### Unit 1. A PDF page that wasn't read says so, and the fuller reader is asked (`nvdt7bzcp`, `ndv66jegx`)
- **Weight:** 4 and 3, on Port B's scale: "nothing was found" can be said over pages that were never read. 16 pages of 2 papers, and 260 pages of 12 papers, in 223 real ones, by the notices.
- **Packages:** `found/formats-pdf`, `found/reading`. None of the branches changes either.
- **Size:** some 70 lines and 130 of cases.
- **Where:**
  - `needsPdfWorker` (found/reading src/rules/tiers.ts:65) sums over the whole range and compares; it is to ask wherever a page has an undecoded mark.
  - Beside it `loadFont` (found/formats-pdf src/fonts.ts:226): `width ?? (isType0 ? 2 : 1)`, so a simple font takes two bytes from its map. Never without the first, by the notice.
  - Annotations: found/formats-pdf src/text.ts reads none, and a page with no text and no mark counts as blank (src/text.ts:776 on).
- **On paper first: yes,** one page, since it decides what a member is told. To settle there:
  - Told or read? Smaller is told. The mark `form-text-unread` exists with its words ("because a part of the page could not be read"), so no type changes.
  - A filled-in form's fields and a typed note stand in appearance streams too. Told of each, many papers would be marked.
  - The PDF worker reads no annotation either (`annotationMode: 0`, fleet/pdf-worker src/engine.ts:58). So this mark must not send a page to it, though by `needsPdfWorker` it would count as undecoded.
- **Needs Arch:** `jnzxdh` says "Tier 2 ... runs when tier 1 left more undetermined than it decoded". The rule changes: a fold.
- **Suites:** the two packages' own. By worker.md's rule also users of the changed behavior: `intake/acquisition` and `intake/file-safety` (both due in S's list anyway), `fleet/pdf-worker`, `found/redaction`; the builder looks which of them have a case that meets it. `fleet/ocr-worker` only if so.

### Unit 2. Words struck out in a PDF (`nnpt4s11r`)
- **Weight:** 4, Port B's scale: an amended ordinance tells its old words as standing.
- **Lower half, free:** `fleet/pdf-worker`, `found/formats-pdf`: some 200 lines and 150 of cases. Each `PageText` gets one field more, so all who use that type become due: `found/reading`, `intake/acquisition` and others.
- **Upper half, after S and 1426:** `intake/source-parts`, `intake/text`, `slice/assistant`: some 250 lines. 1426 and S both change `slice/assistant`.
- **On paper first: yes,** a changed contract. An outline stands: `b34-answers/struck-out.md` on claude/port-b34-scratch.
- **It opens `found/formats-pdf` a second time if it isn't built with unit 1.** So: both on one paper, built as one branch. Arch #47 put it after S; ask Arch #48 in one line whether the lower half may go before. If not, unit 1 goes alone.

### Unit 3. Small ones that ride on S's list (`ne7rw81b2`, `n9b9ksb6t`, `nfwn6cmp2`; then `n2fzp5khc`, `n8y9nwfe3`, `n04bwzq9w`)
- **Weight:** light; the product is right. Worth it only since **every suite they make due is in S's list already** (b34-s/due-full.txt: all users of `tools/world-stances`, and the four packages). After S each would cost its own suites; `ne7rw81b2` at least 12.
- **Size:** some 15 lines, no case.
  - `ne7rw81b2`: tools/world-stances/src/reevaluating.ts:39 gives `jurisdiction: () => jurisdiction().view as never`; give `w.jurisdiction`, and take out lines 93 and 107, which put it right for two.
  - `n9b9ksb6t`: the remark over `settleUntold`, substrate/calendar src/untold.ts:31. S opens `calendar` already.
  - `nfwn6cmp2`: the remark over `forgetNext`, slice/import-keeping src/removing.ts:276.
  - `n2fzp5khc`, `n8y9nwfe3`: comments in the contracts of `organisations` and `people`, true only if P2 is on main before S's list. Else they wait.
  - `n04bwzq9w`: one sentence told to an AI (substrate/organisations src/model-uses.ts). Its words go to Arch first.
- **On paper first:** no.
- **To decide by the coordinator:** S's settled head goes to Arch before any suite, so these three go in before that, or not at all. No branch changes the files named here.

### Unit 4. For later, paper only (`nwswq7q4f`, `n9kwmdb60`)
- **`nwswq7q4f`,** somebody entered by mistake can be taken off: weight 4 by the walk, where that is light. `substrate/entities` is free and has room (58,415 bytes). A new act where nothing rests on the entry: some 120 lines and 120 of cases. A new item of the contract alone makes few suites due; a new field on `Entity` makes nearly all due, so the paper has to avoid it. Its page is in `ui/subjects`, which is B2's. "Rests on it" has no answer yet: `entitiesResting` tells only what rests on documents.
- **`n9kwmdb60`,** a PDF's descriptions for people who can't see the page: `found/images`, `found/redaction` free; `slice/renditions` and `ui/case` are P1's. Some 450 lines. Arch left it out of every landing: ask first.

### Unit 5. The case, once P1 is on main (Port's packages; to be agreed with Port #53)
`nb37g643z`, `nayna2wx2`, `ngjvy04w3` (`case-checks`, `case-check-forms`, `ui/case`, `edge/words`): some 350 lines. `nh4ty6q9h` (`norm-answers`) and `nv8hqpgxx` (`breach-effects`, `success-records`, a changed contract): some 300. All weight 3, and `nb37g643z` leaves something untrue on a public docket, so it goes first. **On paper first:** `nayna2wx2`, `nb37g643z`, `nv8hqpgxx`. The papers can be drawn now against br-p1-u7.

### Unit 6. Letters, once P2 and S are on main (Port's; to be agreed)
`nvmz6sak3`, `n375y2e31`, `nv5agv80e` (`slice/filings`, `ui/action`): some 350 lines; `filings` has some 700 bytes left by the notice. On paper first: `nv5agv80e`, a changed contract.

### Unit 7. What was found, once S and B2 are in
`nv5rba03s` (weight 4, before a screen joins events), `nd9mchpzk` (`slice/understanding`, `ui/feed`, `app/plane`, the made-up worlds of four packages): some 300 lines. S, P1, P2 and B2's sm-b34-noticed all change `understanding`. On paper first: yes.

## What I would begin with

1. **Units 1 and 2 on one paper now,** read blind, then unit 1 built at once on a branch of its own, with unit 2's lower half if Arch says yes. It is the heaviest that is free, meets no branch, and needs few suites.
2. **Unit 3's first three into S,** before its head goes to Arch: 15 lines, no suite more than S runs anyway.
3. **The paper for unit 5,** `nb37g643z` first, against br-p1-u7, if Port #53 agrees: it can then be built the hour P1 lands.

**Not looked up:** whether notices in the state "taken" exist beside the 232; the code behind group D, landing Y and the AI flow; whether each part of a B2 notice is met by its branch.

## All open notices

| Notice | Package | What | Whose | State |
|---|---|---|---|---|
| `nn913fa1k` | `app/plane` | Nobody can ask for nine kinds of work | AI flow | AI flow with T; may not begin |
| `ngpwsg44a` | `app/plane` | The wiring and the door for it | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `na7yv3akp` | `dist/ai-list` | What the published list says of a tested AI | Waits: real AI | group D: what a reader clears, doubts of a second AI |
| `n6xr883vv` | `dist/ai-scorer` | What the scorer tests for it | Waits: real AI | group D: what a reader clears, doubts of a second AI |
| `n8r27qm4s` | `edge/words` | The words for it | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nt8h26t51` | `ui/action` | The screen for it | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n5ck463gh` | `ui/action` | Small faults on an action's page | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nbb07ee9z` | `ui/ai` | Setting it up, on the page of AIs | Waits: real AI | group D: scanned tables and poor pages |
| `nqn23z0zv` | `ui/ai` | In the panel | Waits: real AI | group D: the proposed determination |
| `ndv3ngsqk` | `ui/ai` | The assistant's panel: three rests after 1426 | AI flow | AI flow with T; may not begin |
| `nq3ftmqwz` | `ui/ai` | The cost of a test is told too exactly | 1426 | in 1426's own list of ids; closes with it |
| `ngmd09t0a` | `ui/ai` | Three wordings about one's own AI | 1426 | in 1426's own list of ids; closes with it |
| `ngg1kns3a` | `ui/apart` | People and things of one name are chosen by the name alone (look which of the places are left before it closes) | B2 | in B2 (Port): built on br-b2-pages |
| `n8kzxc041` | `ui/case` | Five reports on the case's own screen | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nw0pn2wtw` | `ui/case` | Six points on the docket's screen | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n5q042jw6` | `ui/document` | A photo's size before it is covered, on a document's page | P2 | open after P2 for a rest in Port's page |
| `nnrmq9b77` | `ui/intake` | The new clause on a source's records: what a member hands to a lawyer | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ncxmcpcwh` | `ui/matter` | The rests on the page of a matter | P2 | open after P2 for a rest in Port's page |
| `nkpez1h29` | `ui/matter` | A prohibition is not to be offered as something a plan waits for | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n4v5zecds` | `ui/projects` | A project doesn't draw on what was concluded before | B2 | in B2 (Port): built on br-b2-pages |
| `n3en6n9g3` | `ui/published` | The published form of what a government is held to | Landing Y | group D, landing Y: closed without Arch's word |
| `nv7hw1rr3` | `ui/published` | A published page gives a moment without its zone | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nkx9dahxw` | `ui/settings` | An administrator's setting for it | Waits: real AI | group D: scanned tables and poor pages |
| `nbnk2xxtf` | `ui/shell` | The contract of `ui/shell` is full | Waits | needs `ui/shell` split; P2 changes `ui/shell`: after P2 |
| `nfsry6s34` | `ui/subjects` | A page for a proposed recipe | AI flow | AI flow with T; may not begin |
| `njtpakgw0` | `ui/subjects` | The timeline: two events' relation, twin ids, a planned hearing among what took place | B2 | in B2 (Port): not built, or a part is left |
| `ndr52tnr3` | `ui/subjects` | Small faults on a person's page; a published number can't be entered | B2 | in B2 (Port): built on br-b2-pages |
| `n3x6ybnyc` | `ui/subjects` | A spreadsheet that a member bound doesn't show where its result stands | B2 | in B2 (Port): built on sm-b33-b2-rests |
| `ngrrada4w` | `ui/subjects` | A suit of a kind that the place's list lacks | B2 | in B2 (Port): lower half on sm-b33-b2-suit, page left |
| `nfg7q9qvh` | `ui/subjects` | The form doesn't say who reads a trail (its page on br-b2-pages) | B2 | in B2 (Port): built on br-b2-figure |
| `nzbg61cdf` | `ui/subjects` | A withdrawn figure shows no event | B2 | in B2 (Port): built on br-b2-pages |
| `n5m9qaj73` | `ui/subjects` | A choice between sources doesn't say that the year wasn't found | B2 | in B2 (Port): built on br-b2-pages |
| `n96xqjq1y` | `ui/subjects` | A duty's page doesn't say which later vote counts no more | B2 | in B2 (Port): built on br-b2-pages |
| `nase7ffj5` | `ui/subjects` | A duty's page doesn't say that it goes by the papers its reader can read | B2 | free of any branch's change today, but on `ui/subjects`, which br-b2-pages rewrites: Port should take it there |
| `n4m3khrpp` | `fleet/agent` | A run that no member began | Waits: real AI | group D: scanned tables and poor pages |
| `n7hc53vkf` | `fleet/agent` | A model can't be given words of its own | AI flow | AI flow with T; may not begin |
| `nqwevzw4t` | `fleet/agent` | The stronger AI, then the member, in an exchange | AI flow | AI flow with T; may not begin |
| `n2kq37rra` | `fleet/ocr-worker` | The text reader for scans | Waits: real AI | group D: scanned tables and poor pages |
| `nnpt4s11r` | `fleet/pdf-worker` | Words struck out in a PDF read as though they stood | Ours, free | **free** below (`pdf-worker`, `formats-pdf`); its upper half after S and 1426. Arch #47: "built after S". Unit 2 |
| `ndaa5cdqj` | `fleet/provider-programs` | Claude Code through three clouds | Waits: Bob | money and accounts |
| `n3xmthrxa` | `found/ai-gate` | The gate asks through the same exchange as a member | Gate unit 10 | waits for a job that is to be tested |
| `nrr5xc5x1` | `found/ai-gate` | The gate's own package for it | Gate unit 10 | waits for a job that is to be tested |
| `ns711nf6g` | `found/ai-gate` | The gate fails a right answer on two editions | Gate unit 10 | waits for a job that is to be tested |
| `nwjk5fnrp` | `found/ai-jobs` | Five jobs go through the exchange first | AI flow | AI flow with T; may not begin |
| `n0h9wmna3` | `found/ai-jobs` | An AI's "or" is carried out as "and" | 1426 | in 1426's own list of ids; closes with it |
| `nwqfmwbyp` | `found/ai-jobs` | A table's rows reach an AI as one sentence | 1426 | in 1426's own list of ids; closes with it |
| `nb4kv94qp` | `found/ai-jobs` | A Word table's rows reach an AI as single cells | AI flow | AI flow with T; may not begin |
| `nz1w5k4rj` | `found/ai-jobs` | A table's melted heading may mislead | AI flow | AI flow with T; may not begin |
| `nvdt7bzcp` | `found/formats-pdf` | A PDF page whose text stands in an annotation reads as empty, and nothing says so | Ours, free | **free**. Unit 1 |
| `n45rm6ksy` | `found/images` | The picture of the page | Waits: real AI | group D: scanned tables and poor pages |
| `n9kwmdb60` | `found/images` | A PDF's descriptions for people who can't see the page are taken out | Ours, after P1 | lower half free, upper half meets P1; in no landing by Arch's word. Unit 4 |
| `n83s5dtva` | `found/jurisdictions` | "should never" is a position, and an asking is no fact | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ng976mh7s` | `found/jurisdictions` | An address with an unseen sign in it is missed on the way in | Waits | with landing 2 of contact-details.md, after P2 |
| `n4nejmt4b` | `found/lawyer-file` | The form in which a member's own file is sealed | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ngxh50btj` | `found/lawyer-file` | The sealed file and the page that opens it | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nz86qfm23` | `found/lawyer-file` | What was held back is counted in the sealed part alone | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nwd2vjtvn` | `found/part-locks` | The same clause | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n1xepga2c` | `found/reading` | The rules of the reading ladder | Waits: real AI | group D: scanned tables and poor pages |
| `ndv66jegx` | `found/reading` | A page read in part is never sent to the fuller reader | Ours, free | **free**. Unit 1 |
| `nbdjf6v51` | `kernel/authority` | Administrators can read a paper limited to a project they haven't joined | S | first half met by S (kernel/authority); stays open by Arch's word |
| `nrevdhwvp` | `kernel/credentials` | The credentials of such a run | Waits: real AI | group D: scanned tables and poor pages |
| `n03m4ys80` | `kernel/members` | A hold and a member's words | Arch: to close or word anew | carried by n7npm5nqk, which stands for it |
| `n7npm5nqk` | `kernel/members` | A refusal tells an administrator that a hold stands | B2 | in B2 (Port): not built, or a part is left |
| `nbazc03t2` | `kernel/provenance` | A record got in person raises no task | S | met on sm-b35-five, kernel/provenance contract.ts, the comment of `recordReceipt`. **br-b2-figure mends the same sentence in other words: the two will conflict** |
| `nms45spe3` | `kernel/provenance` | The same | S | met on sm-b35-five, kernel/provenance contract.ts, the comment of `recordReceipt`. **br-b2-figure mends the same sentence in other words: the two will conflict** |
| `n6ewrae5m` | `kernel/store` | The same clause | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n8ntse084` | `kernel/store` | Nobody is told of a destruction within a locked copy | Waits: court orders | held by items 727 and 731 |
| `n1yfy6w9a` | `kernel/store` | A locked copy of several documents is known by one | Waits: court orders | held by items 727 and 731 |
| `ng31cwckv` | `kernel/store` | A comment on a complete copy | Arch: to close or word anew | nothing due in code (B2's list.md) |
| `n8svxh29c` | `kernel/store` | A comment: cover names are kept so too | Waits | comment; not before `kernel/store` opens, by Arch's word |
| `nd8q50g4p` | `kernel/work` | Two makers' AIs read a poor page | Waits: real AI | group D: scanned tables and poor pages |
| `ny64mq0yw` | `intake/acquisition` | Asking as a paper is read | Waits: real AI | group D: scanned tables and poor pages |
| `nepm8s8b6` | `intake/inbox` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n1wxrjd96` | `intake/inbox` | The same clause | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nmt8535jd` | `intake/inbox` | A comment: an office that gave a paper is no source | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n69k9gkve` | `intake/interpretation` | A paper's own day isn't told | 1426 | in 1426's own list of ids; closes with it |
| `nmqmb75qh` | `intake/source-parts` | The same clause | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `npkqtg6ta` | `intake/sources` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nhad3b7vb` | `intake/sources` | The same clause | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nh2b3mcp7` | `intake/text` | Keeping what they read | Waits: real AI | group D: scanned tables and poor pages |
| `ncsyx5jcb` | `slice/action-dates` | Its words on an action's dates | Waits: real AI | group D: the proposed determination |
| `n6avepr8k` | `slice/action-dates` | The proposal, there | Waits: real AI | group D: the proposed determination |
| `nhha4ejby` | `slice/action-dates` | Who does what, there | Waits: real AI | group D: the proposed determination |
| `nstdvekpm` | `slice/action-dates` | That an office kept to the words and not the spirit, in an action's dates | Waits: real AI | group D: the spirit of a law |
| `ndx460p7h` | `slice/action-keeping` | Who does what, in an action as kept | Waits: real AI | group D: the proposed determination |
| `n2qnxqy8x` | `slice/action-keeping` | The proposal, there | Waits: real AI | group D: the proposed determination |
| `nk1d7wc3b` | `slice/action-keeping` | The same, as kept | Waits: real AI | group D: the spirit of a law |
| `njn704dwx` | `slice/action` | Who does what, in an action | Waits: real AI | group D: the proposed determination |
| `n0hjgytm7` | `slice/action` | The proposal, there | Waits: real AI | group D: the proposed determination |
| `nxj8048vm` | `slice/action` | The same, in an action | Waits: real AI | group D: the spirit of a law |
| `n74vj60fc` | `slice/ai-accounts` | Whose account pays | Waits: real AI | group D: scanned tables and poor pages |
| `nhe1768wy` | `slice/ai-accounts` | How that account is set | Waits: real AI | group D: scanned tables and poor pages |
| `nem2b8k5v` | `slice/ai-catalog` | Which AI may | Waits: real AI | group D: scanned tables and poor pages |
| `ng7pgkhhk` | `slice/ai-catalog` | Who may choose it | Waits: real AI | group D: scanned tables and poor pages |
| `nnmmqe64a` | `slice/ai-catalog` | The signed list has no place for such words | AI flow | AI flow with T; may not begin |
| `nv50mgqc0` | `slice/ai-use` | Which account serves it | Waits: real AI | group D: scanned tables and poor pages |
| `n2mq640tc` | `slice/answer-check` | What the assistant may say of it | Waits: real AI | group D: the proposed determination |
| `nvjcmppzf` | `slice/aspirations` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nyecdm7sc` | `slice/assistant` | A second AI raises doubts before a case is published | Waits: real AI | group D: what a reader clears, doubts of a second AI |
| `nj8veatz0` | `slice/assistant` | The run itself | Waits: real AI | group D: scanned tables and poor pages |
| `n42rvvxgr` | `slice/assistant` | In the assistant's panel | Waits: real AI | group D: the proposed determination |
| `ngr1h6fd5` | `slice/assistant` | The assistant's package for it | AI flow | AI flow with T; may not begin |
| `nnmkmg5db` | `slice/assistant` | It never concludes | Waits: real AI | group D: the proposed determination |
| `n4768pa2p` | `slice/assistant` | One process by which a new model is learned | AI flow | AI flow with T; may not begin |
| `nczggf51m` | `slice/assistant` | The same, in the assistant | AI flow | AI flow with T; may not begin |
| `ng5jvdxw7` | `slice/assistant` | Only counts and codes of an exchange are kept | AI flow | AI flow with T; may not begin |
| `n30maq06q` | `slice/assistant` | A published case is refused to a run | 1426 | in 1426's own list of ids; closes with it |
| `np7aqkctv` | `slice/breach-effects` | A paper counts as an office's own by words that don't name it | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n1xy9wm8w` | `slice/breach-effects` | A cure is ordered by a day that no paper gives, or falls out of a case in silence | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nv8hqpgxx` | `slice/breach-effects` | A hidden paper's determination makes a case say "waits for a publication" | Port, after P1 | not met, by P1's closes.md; on packages that P1 changes. Unit 5 |
| `n320ha5ay` | `slice/case-check-forms` | A figure of ten or more without its list | Waits | only if ever wanted |
| `nayna2wx2` | `slice/case-check-forms` | Of a paper deleted for cause, Case leads to a page where nothing can be done | Port, after P1 | not met, by P1's closes.md; on packages that P1 changes. Unit 5 |
| `nv691neya` | `slice/case-checks` | The same, in the checks | Landing Y | group D, landing Y: closed without Arch's word |
| `n56bnm5wb` | `slice/case-checks` | People's race and the like in a comparison outside the team | Landing Y | group D, landing Y: closed without Arch's word |
| `nf8zpwcbh` | `slice/case-checks` | Fewer than ten people is said as that | Landing Y | group D, landing Y: closed without Arch's word |
| `nsfajy57q` | `slice/case-checks` | Other numbers over the same acts | Landing Y | group D, landing Y: closed without Arch's word |
| `nbn2tmtjf` | `slice/case-checks` | A draft's rule and a list by race, in how a case is composed | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nbydh7e3q` | `slice/case-checks` | A prepared case isn't voided by another project's numbers | Landing Y | group D, landing Y: closed without Arch's word |
| `nb37g643z` | `slice/case-checks` | The docket doesn't say that a calculation agrees again or a flag was settled | Port, after P1 | not met, by P1's closes.md; on packages that P1 changes. Unit 5 |
| `nnkpxzfxq` | `slice/case-document` | The same, in the form | Landing Y | group D, landing Y: closed without Arch's word |
| `n64fyceaa` | `slice/case-document` | In the published form | Waits: real AI | group D: the proposed determination |
| `ny1y39v5v` | `slice/case-document` | Two offices of one name, and the document a number was read in | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nrnfbgfd4` | `slice/case-document` | Who took a standard on | Landing Y | group D, landing Y: closed without Arch's word |
| `nf9ghac3k` | `slice/case-evidence` | A comment on a hold | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nb76wtw12` | `slice/case-facts` | The same, in the facts | Landing Y | group D, landing Y: closed without Arch's word |
| `n631f75tw` | `slice/case-facts` | A case says of a prohibition "Owed by" and "Due" | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nkvjrn8kb` | `slice/case-facts` | A case doesn't say that an exception excused the duty it cites | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n8razm03h` | `slice/case-judging` | The same, in the judging | Landing Y | group D, landing Y: closed without Arch's word |
| `nathpbgj4` | `slice/case-judging` | In the judging of a case | Waits: real AI | group D: the proposed determination |
| `nt9q6bh59` | `slice/case-judging` | A finding refused doesn't say which word is missing | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `npgaz2y28` | `slice/case-words` | The signed words: "It gives no day of its own", "Against", two offices of one name | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nr48trbre` | `slice/citing` | An AI can't be asked for papers for or against a claim | AI flow | AI flow with T; may not begin |
| `nrw0313j3` | `slice/citing` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nm81ccwwt` | `slice/content` | An entry's last sentence is meant of looks alone | Arch: to close or word anew | the code is right; `5fyehr` still has its last sentence |
| `nvxzztmsy` | `slice/contradiction-acts` | A pair of amounts the same, about its year | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `napz5fc8f` | `slice/contradiction` | A comment on a hold | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n8ac9xgrx` | `slice/contradiction` | A side of a contradiction says nothing of a doubt about the figure beneath | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nrg1m2dr1` | `slice/counsel-packets` | A small count by race in a packet's own words | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nmch2mazq` | `slice/determinations` | In a determination | Waits: real AI | group D: the proposed determination |
| `nbewb9am4` | `slice/determinations` | An AI's comparison is no verdict | Waits: real AI | group D: the proposed determination |
| `nhgvqx727` | `slice/determinations` | Nor for a rule beside the record | AI flow | AI flow with T; may not begin |
| `n2r9zd00w` | `slice/determinations` | A determination told later shows the same | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n90stz729` | `slice/determinations` | A comment on a hold | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n5p8w0b1d` | `slice/determinations` | A comment on the rungs | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n7pnp0178` | `slice/determinations` | A determination's page goes from "gone" to another event's act after a joining | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n51eacvqc` | `slice/determinations` | `knownByEach` is to be used in place of `wentAt` | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nm1svmrq5` | `slice/docket-signing` | The docket's last word stays "undetermined" though the record bears the outcome out again | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nhac29emv` | `slice/export` | An export the same | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nre2ge7at` | `slice/filing-facts` | The true sum is refused like the false one | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n39etd8ha` | `slice/filing-facts` | Approving a letter shows the same | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n3qy51qfs` | `slice/filings` | A letter's sentences are checked three times over | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nvmz6sak3` | `slice/filings` | A letter that only cites a removed document isn't told to have moved | Port, after P2 and S | not met; S and P2 both change `filings`. Unit 6 |
| `ng6mjddhk` | `slice/filings` | A list by race can go out whole as a letter's exhibit | P2 | open after P2: needs `headingsOf` of datasets, which B2 gives |
| `n375y2e31` | `slice/filings` | Two places where a short quotation from a removed paper is told to nobody | Port, after P2 and S | not met; S and P2 both change `filings`. Unit 6 |
| `nv5agv80e` | `slice/filings` | A document's name, and whether the letter may say it, come as two answers | Port, after P2 and S | not met; S and P2 both change `filings`. Unit 6 |
| `nz2qgyrmp` | `slice/following` | A comment on a hold; a member's own reason is asked too | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nwyt7kcwj` | `slice/guides` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n89gmdxv2` | `slice/held-copies` | Only another administrator agrees, and sees nothing of the copies | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n9w7fkqxd` | `slice/held-copies` | The taking out itself, recorded | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nb4yxa8kq` | `slice/held-copies` | Members who may see the source are told, and get a file of their own | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ncaq32crs` | `slice/held-copies` | The telling keeps the order and cost of a consumer's work | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `njrqkf8hk` | `slice/held-copies` | The telling survives an interruption | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nknjmz76v` | `slice/held-copies` | The package whole | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nv9brp81f` | `slice/held-copies` | The password at the agreement | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n2jwrdtrq` | `slice/import-arrivals` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nswf8t7dg` | `slice/import-keeping` | Another team's answers beside ours | Waits | another team's answers aren't built (1157) |
| `nfwn6cmp2` | `slice/import-keeping` | A remark on a hold in `import-keeping` | Ours, free | **free**, if it goes into S before its list. Unit 3 |
| `nbyssmsw0` | `slice/import-lens` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `njb2cmjg2` | `slice/litigation-holds` | One locked file, without what tells who a source is | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n5bm7znf6` | `slice/litigation-holds` | Two members take a hold's locked copies out for a lawyer | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nhhs976q8` | `slice/litigation-holds` | The password at the agreement | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nsnxvxy2k` | `slice/litigation-holds` | Seven packages don't ask whether a thing bears on a dispute | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nr9vxjrzq` | `slice/litigation-holds` | A member's "it doesn't bear on it" isn't heard for a part of something | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nmhpetam8` | `slice/looks` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ngjvy04w3` | `slice/looks` | A search made by a run doesn't say what question it was for | Port, after P1 | not met, by P1's closes.md; on packages that P1 changes. Unit 5 |
| `ns17s3gag` | `slice/norm-answers` | A norm's list counts papers by the joined event | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nxm5d7z1r` | `slice/norm-answers` | What a member was told of an act goes from their page as it is joined | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nh4ty6q9h` | `slice/norm-answers` | One paper laid twice has two days, and the case is refused with no way on | Port, after P1 | not met, by P1's closes.md; on packages that P1 changes. Unit 5 |
| `nes7g7q83` | `slice/norm-answers` | What was laid for a joined event is told by the event the caller knew | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nn8pydjcq` | `slice/plan-replies` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n000ne8jx` | `slice/plans` | A comment on a hidden cure | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ndjfacggf` | `slice/register-imports` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n4w7cdn0m` | `slice/review-copies` | A comment on a hold | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n675v3cwq` | `slice/review-copies` | A review copy shows an address in a claim to a reader outside | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n8aa83yzx` | `slice/run-kinds` | A form for standards that others took on | Landing Y | group D, landing Y: closed without Arch's word |
| `nyyzfcek9` | `slice/run-kinds` | As a kind of run | Waits: real AI | group D: the proposed determination |
| `n5gevjac4` | `slice/standing-acts` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `ne7rw81b2` | `slice/steps` | The tests' world gives steps a wrongly shaped place | Ours, free | **free**, if it goes into S before its list. Unit 3 |
| `nak7qjn3r` | `slice/success-records` | Preparing a case shows by what is missing that a hidden paper holds the act | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `n2a95kbv7` | `slice/success-records` | A list of outcomes tells of a joining of events | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nym3gzt75` | `slice/success-records` | An outcome withdrawn by mistake counts again after a joining | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nj4qdzjjp` | `slice/understanding` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nv5rba03s` | `slice/understanding` | A decided finding reads "more found since" after a joining | Ours, after S | S, P1, P2 and B2 (sm-b34-noticed) all change `understanding`. Unit 7 |
| `nd9mchpzk` | `slice/understanding` | A hypothesis tells of a question that is kept from its reader | Ours, after S | S, P1, P2 and B2 (sm-b34-noticed) all change `understanding`. Unit 7 |
| `nd557aecj` | `slice/use-counts` | What a count of a policy's use leaves out | Landing Y | group D, landing Y: closed without Arch's word |
| `n53mb5f2y` | `slice/watches` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nj23j4xdy` | `slice/wizard-scripts` | A comment on a hold | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `nyb9fd0xk` | `substrate/analysis-proposals` | Nor for a table's recipe | AI flow | AI flow with T; may not begin |
| `nzj0zw0pn` | `substrate/analysis-proposals` | The proposal of a recipe | AI flow | AI flow with T; may not begin |
| `nk11dd1v5` | `substrate/analysis` | A duty's acts side by side | B2 | in B2 (Port): not built, or a part is left |
| `nqsh977ry` | `substrate/analysis` | A count over passages, and days between two papers | Waits | a design of its own; on `analysis`, which B2 changes |
| `naw5txw8v` | `substrate/analysis` | A calculation that the assistant proposed has no project | B2 | in B2 (Port): built on sm-b33-b2-rests |
| `nhfsbtkzf` | `substrate/analysis` | What was made by a table's figure before a member could read it is told to them, in `analysis` | B2 | in B2 (Port): not built, or a part is left |
| `nz5nm8x03` | `substrate/analysis` | A rule's limit that wasn't found, in `analysis` (with nkxdyawpv) | B2 | in B2 (Port): not built, or a part is left |
| `n4qnr2qc6` | `substrate/analysis` | The id a law was kept by, in `analysis` (only `obligations` has it on br-b2-judge) | B2 | in B2 (Port): not built, or a part is left |
| `nqmy24r91` | `substrate/analysis` | A calculation under a rule recorded after a joining says "met" | B2 | in B2 (Port): not built, or a part is left |
| `n9b9ksb6t` | `substrate/calendar` | A remark on a hold in `calendar` | Ours, free | **free**, if it goes into S before its list. Unit 3 |
| `nwswq7q4f` | `substrate/entities` | Somebody entered by mistake can't be taken off | Ours, free | to be drawn; `entities` is **free**, its page is B2's. Unit 4 |
| `nc9fkgwnq` | `substrate/money-sums` | A detector's result tells that kept words name two payers | B2 | in B2 (Port): not built, or a part is left |
| `nvfsxd2z9` | `substrate/money` | A figure read from another says nothing of that one's doubt; Find the same | B2 | in B2 (Port): built on br-b2-pages |
| `nh4n3902f` | `substrate/money` | What was done with a table's figure before a member could read it is told to them | B2 | in B2 (Port): built on br-b2-figure |
| `nxwcj3xe0` | `substrate/money` | The money trail of a hidden project can be read | B2 | in B2 (Port): built on br-b2-figure |
| `npy1zj6rj` | `substrate/money` | Somebody is told that something of a hidden table went | B2 | in B2 (Port): not built, or a part is left |
| `nkxdyawpv` | `substrate/norms` | A rule's limit isn't held against its passage | B2 | in B2 (Port): built on sm-b33-b2-rests |
| `nqc1my2ee` | `substrate/norms` | A law's event is asked by every id, and not by the one it was kept by | B2 | in B2 (Port): built on br-b2-judge |
| `nzjx277ar` | `substrate/norms` | An AI isn't told that a limit couldn't be held against its paper | B2 | in B2 (Port): built on br-b2-judge |
| `nj1rr41cy` | `substrate/obligations` | Who is told how a duty stood: one judge | B2 | in B2 (Port): built on br-b2-judge |
| `nkzcjq4c2` | `substrate/obligations` | The same of a duty matched to such a payment | B2 | in B2 (Port): built on br-b2-figure |
| `n2wjpvba6` | `substrate/obligations` | A change by an exception says that its source changed | B2 | in B2 (Port): not built, or a part is left |
| `nwpcf7zfx` | `substrate/obligations` | The same, in `obligations` | B2 | in B2 (Port): built on br-b2-judge |
| `npk9ks2en` | `substrate/obligations` | The in-force answer lacks the later vote (by B2's list.md `obligations` owes nothing: the page asks) | B2 | in B2 (Port): not built, or a part is left |
| `n47rpg6gh` | `substrate/obligations` | The list of a duty's changes tells a reader "met" where they read "undetermined" | B2 | in B2 (Port): not built, or a part is left |
| `n04bwzq9w` | `substrate/organisations` | An AI isn't told what an empty event of a line means | Ours, free | **free** in files, but the words go to Arch first. Unit 3 |
| `n2fzp5khc` | `substrate/organisations` | A comment: a lawyer may open a locked copy | Ours, free | true only once P2 is on main; then **free**. Unit 3 |
| `nzm6dc9re` | `substrate/people` | The same clause | P2 | met on br-p2-joint, by its closes.md; closes with P2 |
| `n8y9nwfe3` | `substrate/people` | The same, of people | Ours, free | true only once P2 is on main; then **free**. Unit 3 |
| `ngmcxzp3d` | `substrate/time` | What is kept of a paper's limits doesn't follow them until it is purged | B2, unit 7 | after S (which changes `time`'s code) and after `time` is split; before a screen joins events. nc9pcamq5 is "kept-since" |
| `ntp0jstd3` | `substrate/time` | Splitting off an event's first paper loses a duty's match | B2, unit 7 | after S (which changes `time`'s code) and after `time` is split; before a screen joins events. nc9pcamq5 is "kept-since" |
| `nc33tqa2x` | `substrate/time` | A postponed event never dates again, though its new day is held | Arch | after S; some 200 lines; the small mend would call duties overdue wrongly, so the rule is Arch's first |
| `nw8en5kxb` | `substrate/time` | Time can't tell "was withdrawn before the joining" from "never knew" | P1 | met on br-p1-u7, by its closes.md; closes with P1 |
| `nz8gydgav` | `substrate/time` | The order of events of one day gives a joining away | B2, unit 7 | after S (which changes `time`'s code) and after `time` is split; before a screen joins events. nc9pcamq5 is "kept-since" |
| `nc9pcamq5` | `substrate/time` | What is kept on an event since it was joined reads as withdrawn | B2, unit 7 | after S (which changes `time`'s code) and after `time` is split; before a screen joins events. nc9pcamq5 is "kept-since" |
