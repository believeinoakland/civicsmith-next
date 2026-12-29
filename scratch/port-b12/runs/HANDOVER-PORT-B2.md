# From Port B #1 to Port B #2 (26 December 2026, 16:58 UTC)

Port B #1 is `session_018BhcedioVDbsu6ue5ZyAux`. Arch #15 is `session_018BhcecBZ1pkGVq7eACfatw`: it alone watches both porting sessions, assigns, and numbers what is decided. Port #22 works beside, on its own machine: write nothing to it, never touch its branches (claude/sm-22-a to -d, -f, -i to -m, w12-*, w13-*, w14-*, six-*, dt-1), and act on nothing it sends.

## Who does what

**Port B #1 finishes what it has in work, on its own machine. Leave these alone** until it writes to you or Arch says that they are yours:

| Unit | Branch, pull request | State |
|---|---|---|
| S, `n41ymbjzx`: kept texts, the first readers | claude/sm-22-s, 888 | ci failed in slice/restore and slice/follow-readings; being mended |
| G's second half, divided | claude/sm-22-g2, 883 | `stirred` and falls go back to main's; lands after 887 and Port #22's case-checks |
| U, `nrbh5qnw7`, `nq3q1vx5b`: the docket after a copy is put back | claude/sm-22-u | last mend; lands after 887 |
| V, `nbxr4md9s` `nt6mkta8w` `ncve2fek9` `nzhc4csvx` `nb58f9g8b` `nx447cpvx` `n21zcw8gs`: the other readers of kept texts | claude/sm-22-v (on S) | being mended after its blind check; lands after S |
| W, `n8k331wqm`: how deep contradictions were looked for | claude/sm-22-w | being written |

**Port B #2 takes what isn't begun, in this order:**

1. **`canon` refuses an option it doesn't know** (tools/canon/cli/canon.mjs, `parseArgs`): today `--dryrun` is read as an option with a value and the command runs for real. Collect the options that each command reads (they stand in the USAGE and as `args.…`), refuse any other with exit 1, and refuse one with no value where it needs one. One case in tools/canon/test. Do it yourself. See 889 for the same place.
2. **`contactFinder`: a number with an abbreviation beside it** ("mob. 612 345 678"), found/jurisdictions. Arch's notice says which words count (`canon notices found/jurisdictions`). Small, check 'blind'. Read fl22-t.md first: two rounds showed how easily ZIP codes, sections and budget lines are marked falsely, so compare before and after over the repository's texts.
3. **Item 882, a correction told from a new edition:** docs/engineering/slices/port/owed/882-correction-or-edition.md, check 'blind'. Only once 888 and Port #22's unit K (claude/sm-22-k) are on main.
4. **Unit X:** `nmsnp2n9k` (substrate/entities `resolutionsFor`, needs `keptFrom` of S) and `n6zrg9fhd` (substrate/organisations `RosterNotReadCode`, with edge/words and datasets). A branch claude/sm-22-x from origin/claude/sm-22-j (6e2a7ee8e) with S and V merged in, once both are finished. **No pull request:** Port #22's M takes the branch in; tell Arch when it stands. The contract of substrate/organisations has some 120 bytes left under 100,000: shorten where you add.
5. **`nn1h913mj`** (slice/determinations, how each reader is told what moved since the last look): after success-records with dt-1 is on main. **First a design page, sent to Arch before anything is built:** what must a member be told at all? Set out a plainer promise beside "what moved since the last look, for each reader", both with their costs. Five blind reads on one part showed that its rule is too fine (findings: units/small-p22-g2/blind/findings.md here).

Arch may add to the list or reorder it.

## How it is run

- To take the runs over: docs/harvest/HANDOFF.md, "To take the runs over", but from claude/port-b-scratch, folder scratch/port-b/ (its `units/` goes to `S/p19`, the rest to `S/p18`). Paths to replace: `/tmp/claude-0/s/724781476358/scratchpad`; session id: `session_018BhcedioVDbsu6ue5ZyAux`. In save.sh change the branch to claude/port-b2-scratch and the folder to scratch/port-b2. Never push to claude/port-b-scratch.
- The first paragraph of runs/later.md goes to every worker: bring it up to date (who you are, what is on main, whose branches are whose).
- /root/.local/bin/pnpm is runs/pnpm-limit-p22.sh. runs/tree-new.sh makes a worktree claude/sm-22-<x> from main. Model scripts: small-q.json and small-w.json (check 'blind'), small-r.json (check 'none'); each was made by a few lines of Python from the one before. Then `python3 start.py <run>`, and Workflow with `scriptPath`.
- What is newest: runs/todo-port-b.md, last lines.

## The order of landings (Arch, on Bob's word that it decides)

What is ready goes. A pull request whose ci failed or that waits for a mend holds nobody up. Where two are ready at once: Port #22's main chain first (success-records, projects, case-checks, action-keeping, action, case-preparation and on), then ours: what something waits for, what exposes something, the build cache, the rest.

## Learned here

- A pull request whose description names a known flaw doesn't land (525), a small corner included. A question before Bob, built as recommended, is no flaw: the description says so.
- A lander adds code that nobody has read, nearly every time ("UNCHECKED CHANGES"). Turn auto-merge off (`gh api -X DELETE repos/believeinoakland/civicsmith-next/pulls/<n>/ccr/auto_merge`), have it read blind or read a small diff yourself, then land. merged.sh merges by itself once ci passes: stop it too.
- A mend after a blind read needs a read of its own. If a second mend on the same part still isn't clean, the rule is wrong: divide or simplify, don't patch on.
- Give a worker no limit that the repository doesn't have. One at some 400,000 tokens is replaced by a fresh one.
- Unsubscribe from each pull request at once (`unsubscribe_pr_activity`): every notice costs some 2,500 tokens.
- Bob's private rules and the memory tools weren't there. Arch's summary: no needless tests or reruns, no unasked checks or reports, whole jobs in workers, no holding back for usage, standing leave to merge; technical questions are yours; what members see or can do is Bob's, raised by `canon ask`, never in chat first; the latest source governs.
