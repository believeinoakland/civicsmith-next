import re,os,subprocess,shutil,json,glob
S=os.path.dirname(os.path.abspath(__file__))+'/'; W='/home/user/w7-operations-contracts/'
T=S+'check/'; shutil.rmtree(T,ignore_errors=True); os.makedirs(T+'m')
papers={os.path.basename(f)[:-3]:f for f in glob.glob(W+'docs/engineering/slices/splits/contracts/*.ts')}
papers.pop('intake-file-safety')  # it holds the new items alone
done={}; todo=['slice-standing-acts','slice-operations','slice-sweeps']
while todo:
    n=todo.pop()
    if n in done: continue
    if n in papers: t=open(papers[n]).read()
    else:
        tier,name=n.split('-',1); f=W+f'packages/{tier}/{name}/contract.ts'
        if not os.path.exists(f): done[n]=None; print('missing',n); continue
        t=open(f).read()
        t=re.sub(r'import (type )?(\{[^}]*\}|\* as \w+) from "\./src/[^"]*";\n','',t)
        t=re.sub(r'export const (\w+)(:[^;]*?)\s*=\s*\w+Impl(?: as [^;]*)?;',lambda m:f'export declare const {m[1]}{m[2]};' if True else '',t,flags=re.S)
        # those whose type holds semicolons
        t=re.sub(r'\s*=\s*\w+Impl;',';',t); t=re.sub(r'^export const (\w+):',r'export declare const \1:',t,flags=re.M)
    done[n]=t; open(T+f'm/{n}.ts','w').write(t)
    for m in re.findall(r'from "@civicsmith/([\w-]+)"',t): todo.append(m)
json.dump({"compilerOptions":{"strict":True,"exactOptionalPropertyTypes":True,"noUncheckedIndexedAccess":True,"module":"esnext","moduleResolution":"bundler","target":"esnext","lib":["esnext","webworker"],"noEmit":True,"types":[],"allowImportingTsExtensions":True,"noUnusedLocals":True,"paths":{"@civicsmith/*":["./m/*.ts"]}},"include":["m/*.ts"]},open(T+'tsconfig.json','w'))
r=subprocess.run([W+'packages/slice/operations/node_modules/.bin/tsc' if os.path.exists(W+'packages/slice/operations/node_modules/.bin/tsc') else W+'node_modules/.bin/tsc','-p',T+'tsconfig.json'],capture_output=True,text=True)
e=[l for l in (r.stdout+r.stderr).split('\n') if l and not l.startswith(' ')]
mine=[l for l in e if re.search(r'm/slice-(standing-acts|operations|sweeps)\.ts',l)]
print(len(done),'modules;',len(e),'errors;',len(mine),'in the three'); print('\n'.join(mine[:40]))
from collections import Counter; print(Counter(re.sub(r'\(.*','',l) for l in e).most_common(12))
