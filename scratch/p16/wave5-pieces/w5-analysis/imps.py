# Splits the imports of analysis' cases between ../../contract.ts and @civicsmith/substrate-datasets
import re,glob
d=open("../datasets/contract.ts").read(); a=open("contract.ts").read()
ex=lambda s:set(re.findall(r'^export (?:const|type) (\w+)',s,flags=re.M))
D,A=ex(d),ex(a)
for p in glob.glob("test/workers/*.cases.ts"):
    s=open(p).read()
    m=re.search(r'import (type )?\{([^}]*)\} from "../../contract.ts";\n',s)
    if not m: continue
    names=[n.strip() for n in m.group(2).split(",") if n.strip()]
    base=lambda n:n.replace("type ","").split(" as ")[0].strip()
    ds=[n for n in names if base(n) in D and base(n) not in A]; own=[n for n in names if n not in ds]
    unk=[n for n in own if base(n) not in A]
    if unk: print(p,"unknown",unk)
    t=m.group(1) or ""
    out=""
    if ds: out+=f'import {t}{{ {", ".join(ds)} }} from "@civicsmith/substrate-datasets";\n'
    if own: out+=f'import {t}{{ {", ".join(own)} }} from "../../contract.ts";\n'
    s=s[:m.start()]+out+s[m.end():]
    open(p,"w").write(s)
