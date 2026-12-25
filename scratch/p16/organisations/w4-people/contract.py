import re
root='/home/user/w4-people/'
src=open(root+'docs/engineering/slices/splits/contracts/substrate-people.ts').read()
# bind: "export declare const X: T;" -> "export const X: T = XImpl;"
names=re.findall(r'^export declare const (\w+)',src,re.M)
where={}
def w(f,ns):
    for n in ns.split(): where[n]=f
w('declare','IDENTITY_CLAIM_ID PERSON_FACT_ID PEOPLE_PACKAGE claimIdentity withdrawIdentityClaim identityOf samePersonCandidates recordPersonFact withdrawPersonFact personFactsOf personAt linkSourceToPerson sourceLinksOf IDENTITY_CLAIM_TYPE PERSON_FACT_TYPE expungeOfPerson removedOfPerson PEOPLE_EXPORT_CLASSES')
w('readings','PEOPLE_READINGS'); w('start','startPeople'); w('handle','claimKinds registerBindingReader registerSourceReader')
w('find','PEOPLE_FIND_FIELDS'); w('under-hold','peopleExpungedUnderHold'); w('resting','peopleResting peopleOutside'); w('listed','personFactsListed')
assert set(names)==set(where),(set(names)^set(where))
out=src
for n in names:
    m=re.search(r'^export declare const '+n+r'\b',out,re.M)
    # end: first ';' at depth 0
    i=m.end(); d=0
    while True:
        c=out[i]
        if c in '({[': d+=1
        elif c in ')}]': d-=1
        elif c=='<' : d+=1
        elif c=='>' and out[i-1]!='=': d-=1
        elif c==';' and d==0: break
        i+=1
    seg=out[m.start():i].replace('export declare const','export const')
    out=out[:m.start()]+seg+' = '+n+'Impl'+out[i:]
imps=''
for f in sorted(set(where.values())):
    ns=[n for n in where if where[n]==f]
    imps+='import { '+', '.join(f'{n} as {n}Impl' for n in ns)+f' }} from "./src/{f}.ts";\n'
anchor='import type { Time } from "@civicsmith/substrate-time";\n'
out=out.replace(anchor,anchor+imps)
open(root+'packages/substrate/people/contract.ts','w').write(out)
