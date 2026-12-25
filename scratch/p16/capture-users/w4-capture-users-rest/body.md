`slice/case-drafts`, `slice/steps` and the whole world of `slice/restore`'s tests take the handles of `intake/gathering`, `intake/review` and `intake/withholding`: the last users of capture's pieces, so that the landing of capture's new code needn't touch their starts (harvest map §6 items 525, 528 to 530; `splits/ORDER.md`, wave 4). It changes no promise.

**What it does**

- `slice/case-drafts` takes `withholding` in place of `capturing`, for `documentsGone`, and its declaration names `intake/withholding` in place of `intake/capture`, of which it calls nothing.
- `slice/steps` loses `capturing`, which nothing read. It calls `heldAt` of `intake/review` as an op, through `kernel/ops`, so it gets no `reviewing` either, and its declaration names `intake/review` beside `intake/capture`.
- The worlds of both start capture by `startCaptureFamily` of `tools/world-capture`, and give every package they start the right handle.
- The whole world of `slice/restore` starts the family by the starter too, and takes its readings and rebuilds from the lists beside it; `companionOf` and `digestsOf` are given `reviewing`. No case is added, dropped or weakened.
- `app/plane` gives case drafts `withholding`, and steps no handle of capture's.
- In `slice/assistant`'s contract one comment names `intake/gathering` for `requestsEnded`.
- The page of this unit lists, package by package, what the landing of capture's code still has to change outside the pieces, `app/plane`, `tools/world` and `tools/world-capture`.

**What the look over the whole repository found**

- Outside `intake/capture` only `app/plane` and `tools/world-capture` call `startCapture`.
- Every call of the 48 functions of the four that take a handle was matched to the package its function is imported from by the papers: none has another's.
- The one start with code that kept a handle it didn't use was that of `slice/steps`. `slice/assistant`, `case-preparation`, `projects` and `understanding` give `capturing` in contracts that have no code yet: whoever writes the code takes what it calls, as the page says.
- `ui/feed`'s world only starts the family, and gives no function a handle: nothing to change.

**How it was checked**

`pnpm check` of the four packages whose code or tests change (`slice/case-drafts`, `slice/steps`, `slice/restore`, `app/plane`), the last three each again after the merge of `main` that touched it (585, 589, 590). All pass. `slice/assistant` was type-checked. `ci` runs the rest.

What `main` brought to the same worlds stands beside this: the starters of wave 5's families (590), to which steps' world now gives capture's own handles, as `w5-users-rest.md` asks; and each package bound in a stretch of storage work of its own in restore's whole world (589), the four of the family too.

**Contract changes, and who must act**

- `slice/case-drafts` `CaseDraftsStart`, `slice/steps` `StepsStart`: none, since the composition root and their own worlds start them, and all are in step.
- Every other changed item (`draftsResting`, `restingReader`, `AssistantConsumer`): none; only the package that a comment names has changed.

`canon merged --dry-run`: the merge would raise no contract notice.

**For harvest map §6**

> The users of capture's pieces, last part (this pull request; the session, technical). `slice/case-drafts` takes the handle of withholding, and the worlds of `slice/case-drafts`, `slice/steps` and `slice/restore` the starter of the family. (a) `slice/steps` gets no `reviewing`, though the contracts' page and the plan of this unit list it: it calls of review only `heldAt`, an op, through `kernel/ops`, as was decided for `intake/sources` in 577 and `slice/contradiction` in 583. Its declaration names `intake/review`, and `intake/capture` until that one's code lands, since the op is declared there. *Reading:* the rule that a start has a handle only where a function takes it goes before the list. Tradeoff: if steps later calls a function of review, it gets the handle then, with a line in `app/plane` and in its world. (b) In `slice/restore` the lists of the whole case that name the packages which rebuild, and the tables whose rows differ after a copy is put back, stay written out, and the landing changes them. Tradeoff: one file more in that pull request; were they taken from the family, the case would no longer say what it expects. (c) The four contracts without code that give `capturing` stay as they are: which handles each needs is seen when its code is written.

**Left open**

Nothing of this unit. What waits for capture's code stands in the page.

**Notices it lands past** (item 533), none of which a handle in a start, a test's world or that comment touches:

- `slice/case-drafts`: `ndgrh5hw6`, `np65r1p8t`, `ny036h6wr`, `nhaf189te`, `n85qy7cwj`, changed requirements that its own job in wave 9 meets.
- `slice/steps`: `nddaazns5`, item 556's two kinds of a team's copy.
- `slice/restore`: `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`, item 556; `n4spg3m3e`, a flaw of what administrators are shown, in its code, where this branch changes its tests alone.
- `slice/assistant`, of which one comment changes and which has no code: `nkvnce66w`, `nc8yv90eh`, `ndqvncn7g`, `n62nveayj`, `n6ymnv4nf`, `nzmj9vjs0`, `nny38n1pz`, `n6pdrxsvh`, `ntgwkbxrk`, for its own job.
- The rest are on packages that this branch only uses: `intake/capture` `nee07ts06`, `n9n5sk9q0`, `n37hemscx`, which its new code meets; `intake/sources` `n4hm1vaqs`; `intake/fetch` `nbcbp264x`, `n72edy8ab`; `kernel/store` `n1stn6078`; `kernel/provenance` `nc81j0dzq`, `nzc2vycb5`; `slice/case-document` `nacsc5zn1`, `npm2gc6pc`; `slice/case-facts` `njmxs004w`; `slice/case-judging` `ntq7z3j2m`; `slice/inquiry` `nwn652cc4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `n67v3w6ae`, `ne355a6s9`, `nnc7r9c5w`; `slice/public-read` `njxj772mg`, `nacj7yq2f`; `slice/publication` `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`; `slice/content` `nc9mbjwqb`; `slice/looks` `njkw330j4`; `slice/export` `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`, `nbh0zp46d`; `slice/contradiction` `np4yqcjs2`; `slice/operations` `naj2pg6qt`, `nmf4hxn43`, `nmwjpwrxa`; `slice/registers` `nnzb0y2g2`; `substrate/entities` `nxztk9rnq`; `substrate/analysis` `na2d546sp`; `found/calc` `nyx6sqxfa`.

No question for Bob, and no known fault of this branch.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
