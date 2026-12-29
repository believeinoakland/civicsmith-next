# left: w10-docket-users

Built, checked, merged with origin/main (87e427662), committed and pushed on claude/w10-docket-users. No pull request is open: it waits for the canon fold docs/canon-index/population/rulings/fold-529-w10-docket-1-inbox-WAITS.json.

What the next worker does, once `canon find slice/docket-inbox` prints a package entry titled with that name:

1. In /home/user/w10-docket-users: `git fetch origin`; merge origin/main in; `pnpm install`. Of slice/docket, ui/published, app/plane run by `pnpm check` only what main changed too since 87e427662. If `packages/slice/docket/test/workers/world.ts`, `editions.ts` or `keys.ts` conflict, carry main's change to `tools/world-docket/src/` (beneath.ts, cases.ts).
2. `canon package-keys packages/slice/docket-inbox`; then `canon package-keys --check --since origin/main` (today it says only that the new package has no entry); write what it names; commit; push.
3. `canon merged --dry-run`: today it prints "can't be read, and names no package" of the page's one line under "Must act", since the canon doesn't know slice/docket-inbox yet. After the fold it must print no notice.
4. `canon notices --below slice/docket-inbox,slice/docket,ui/published,app/plane`: refused today for want of the entry; without the new package, from main's checkout, it named 55, all read, listed below. Read any that is new.
5. Look at the open pull requests once more for the same files (today only 405, 407 and 410, open on purpose).
6. Open the pull request with the title and the text below, unsubscribe the session from it, and stop there: no merge, no auto-merge.

## Title

slice/docket-inbox has its start, ui/published takes its two items there, and one starter holds what stands beneath the docket

## Description

The first of the two jobs of the docket's split (`docs/engineering/slices/port/owed/w10-docket-contracts.md`, "In what order", 1): the docket's one user and its own test world are brought into step before any of its new code stands. No promise and no screen changes.

- **`slice/docket-inbox`**, new: its declaration, its readings, which name no table yet, and `startDocketInbox`, which is given the docket's handle and answers it as its own. It passes on the 25 items of its paper that today's docket has. Its head and `CLAUDE.md` say what is so now and what isn't promised yet.
- **`ui/published`** takes `docketDoor` and `sendToDocket` from it.
- **`app/plane`** starts it after the docket, and has it in its lists of packages and of readings.
- **`tools/world-docket`**, new: `startBeneathDocket` starts everything beneath the docket by the starters of the families, and none of the three pieces, with the callers, the owners' keys, documents, questions, senders from outside, and a published case. It stands in `pnpm-workspace.yaml`, `biome.json` and the pattern of `ci.yml`.
- **`slice/docket`**: its tests' world is that starter with the docket started over it, forty lines where there were 1,138. No case is changed, dropped or moved.
- **`edge/words`** names the new package among its `devDependencies`, one line, as its own test asks of every package.

**Checked:** `pnpm check` of `slice/docket-inbox`, `slice/docket`, `ui/published` and `app/plane`, each once; of `edge/words` once, since a new contract carries types of codes; Biome on what changed. `slice/docket-inbox` has no test: it passes items on, and `app/plane`'s `names.test.ts` holds that a package with a start is started. `tools/world-docket` is proved by the docket's own cases.

**Contract changes, and who must act:** `slice/docket-inbox` is new: nobody. No item of another contract changes.

**Decisions, as the text of a harvest map §6 item:**

> (a session, under Bob's delegation, items 208 and 243; the plan is Bob's, items 525, 528 to 530) The docket's users before its code. `slice/docket-inbox` is started and passes on the 25 items of its paper that `slice/docket` has today; its handle is the docket's own until the code lands. Its start asks for all that its paper names but the holds on work and items, since a kind is bound to the package whose op receives it or which makes it, and that is still the docket; so it refuses nothing, and `RegistrationRefused` isn't in its contract yet. `DOCKET_ITEMS` is passed on whole, the docket's five other kinds with it: the tradeoff is a name that means more than it will, against a user who would have to change at the landing; its contract says so. `tools/world-docket` holds the whole world beneath the docket as one call, where the starters before it hold one family each: the pieces need nearly all of it, and the tradeoff is that a piece's tests start packages it doesn't use. It gives what the three papers' starts name, by those names (`publicDocket`, `renditions`), so the landing changes no world for a name. What files, signs, places and looks into tables stays in `slice/docket`'s tests, being the docket's own. A piece's `devDependencies` name what its own test files import and no more: the starter's imports are found from its own folder, against the README's older advice to list all of them, which holds for `tools/world`.

**Left open:** what the landing does is listed by name in `docs/engineering/slices/port/owed/w10-docket-users.md`. Nothing is asked of Bob.

**Known faults:** none that this change makes or touches.

**Notices it lands past,** by item 533, each on what this branch doesn't touch. On `slice/docket`, all for its landing, since only its tests' world changes here: n0hpsbvde, n94a77hjq, nyfgf1s8y, ng4reptpa, nc2c5ew9c, nw64wzkr0, ng4vytzhb, n74nm8zmk, nrfdfpwrn, n5e0wt0r1, naw8jef0m, ng6t9m0y6, nv5nq3h98, n5cqa3wqb, nab5ntm9r, ne7b6y98g, nj9dh2yzk, nmkxs8sep, nc11kfe82, ngn8kckds, nk6kedcxf, ntsgh90b4, nvctm8q8h, n6qvcnjc7. On `ui/published`, how an edition an order reached is shown, and no screen changes here: n91sf3k3j, naqx7sfjv. On packages that are only used, whose code isn't changed: `kernel/work` n2xa5vkyr; `slice/contradiction` n0febwv3y, np4yqcjs2, n8r6sp0a0; `slice/inquiry` nsebscrpg, nh6bnf90p, nc31fb0qs, n67v3w6ae, np5jffa8d; `slice/publication` n2vk7fsz0, njm2e91yz, n7h0qgxn4; `slice/case-document` nacsc5zn1, npm2gc6pc; `slice/case-facts` njmxs004w, nce1g47p3; `slice/case-judging` ntq7z3j2m; `substrate/entities` nxztk9rnq; `slice/public-read` njxj772mg, nacj7yq2f; `slice/case-drafts` ny036h6wr, n4wt9zenx, nk27zmq85; `slice/export` n3f7kadte, ng9whkjat, nmdz5sztv; `slice/operations` naj2pg6qt; `slice/restore` n049b2t3n, neqnpx95g.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

# Update

The fold is on main, main is merged in, the key list is written, and pull request 684 is open with the text of body.md (it governs over the description above). Left: `ci`, and the merge by the workflow.
