import re
p=open('../../../docs/engineering/slices/splits/contracts/substrate-norms.ts').read()
src={
'cited':['actCiting'],
'declare':['COPY_x'],
}
where={}
def w(f,*n):
    for x in n: where[x]=f
w('declare','declareNorm','FACT_ID','holdPortion','inForceAt','namesOfNorms','NORM_BUNDLE','NORM_ID','NORMS_PACKAGE','normsIn','PASSAGES_MAX','RELATION_ROLES','recordForce','recordKnownThrough','relationsOf','versionsOf','withdrawFact')
w('declare-norm','BODY_KINDS')
w('find','FIND_SCAN_MAX')
w('feed','normsChangedAfter')
w('inforce','inForce','inForceResolver','versionInForce')
w('named','namedDetail')
w('readings','NORMS_READINGS')
w('reads','forcesOf','isMeasure','knownThroughOf','normOf','normsOfKinds','portionOf','portionsOf','withNewerCaptures')
w('relations','judgeCited','openNorms','registerLayer','relationsAt','releaseNorm','roleKinds','writeOverride','writeRelation')
w('beside','actCiting','judgeAdoptionDetail','kindHeld','registerBesideNorms','relationToPropose','takeUpInNorms')
w('resting','normsResting')
w('start','startNorms')
names=re.findall(r'^export declare const (\w+)',p,re.M)
assert set(names)==set(where),set(names)^set(where)
out=[];cur=None
for line in p.split('\n'):
    m=re.match(r'export declare const (\w+)',line)
    if m: cur=m.group(1); line=line.replace('export declare const','export const')
    if cur and line.endswith(';') and (line.startswith('export const') or not line.startswith(' ')):
        line=line[:-1]+f' = {cur}Impl;'; cur=None
    out.append(line)
assert cur is None
body='\n'.join(out)
files={}
for n,f in where.items(): files.setdefault(f,[]).append(n)
imp=''.join('import { '+', '.join(f'{n} as {n}Impl' for n in sorted(ns,key=str.lower))+f' }} from "./src/{f}.ts";\n' for f,ns in sorted(files.items()))
k=body.index('\n// ---- ids ----')
body=body[:k]+imp+body[k:]
open('contract.ts','w').write(body)
