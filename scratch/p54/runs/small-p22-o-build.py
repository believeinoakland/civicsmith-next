# small-p22-o: goes on from unit B, on its branch: the readings of an office, and what changed of a norm
import json
S='/tmp/claude-0/s/176718746820/scratchpad'
d=json.load(open(f'{S}/p18/runs/small-p22-b.json')); u=d['chains'][0][0]
for k in ('make','base'): u.pop(k,None)
h=open('/dev/null')
import subprocess
b=subprocess.check_output(['git','-C','/home/user/sm-22-b','rev-parse','--short','HEAD'],text=True).strip()
u.update({'from':'build','short':'fl22-o','dir':'packages/substrate/organisations','npm':'@civicsmith/substrate-organisations','owed':'substrate/(organisations|norms)`|slice/determinations`',
 'name':'an office tells how it was read, in order, and a norm which of its relations changed','mode':'two flaws mended in finished packages, with their one user',
 'title':'A breach stands while its office and its norm read as they did, and falls only where a reading changed',
 'read':f'{S}/p19/small-p22-b/fl22-b/left.md whole, and account.md beside it; the notices `n3bnaecag` (`canon notices substrate/organisations`) and `nhekq2s1j` (`canon notices substrate/norms`) whole; {S}/p19/small-p22-b/fl22-b/check/pkg/test/workers/probe.cases.ts (p1, p2, p4); docs/engineering/slices/port/owed/fl22-b.md; the entries `e2accy`, `4v8k5m`, `p8gvwb`',
 'task':f'''(Technical, decided by the session, items 208 and 243.) The branch is unit B's, finished at {b}, whose blind check found that two of its mends need the packages beneath. First merge origin/main in, once, and say so. Then the design in a few lines, design.md, against the whole contracts.
(1) substrate/organisations: a read, at once and applying no sight, of every office that was read in an office's place, in order, an entry only where an act made it read otherwise. It takes the place of `officeActsMark`, which only slice/determinations uses, if that one has no use left: then it goes, which also makes room, for the contract stands at some 97,168 bytes and stays under 97,500. What `n3bnaecag` says besides of an expunged document isn't yours: it is unit J's, and the notice stays open.
(2) substrate/norms: `NormChanged` says of a relation which set it is of and its kind, so that a citation counts as no change of a norm's force (`nhekq2s1j`).
(3) slice/determinations takes both up, by left.md's list; its contract stays under 90,000 bytes by saying things once, no promise lost. The cases that left.md names.
Three packages change, and what must to compile. Run `pnpm check` on these three; type-check their users.''',
 'probes':f'**What this unit changed is `git log --first-parent --no-merges {b}..HEAD`; the rest of the branch was checked before and is not yours.** An office confirmed first, corrected and put back, corrected twice to different offices, corrected to one that is only confirmed and to one that is itself corrected later; a loop of corrections; a citation, an incorporation, a repeal and its taking back of a norm between two looks; a copy put back; whether any new answer reaches a member',
})
u['notes']=u.get('notes','').replace('`n0cd7hk4d` and `nehfdky7q` are this unit\'s','`nhekq2s1j` and the office part of `n3bnaecag` are this unit\'s')
u['land']=u['land'].replace('the notices `n0cd7hk4d` and `nehfdky7q` as met if they are met whole','the notices `n0cd7hk4d`, `nehfdky7q` and `nhekq2s1j` as met if they are met whole (`n3bnaecag` stays open for its other part)')
d['scratch']=f'{S}/p19/small-p22-o'
json.dump(d,open(f'{S}/p18/runs/small-p22-o.json','w'),indent=1)
