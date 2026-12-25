set -e
cd /tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts
W=/home/user/w5-sources-contracts; D=$PWD/tc; rm -rf $D; mkdir -p $D
(cd $W; tar cf - --exclude=node_modules --exclude=test --exclude=dist tsconfig.base.json packages) | tar xf - -C $D
python3 - <<'P'
import re
p='tc/packages/kernel/store/contract.ts';s=open(p).read();w=open('store-words.ts').read()
items=[x for x in re.split(r'\n\n(?=/\*\*)',w.strip())]
new=[]
for it in items:
    n=re.search(r'^export (?:declare const|type) (\w+)',it,re.M).group(1)
    m=re.search(r'(?:/\*\*(?:(?!\*/).)*?\*/\n(?://[^\n]*\n)*)export type '+n+r'\b[^;]*;',s,re.S)
    if m and n in('NeverExported','ExportClass','RowsWithheld'):
        # take the last comment only
        st=s.rfind('/**',0,s.index('export type '+n+' ')); en=s.index(';',s.index('export type '+n+' '))+1
        s=s[:st]+it+s[en:]
    else: new.append(it)
s+="\n"+"\n\n".join(new)+"\n"
s=s.replace("readonly exportClass: Exported | AdministratorsOnly;","readonly exportClass: Exported | AdministratorsOnly | CompleteCopyOnly;")
open(p,'w').write(s)
P
mkdir -p tc/papers; echo "{\"type\":\"module\"}" > tc/papers/package.json; for f in $W/docs/engineering/slices/splits/contracts/*.ts out/*.ts; do cp $f tc/papers/; done
node - <<'N'
const fs=require("fs");const paths={};
for(const t of fs.readdirSync("tc/packages"))for(const p of fs.readdirSync("tc/packages/"+t)){const j=`tc/packages/${t}/${p}/package.json`;if(!fs.existsSync(j))continue;const n=JSON.parse(fs.readFileSync(j)).name;
 const paper=`papers/${n.replace("@civicsmith/","")}.ts`;paths[n]=["./"+(fs.existsSync("tc/"+paper)?paper:`packages/${t}/${p}/contract.ts`)];}
for(const f of fs.readdirSync("tc/papers"))paths["@civicsmith/"+f.slice(0,-3)]=["./papers/"+f];
fs.writeFileSync("tc/tsconfig.json",JSON.stringify({extends:"./tsconfig.base.json",compilerOptions:{composite:false,noEmit:true,emitDeclarationOnly:false,declaration:false,rewriteRelativeImportExtensions:false,paths,noUnusedLocals:true},files:["papers/intake-inbox.ts","papers/intake-sources.ts","papers/intake-source-parts.ts"]}));
N
cd $W && (node_modules/.bin/tsc -p $D/tsconfig.json --pretty false || true) > $D/errors.txt
grep -c . $D/errors.txt || true; grep 'papers/intake-\(inbox\|sources\|source-parts\)' $D/errors.txt | head -40; grep -v papers/ $D/errors.txt | grep 'kernel/store/contract' | head
grep papers/ $D/errors.txt | cut -d'(' -f1 | sort | uniq -c
