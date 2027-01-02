# joinx.py <out> <title> <intro file> <unit>=<heading> ... : joins the units' pr.md into p19/b14-<out>/pr.md, and into ids.txt the ids of closing.txt (or ids.txt)
import re,os,sys
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'; foot="🤖 Generated with [Claude Code]"
out,title,intro,*parts=sys.argv[1:]
t=f"# {title}\n\n{open(intro).read().strip()}\n"; ids=[]
for p in parts:
    u,h=p.split('=',1); b=open(S+u+'/pr.md').read().split(foot)[0].rstrip()
    if b.startswith('#'): b=b.split('\n',1)[1]
    t+=f"\n# {h}\n"+re.sub(r'(?m)^## ','### ',b)+"\n"
    f=S+u+('/closing.txt' if os.path.exists(S+u+'/closing.txt') else '/ids.txt')
    for l in open(f):
        if not l.startswith('#'): ids+=re.findall(r'\bn[0-9a-z]{8}\b',l)
t+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
os.makedirs(S+'b14-'+out,exist_ok=True); open(S+'b14-'+out+'/pr.md','w').write(t); open(S+'b14-'+out+'/ids.txt','w').write(','.join(dict.fromkeys(ids))); print(len(t),len(set(ids)))
