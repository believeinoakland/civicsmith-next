import glob,os,json,re,subprocess
R='/home/user/w9-import-contracts/'; S=os.getcwd()
paths={}
for f in glob.glob(R+'packages/*/*/contract.ts'):
    a,b=f.split('/')[-3:-1]; paths[f'@civicsmith/{a}-{b}']=[f]
import sys
landed=set(sys.argv[1:])
for f in glob.glob(R+'docs/engineering/slices/splits/contracts/*.ts'):
    n=os.path.basename(f)[:-3]
    if n in landed or n in('intake-file-safety','found-row-changes') or n.startswith('slice-import'): continue
    c=S+'/tsc/'+n+'.ts'; open(c,'w').write(open(f).read()); paths['@civicsmith/'+n]=[c]
for n in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']:
    c=S+'/tsc/'+n+'.ts'; open(c,'w').write(open(f'out/{n}.ts').read()); paths['@civicsmith/'+n]=[c]
base=json.loads(re.sub(r'^\s*//.*$','',open(R+'tsconfig.base.json').read(),flags=re.M)) if os.path.exists(R+'tsconfig.base.json') else {'compilerOptions':{}}
co=base['compilerOptions']; 
for k in('composite','incremental','declaration','declarationMap','emitDeclarationOnly','isolatedDeclarations'): co.pop(k,None)
co.update(noEmit=True,paths=paths,skipLibCheck=True,types=[],lib=['ESNext','DOM','DOM.Iterable','DOM.AsyncIterable'],noUnusedLocals=True,allowImportingTsExtensions=True)
json.dump({'compilerOptions':co,'files':[S+'/tsc/'+n+'.ts' for n in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']]},open('tsc/tsconfig.json','w'),indent=1)
p=subprocess.run([R+'node_modules/.bin/tsc','-p','tsc/tsconfig.json','--pretty','false'],capture_output=True,text=True)
out=p.stdout.split('\n'); mine=[l for l in out if re.search(r'slice-import(-\w+)?\.ts',l)]
print(p.returncode,len(out),'mine',len(mine)); print('\n'.join(mine[:60])); 
print('others:',len(out)-len(mine)); print('\n'.join(l[:220] for l in out if l not in mine)[:2500])
