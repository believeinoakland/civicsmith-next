import re,subprocess,sys,os
# refs.py <script.json>...: every path, canon key and notice named in the arguments exists
os.chdir('/home/user/civicsmith-next'); env=dict(os.environ,NODE_USE_ENV_PROXY='1',CANON_TOKEN='proxy')
tree=set(subprocess.run('git ls-tree -r --name-only -t origin/main',shell=True,capture_output=True,text=True).stdout.split('\n'))
t='\n'.join(open(f).read() for f in sys.argv[1:])
ps=set(re.findall(r'(?:docs|packages|tools)/[\w./-]*[\w]',t)); print('MISSING paths',sorted(p for p in ps if p not in tree))
# loose file names after a comma
ks=sorted(set(k for k in re.findall(r'`([0-9a-z]{6})`',t) if re.search(r'\d',k)))
r=subprocess.run(['node','--no-warnings','tools/canon/cli/canon.mjs','show',','.join(ks)],capture_output=True,text=True,env=env)
got=set(re.findall(r'^([0-9a-z]{6})  ',r.stdout,re.M)); print('keys',len(ks),'not shown',[k for k in ks if k not in got],r.stderr[:300])
ns=sorted(set(re.findall(r'`(n[0-9a-z]{8})`',t)))
al=''.join(open(f'/tmp/claude-0/s/095118760139/scratchpad/p18/prep/w/{f}').read() for f in os.listdir('/tmp/claude-0/s/095118760139/scratchpad/p18/prep/w') if f.startswith('n-'))
print('notices not in open lists',[n for n in ns if n not in al])
qs=sorted(set(re.findall(r'`(q[0-9a-z]{8})`',t))); q=open('/tmp/claude-0/s/095118760139/scratchpad/p18/prep/w/q-open.txt').read(); print('questions not open',[x for x in qs if x not in q])
for m in re.finditer(r'\{(?! ?(read|project|on|action))',t):
    s=t[m.start()-1:m.start()+40]
    if re.match(r'.\{[A-Z_]+[\}\[]',s): print('BRACE',s)
print(set(re.findall(r'(?<![\w/`-])(?:slice|intake|w\d+)-[\w-]+\.(?:ts|md)',t)) - set(os.path.basename(p) for p in tree))
