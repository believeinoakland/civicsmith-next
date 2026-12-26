import json,sys
S='/tmp/claude-0/s/053059964164/scratchpad/p18'
which=sys.argv[1]
src={'norms':'p15-w4b','ai':'p15-ai'}[which]
raw=open(f'{S}/p15x/runs/{src}.json').read()
raw=raw.replace('/tmp/claude-0/s/818204523521/scratchpad',S).replace('session_01RAN5emDHMLoJeBT5yxNYfq','session_01RAN5ejo7mHJp7qf4ztwgAs')
d=json.loads(raw)
def sub(u,k,a,b):
    assert u[k].count(a)==1,(u['short'],k,u[k].count(a),a[:70])
    u[k]=u[k].replace(a,b)
def cut(u,k,a,z,b):
    i=u[k].index(a); j=u[k].index(z,i); assert u[k].count(a)==1; u[k]=u[k][:i]+b+u[k][j:]
FAST=' Make slow commands finish sooner: run independent checks side by side in one call where this doesn\'t overload the machine (four processors, up to eight workers), and never skip a check you would otherwise make.'
RUNS="What is on main: every pull request up to 532 but the held ones, so all of wave 2, and of wave 3 all but the code of intake/member-sign-ins, of slice/ai-use and what stays in intake/fetch. What runs now: Port #15 still lands two units: claude/p14-subjects-3 (pull request 533: ui/subjects, ui/shell, edge/words, and small mends in substrate/norms and substrate/money) and claude/w3-member-sign-ins (intake/fetch, intake/member-sign-ins, app/plane, edge/words, tools/world and the test worlds of some 17 packages, slice/restore's among them): leave both branches alone. Port #16, which runs this unit, has beside it: the contracts of norms on paper, the use of AI accounts (slice/ai-accounts, slice/ai-use), intake/captured-files, the first piece of organisations, and the day that an order states (found/civil-time, substrate/calendar, substrate/obligations): change none of those that isn't yours."
HELD=" Until both claude/p14-subjects-3 and claude/w3-member-sign-ins are on main, no unit that changes app/plane, edge/words, tools/world or ui/subjects lands, though it may be written."
SUITE=('run one test command at a time','run one suite of tests (`pnpm check`) at a time')
if which=='norms':
    u=d['chains'][0][0]
    cut(u,'notes',"(1) Wave 2's packages have landed","(2) No fault is written",
      "(1) "+RUNS+" The contracts on main are the ones to go by. Where the code of a package hasn't landed, its paper in docs/engineering/slices/splits/contracts/ says what it will promise, and you write to the paper."+HELD+" This unit changes none of these and lands freely. ")
    sub(u,'notes',*SUITE)
    sub(u,'notes','The pages docs/engineering','No notice holds these documents back. Open on substrate/norms are three flaws: `nq7rqpe67` (BindingBasis), which the task has you mend on paper, and `nfnfy1061` (recordKnownThrough) and `nr1596svw` (acceptNormsProposal), which pull request 533 mends on main and closes: the papers carry its words. The pages docs/engineering')
    sub(u,'read','docs/engineering/slices/splits/contracts/substrate-calendar.ts, `registerInForceResolver`','`registerInForceResolver` of packages/substrate/calendar/contract.ts (`canon item`)')
    sub(u,'read','docs/engineering/slices/port/owed/w3-time-contracts.md, its lines on substrate/norms, and w2-passages.md, its line on `NewerDocument`','docs/engineering/slices/port/owed/w3-time-contracts.md and w3-calendar-users.md, their lines on substrate/norms, and, on main or on the branch claude/p14-subjects-3, p14-subjects-3.md, likewise')
    cut(u,'task','(it merged without a conflict',', whole. Main\'s is',"(it merged without a conflict on 25 December, with main's as pull request 533 leaves it: 101,471 bytes, 162 items, all of them in the drawing)")
    cut(u,'task',"Main's is still changed by","; and docs/engineering/slices/splits/norms.md","Main's is still changed by pull request 533 (branch claude/p14-subjects-3): `NormRead` gets `knownThrough`, and the comments of `NormRead`, `readNorm` and `acceptNormsProposal` say more. If it isn't on main when you start, take `git show origin/claude/p14-subjects-3:packages/substrate/norms/contract.ts > main.ts` in place of main's, so that the papers carry those words; and look once more, before you finish, at what main then has")
    cut(u,'task','- w3-time-contracts.md, and the notice `npxntfkp0`','- OWED.md, "Substrate"',
      "- What pull request 523 has already done on main, and the papers keep: `startNorms` no longer registers the read of what was in force, the composition root registers `inForceResolver` with substrate/calendar, and `PassageStanding` names kernel/passages for `NewerDocument` (its notices `npxntfkp0` and `nxtzhs39f` are closed). Look for the like of the last in the other comments, since what is held, seen and citable of a passage has moved to kernel/passages.\n- What pull request 533 adds (`nfnfy1061`, `nr1596svw`): the days a rule was recorded as known in force, in `NormRead`, and what `declaration` carries in `acceptNormsProposal`. Both go up to norm-binding with `readNorm` and the proposals, while `KnownThrough` and its table are norms': name the promise of norms by which binding reads them, each day left out whose source the caller may not see.\n")
    sub(u,'task','- The notice `nrgrj7w51` (`j69h1r`, item 556):','- `j69h1r` as item 556 has it (its notice on this package is closed):')
    sub(u,'task','see whether `portionsOf` spares slice/following it, as the drawing has it.','see whether `portionsOf` spares slice/following it, as the drawing has it. The drawing is older than the imports: ui/subjects, with pull request 533, uses both packages too, so list the users again from main and that branch.')
elif which=='ai':
    c=[c for c in d['chains'] if c[-1]['short']=='w3-ai-use'][0][-2:]
    d['chains']=[c]
    for u in c:
        cut(u,'notes','(1) Units of wave 2 may still run','(2) No fault is written',"(1) "+RUNS+HELD+(
          " This unit changes slice/ai-accounts alone, so neither holds it back. " if u['short']=='w3-ai-use-cut' else " This unit changes app/plane, edge/words and slice/restore's test, so it is written now and lands after both; the landing notes say how that is seen. "))
        sub(u,'notes',*SUITE)
        cut(u,'notes','If docs/engineering/slices/splits/contracts/slice-ai-','The page docs/engineering',"Both papers, docs/engineering/slices/splits/contracts/slice-ai-accounts.ts and slice-ai-use.ts, are on main. Where main's contract of slice/ai-accounts says something newer than its paper, in what isn't the use of accounts, main's words hold. ")
        sub(u,'notes','(or OWED.md, once taken in there) is called "the contracts\' page" here','(or OWED.md, once taken in there) is called "the contracts\' page" here, and docs/engineering/slices/port/owed/w3-ai-accounts.md, "Owes", adds which words of the paper wait for slice/ai-use\'s code')
        i=u['notes'].index('Lines of slice/ai-accounts that still come from the compacted builder'); j=u['notes'].index("Its contract's lines were read again")
        u['notes']=u['notes'][:i]+"The last lines of the compacted builder of pull request 279 in the code and tests of slice/ai-accounts have been written anew already, by pull requests 509 and 522, whose writers found them by comparing with merge 34eda6b9 (the clone is shallow, so `git blame` can't tell); they left braces and two import names. If you come on another in what you move, write it anew from the contract. "+u['notes'][j:]
        u['notes']+=" The writer of pull request 522 did not read whole what goes to slice/ai-use (calls, choose, explore, estimates, attention, totals, days, money, most of limits, and their tests): whoever moves it does."
        sub(u,'land','Before the pull request is opened, and again',"Notices as they stood on 25 December: `n686j81az` (`yq0xme`) on slice/ai-use asks for just what w3-ai-use does, which meets and closes it"+("" if u['short']=='w3-ai-use' else ", not this unit")+"; `nth26ce81` (`j69h1r`, how a source's tables travel) on kernel/store asks nothing of the AI accounts, which keep no source's table."+(" Those on slice/restore, app/plane, slice/export and kernel/provenance under `j69h1r`, `v0y95w`, `xvmk0h`, `m99y27`, `j3d8gp` and `rv86d1` are item 556's, the two kinds of a team's copy, a job of its own." if u['short']=='w3-ai-use' else "")+" Before the pull request is opened, and again")
    a,b=c
    a['make']=True; a['base']='origin/main'; a.pop('after',None); b.pop('after',None)
    cut(b,'land','Unless the branch claude/w2-members has merged','Before the pull request is opened',"") if False else None
    i=b['land'].index('Unless the branch claude/w2-members'); j=b['land'].index('Notices as they stood')
    b['land']=b['land'][:i]+"Whatever step b shows, this unit lands only once Port #15's two units are on main, claude/p14-subjects-3 (pull request 533) and claude/w3-member-sign-ins, since both change edge/words, and the second app/plane and slice/restore's test too. For each ask `gh api \"repos/believeinoakland/civicsmith-next/pulls?head=believeinoakland:<branch>&state=all\" --jq '.[] | [.number, .merged_at]'`. If either has no merged pull request, one not yet opened included, write left.md, push the branch, and return \"WAITS TO LAND: \" naming claude/p14-subjects-3 and claude/w3-member-sign-ins, whichever isn't merged. "+b['land'][j:]
    d['plan']=d['plan'].replace(': the families',": what is left of the family of slice/ai-accounts, of the families",1)
for ch in d['chains']:
    for u in ch: u['notes']=u['notes'].rstrip()+FAST
json.dump(d,open(f'{S}/runs/{which}.json','w'),ensure_ascii=False,indent=1)
