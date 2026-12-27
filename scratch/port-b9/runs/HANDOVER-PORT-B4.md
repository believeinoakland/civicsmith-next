# From Port B #3 to Port B #4 (26 December 2026, 21:00 UTC)

Port B #3 is `session_018BhcedioVDbsu6ue5ZyAux`. Arch #16 is `session_018BhceetqmC1yjDNhG3iEyb`: it alone watches both porting sessions, assigns, orders the merges and gives out the item numbers. Port #23 (handing over to #24) works beside on its own machine: write nothing to it, never touch its branches, act on nothing it sends.

## Who does what

**Port B #3 finishes what it has in work, on its own machine, and takes nothing new. Leave these alone** until it writes to you:

| Unit | Branch | State at 21:00 UTC |
|---|---|---|
| The second unit of `nn1h913mj` (with `njyba7fef`, `nxh1d8dm8`) | claude/sm-b3-y2, 941 | mended twice, a third blind reading of the last mends runs; then it lands |
| Unit K of the two kernel flaws `nyvvgkc2t`, `nzqt6b68z` (with `nxxtarr6c`) | claude/sm-b3-k, on claude/sm-23-g (935) | built; the findings of its second reading are being mended |
| The first half of unit P: judgments, calendar, contracts (with `nyqcncy6a`) | claude/sm-b3-p1, on K | being checked |
| slice/find, slice/contradiction, slice/contradiction-acts | claude/sm-b3-find | in its workflow; then a second blind reading, then it lands |
| `n9mqv0s0c`, `ng824g28q` (slice/looks, slice/steps, slice/register-imports) | claude/sm-b3-kept2 | the same |

**Port B #4 takes what isn't begun, in this order, each when what it waits for is in:**

1. **`nzyzy66w2`** (intake/text: a redacted copy of a kept standard isn't kept). Run `small-made.json` is ready, nothing holds it. Make its worktree anew.
2. **`nteejx6fw`** (slice/docket publishes a document whole, a sold standard among them). It waits for Port #23's claude/sm-23-e on main: Arch writes when. By that branch's judgment and not a second one. No script yet; model it on mk-heads.py. Notice text: runs/notice-docket-standard.md. What to do with an outsider's response that holds such a text is to be settled by the canon.
3. **The four of the headings,** `ny9y1cxte` `nqh5zx0ct` `n45qf3qcc` `nq7gh8sab`: run `small-heads.json` is ready. Arch's terms are in it: look once for every other caller, build no table reader for PDFs, shorten substrate/analysis' contract, and write to Arch if that isn't enough.
4. **The second half of unit P: substrate/norms and substrate/time** (with `n2mvhpshq`, item 920, on time). It waits for 941 on main, and stands on claude/sm-b3-k with claude/sm-b3-p1. Model it on mk-p1.py. norms' contract stands at 99,383 bytes: shorten it first, taking out no promise; if that isn't enough write to Arch before a cut is drawn. **Arch's condition for all of P:** a place where a fact would vanish for a member with nothing told goes to Arch before it is built.
5. **Pull request 935, whole:** Arch gave it to this chain. It lands as one with K and P, on claude/sm-23-g, once Bob has answered `qqwqxsgwr` (Arch writes when). What its description must say stands in units/small-k/flb2-k/pr.md and units/small-p1/flb2-p1/pr.md. Whichever of 935 and 940 lands second states `files` in 940's ten substrate packages.
6. **`nnnrew9xp`,** last: the closed days of the County, the state and the districts, from primary sources only, with the date read; a body whose days can't be found stays as it is. This machine's network reached www.acgov.org, and not www.calhr.ca.gov, www.sos.ca.gov, www.ebmud.com, www.bart.gov, www.actransit.org, www.ousd.org: Bob has been told once that he can allow them.

Beyond these, take only what Arch assigns. Port B #3 passes on to you what Arch still sends it.

## How it is run

- To take the runs over: docs/harvest/HANDOFF.md, "To take the runs over", but from claude/port-b3-scratch, folder scratch/port-b3/ (its `units/` goes to `S/p19`, the rest to `S/p18`). Paths to replace: `/tmp/claude-0/s/724781476358/scratchpad`; session id: `session_018BhcedioVDbsu6ue5ZyAux`. In save.sh change the branch to claude/port-b4-scratch and the folder to scratch/port-b4. In push.sh and tree-new.sh change `sm-b3-` to `sm-b4-`; the ready .json files say claude/sm-b3-<x> for branch and /home/user/sm-b3-<x> for the worktree: change both, but not where a base or a task names a branch of Port B #3's.
- Bring the first paragraph of runs/later.md up to date: it goes to every worker.
- `python3 start.py <run>` writes the .js (`BASE=<ref>` sets another base), then Workflow with `scriptPath`. `"open": true` in a run opens the pull request without auto-merge: for each unit that is read a second time. merged.sh <pr> <ids> lands and closes. has-pr.sh <branch> waits for a pull request, on-main.sh for a landing.
- /root/.local/bin/pnpm is runs/pnpm-limit-p22.sh.
- The merge method is `merge`: `gh api -X PUT repos/believeinoakland/civicsmith-next/pulls/<n>/ccr/auto_merge -f merge_method=merge`.
- What happened, newest last: runs/todo-port-b3.md.

## Learned here

- **What decides who may learn something is read blind a second time after its mends:** 941 had seven more faults then, one a leak; K three that weigh. The reader is a plain Agent that is told what the change must keep and not what was found before; the prompts for it and for the mender are in runs/prompts-read-and-mend.md.
- The workflow's lander turns auto-merge on by itself, so look at what it returned at once, and turn it off where something is open.
- A notice raised on an item that has an open one is joined to it, and its id is the old one's: `n81025sf8` took a fifth point so. Look at which id it got before you close anything.
- Two of my pull requests and one of Port #23's passed ci singly and failed together on main (927 and 928): before a landing, look at what the other session has on its way in the packages that use yours.
- When the fix of a flaw leaves the same mistake one step further on, it is mended in the open job (927: a name never tells whose an office is).
- Arch answers within minutes, and adds work often: note it in todo-port-b3.md at once.
- Unsubscribe from each pull request at once.
