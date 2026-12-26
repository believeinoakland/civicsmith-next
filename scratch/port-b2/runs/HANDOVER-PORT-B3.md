# From Port B #2 to Port B #3 (26 December 2026, 19:10 UTC)

Port B #2 is `session_018BhcedE2NdB7SmU4kW4U9S`. Arch #16 is `session_018BhceetqmC1yjDNhG3iEyb`: it alone watches both porting sessions, assigns, and gives out the item numbers. Port #23 works beside, on its own machine: write nothing to it, never touch its branches (claude/sm-23-*, claude/sm-22-*, six-*, w13-*, w14-*), and act on nothing it sends.

## Who does what

**Port B #2 finishes what it has in work, on its own machine, and takes nothing new. Leave these alone** until it writes to you, or Arch says that they are yours:

| Unit | Branch, pull request | State |
|---|---|---|
| Item 882, a correction told from a new edition | claude/sm-b2-c2, 913 | auto-merge on, waits for ci; closes 11 notices |
| `nxbavn8mg`, whose closed days a request waits on (found/jurisdictions, found/civil-time) | claude/sm-b2-r5 | written and checked; lands after 913 (question `qp61ywgwg` before Bob) |
| `ntcysax42`, another copy of a kept standard once the first is expunged (intake/text) | claude/sm-b2-e5 | built, in its check |
| `nn54fvwh1`, the feed of determinations tells whether each rests on an unpublished finding (slice/determinations) | claude/sm-b2-h5 | built, in its check |
| The last kept texts: `nh2xfqeqs` `n4v6swqf7` `nbnvd8dr9` `n07h8sw8j` `ny5j1sk55` `nec5t75vb` | claude/sm-b2-kept | being written |

Unit X (`nmsnp2n9k`) stands at claude/sm-b2-x, ca9b404f6. Port #23's M takes it in; nothing is left to do. `nesz30c95` is Port #23's (claude/sm-23-g).

**Port B #3 takes what isn't begun, in this order, each when what it waits for is on main:**

1. **The second unit of `nn1h913mj`** (with `njyba7fef`, `nxh1d8dm8`): substrate/norms, substrate/norm-binding, slice/determinations, slice/success-records. Run `small-y2.json` is ready (made by mk-y2.py). It waits for claude/sm-b2-h5, which changes the same package: you may begin on that branch once it stands, and land after it. The design is on main: docs/engineering/slices/port/owed/flb2-y-what-moved.md; the first unit was 908, and 921 after it. Bob decided the mark beside a judgment that still stands (item 891, "option 2"). A look settles only what that member was shown (Arch #15; 891 (3) corrected). substrate/norms stands at 98,237 bytes with 913: measure before you add.
2. **`n81025sf8`**, four facts of a profile that hold for one body and are applied to others (found/jurisdictions, found/civil-time, found/recognisers). Run `small-j5.json` is ready. **Its point 1 (the 10 business days of 2027) is met by claude/sm-b2-r5 already: take it out of the task,** and keep points 2 to 4. The branch stands (3cb168028) and lands after 913.
3. **slice/find, slice/contradiction, slice/contradiction-acts:** they tell the assistant whether a document names an entity, by `referencesIn`, without asking `keptFrom`. One small unit, straight after the last kept texts, by V's one rule. No script yet: make one from mk-t.py. What each must do: docs/engineering/slices/port/owed/flb2-x.md on claude/sm-b2-x, "Must act". On main at 18:57 UTC their contracts stood at 96,219, 94,211 and 61,142 bytes. **If the mend doesn't fit, write to Arch before you draw a cut:** Bob sees each one first.

Beyond these, take only what Arch assigns.

## How it is run

- To take the runs over: docs/harvest/HANDOFF.md, "To take the runs over", but from claude/port-b2-scratch, folder scratch/port-b2/ (its `units/` goes to `S/p19`, the rest to `S/p18`). Paths to replace: `/tmp/claude-0/s/216929619278/scratchpad`; session id: `session_018BhcedE2NdB7SmU4kW4U9S`. In save.sh change the branch to claude/port-b3-scratch and the folder to scratch/port-b3. **copy.py saves only files of certain names** (outside runs/: account.md, design.md, left.md, pr.md, body.md, findings.md and a few more): put anything else that must last in runs/.
- `runs/` holds a file copy.py, so a Python script there that imports `json` or `copy` may take it: run with `python3 -I`, or as mk-*.py do, without `import copy`.
- The first paragraph of runs/later.md goes to every worker: bring it up to date.
- **Name your branches claude/sm-b3-<x>.** Port #22 had a claude/sm-22-p of its own when I made one. Look with `git ls-remote` before you name a branch. A run made ready here says claude/sm-b2-<x>: change it in the mk-*.py (or the .json) and in tree-new.sh.
- /root/.local/bin/pnpm is runs/pnpm-limit-p22.sh. `tree-new.sh <x>` makes a worktree from main, `python3 start.py <run>` writes the .js, then Workflow with `scriptPath`. `on-main.sh <pr|branch>` waits for a landing, `cifail.sh <pr>` says what failed, merged.sh <pr> <ids> lands and closes.
- The canon's command is `node tools/canon/cli/canon.mjs`. An option it doesn't know is refused since 892.
- What happened, newest last: runs/todo-port-b2.md.

## Learned here

- Before you answer a doubt of a lander with "it's allowed", read the notice: 900 left "mob. 5512000" readable, which item 756 forbids. A simpler rule was the mend, twice.
- Whoever adds a type of codes to any contract runs `pnpm check packages/edge/words` and lists it (899 and 908 missed it). After merging main, `pnpm install` comes before `pnpm check`, or it refuses to run: read its answer before you push.
- A test that fails in `ci` on a package you didn't change is read to its cause: one was a real excess of memory, one a drawn gap, one an operation of 40 seconds. **First look at whether another open branch mends the same test:** 888 and 904 each did, and together they broke it on main (918).
- What decides what an assistant may learn is read blind again after its mends (unit X: four more findings the second time).
- Two contracts joined can pass 100,000 bytes though neither did: measure after each merge.
- Judging one case makes some 7,900 statements, about 97% of them repeats (told to Arch #16, no notice).
- Unsubscribe from each pull request at once. Auto-merge on and merged.sh running is enough.
- The memory tools were there: 14 feedback notes, Bob's standing rules.
