import re,sys
S=sys.argv[1]
ids=[l.strip() for l in open(S+'/ids')]
kind={}
for l in open(S+'/full.txt'):
    m=re.match(r'(n[0-9a-z]{8})  (\w+)  (\S+)',l)
    if m: kind[m[1]]=(m[2],m[3])
req={'team':[], 'order':[], 'other':[], 'flaw':[], 'contract':[],'org':[],'load':[],'cont':[],'dock':[]}
copy={'j69h1r','v0y95w','xvmk0h','m99y27','jgdprv','j3d8gp','rv86d1','pg8wrt','5871np','r8305x','cvdzrd'}
order={'t5w5rx','xxcn1b','7g44pt','wp95fe','9gnsh8'}
dock={'k8jkfx','qvby4n','39yen6','37xj01','71d1gb','eft97f'}
cont={'c3bj1m','8fe7av'}
org={'ry51qt','f85s4t','96be7r','h98657','pkvndx','m3dd1t'}
for i in ids:
    if i=='n5maxxv4s': continue
    k,w=kind.get(i,('?','?'))
    g='load' if w=='56px7a' else 'contract' if k=='contract' else 'flaw' if k=='flaw' else 'team' if w in copy else 'order' if w in order else 'dock' if w in dock else 'cont' if w in cont else 'org' if w in org else 'other'
    req[g].append(i)
f=lambda g:', '.join('`%s`'%x for x in req[g])
assert not [i for i in ids if i not in kind], 'unread'
print(open(S+'/body-head.md').read().rstrip()+'\n')
print('- The two kinds of a team\'s copy (item 556), not built yet; the seven tables here never leave the team in either kind: '+f('team')+'.')
print('- What a court order or an unlawful document reaches (item 559), in packages of which at most a test world changes here: '+f('order')+'.')
print('- The docket\'s entries, written anew in wave 10; only its test world changes here: '+f('dock')+', '+f('contract')+'.')
print('- How a link\'s version is shown (item 558), in capture, following and operations; only their test worlds change here: '+f('cont')+'.')
print('- The entries divided for organisations\' family (#521), a package this branch doesn\'t change: '+f('org')+'.')
print('- Tests that fail on a loaded machine, in `intake/file-safety` and `slice/restore`; one line of their test worlds changes here: '+f('load')+'.')
print('- Known flaws of code this branch doesn\'t change, each with its wave: '+f('flaw')+'.')
if req['other']: print('- What a stage of the calendar states, in `substrate/time`, which this branch does not change: '+f('other')+'.')
print('\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq')
