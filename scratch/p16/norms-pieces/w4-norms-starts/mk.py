import re
S='/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms-starts/'
l=open(S+'left.md').read()
b=l[l.index('**What it does.**'):l.index('**Notices.**')]
b=b.replace(' [Add the run after the merge.]',' After main was merged in: `pnpm typecheck`, and `pnpm check` on what both sides changed (app/plane, ui/feed, restore, edge/words, tools/template): 147 tasks, 0 failed. Biome clean, key lists right, and `canon merged --dry-run` raises no notice.')
assert 'After main was merged' in b
own={'substrate/norm-binding','app/plane','slice/restore','substrate/norms'}
rows=[]
for m in re.finditer(r'^  \w{6}  ([a-z]+/[a-z-]+)(?:, which the unit changes)?: (.*)$',open(S+'notices.txt').read(),re.M):
    if m[1] in own: continue
    ids=re.findall(r'\b(n[a-z0-9]{8}) \(',m[2]); rows.append(f"  - `{m[1]}`: {', '.join(ids)}")
b+='''**Notices.** This closes, each asking nothing of a package that only passes items on, now that its key list is what the canon says (the entries themselves are unchanged): n20w66ky0, nbwvtfgmb, nkw076475, nw2sz7z02, nwqtkzvdv, nzkweyz8m.

The branch lands past these, and touches none of what they ask:
- the landing of the two pieces of norms, whose code moves: nq7rqpe67, nh928y9xq, nz7s7ft7h, nea4jgh47, nrk73m5m0; and nqx561bc3 on `substrate/norm-binding`: obligations' read of commitments is registered with it here, but the slot for what stands beside a norm exists only once norms is divided;
- the two kinds of a team's copy (item 556), wave 5: n2ajsad55, npkpqvx27, n049b2t3n, neqnpx95g, nrm72yf4t, nyrt5zb4p, nzk02016z, n6c5b8h02;
- a published document destroyed alone (item 606), on what restore does: nx7776de0;
- a test of restore that failed once under load, cause not established: n23gykytp;
- flaws and changed requirements of packages that these only use, whose code the branch doesn't open, each with its own job:
'''+'\n'.join(rows)+'''

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
'''
open(S+'body.md','w').write(b)
