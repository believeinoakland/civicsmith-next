import glob,os,json,re,subprocess,sys
R='/home/user/w9-import-contracts/'; S=os.path.dirname(os.path.abspath(__file__))
usepapers=len(sys.argv)>1
paths={}
for f in glob.glob(R+'packages/*/*/contract.ts'):
    a,b=f.split('/')[-3:-1]; paths[f'@civicsmith/{a}-{b}']=[f]
mine=['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']
for f in glob.glob(R+'docs/engineering/slices/splits/contracts/*.ts'):
    n=os.path.basename(f)[:-3]
    if n in mine or usepapers:
        c=S+'/ts/'+n+'.ts'; open(c,'w').write(open(f).read()); paths['@civicsmith/'+n]=[c]
base=json.loads(re.sub(r'^\s*//.*$','',open(R+'tsconfig.base.json').read(),flags=re.M))
co=base['compilerOptions']
for k in('composite','incremental','declaration','declarationMap','emitDeclarationOnly','isolatedDeclarations'): co.pop(k,None)
co.update(noEmit=True,paths=paths,skipLibCheck=True,types=[],lib=['ESNext','DOM','DOM.Iterable','DOM.AsyncIterable'],noUnusedLocals=True,allowImportingTsExtensions=True)
json.dump({'compilerOptions':co,'files':[S+'/ts/'+n+'.ts' for n in mine]},open(S+'/tsconfig.json','w'))
p=subprocess.run([R+'node_modules/.bin/tsc','-p',S+'/tsconfig.json','--pretty','false'],capture_output=True,text=True)
o=p.stdout.split('\n'); m=[l for l in o if 'slice-import' in l.split('(')[0]]
print('papers' if usepapers else 'main',p.returncode,'all',len(o),'mine',len(m)); print('\n'.join(m[:40]))
