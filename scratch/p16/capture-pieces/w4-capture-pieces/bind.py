import re,json,os,sys
R="/home/user/w4-capture-pieces/packages/intake/"
def k(*n): return ["kernel-"+x for x in n]
def f(*n): return ["found-"+x for x in n]
P={
 "capture":dict(const="CAPTURE_PACKAGE",
  deps=["intake-captured-files","intake-attestations","intake-fetch"]+f("html-capture","redaction")+k("authority","dimension","grammar","ops","provenance","record","store"),
  notdep={"intake-fetch"},
  real=["CAPTURE_PACKAGE","INFORMATION_ID","ARRIVAL_ID","WORDS_MAX","REASON_MAX","FETCHED_CEILING","RECEIVED_CEILING","CAPTURE_PAGE_MAX"],
  ids=["INFORMATION_ID","ARRIVAL_ID"]),
 "gathering":dict(const="GATHERING_PACKAGE",
  deps=["intake-captured-files","intake-capture","intake-fetch","intake-member-sign-ins","fleet-archive-worker"]+f("html-capture","formats","formats-container","runtime-limits")+["slice-looks"]+k("authority","dimension","grammar","notice","ops","provenance","record","scheduler","store"),
  notdep=set(), real=["GATHERING_PACKAGE","CAPTURE_REQUEST_ID","UPLOAD_PART_BYTES"],ids=["CAPTURE_REQUEST_ID"]),
 "review":dict(const="REVIEW_PACKAGE",
  deps=["intake-captured-files","intake-capture","intake-gathering","intake-fetch","intake-attestations"]+f("html-capture","recognisers","signatures")+["slice-looks"]+k("authority","credentials","grammar","ops","provenance","record","scheduler","store"),
  notdep=set(), real=["REVIEW_PACKAGE"],ids=[]),
 "withholding":dict(const="WITHHOLDING_PACKAGE",
  deps=["intake-captured-files","intake-capture","intake-gathering","intake-review","intake-attestations"]+f("redaction")+["slice-looks"]+k("authority","grammar","notice","ops","passages","provenance","record","scheduler","store"),
  notdep=set(), real=["WITHHOLDING_PACKAGE"],ids=[]),
}
KIND={"INFORMATION_ID":'must(declareIdKind("INFO", "opaque", "sequential", false, true), "the id kind of a document")',
 "ARRIVAL_ID":'must(declareIdKind("ARRV", "opaque", null, false), "the id kind of an arrival")',
 "CAPTURE_REQUEST_ID":'must(declareIdKind("CREQ", "opaque", null, false), "the id kind of a request")'}
PRE={"INFORMATION_ID":("INFO",),"ARRIVAL_ID":("ARRV",),"CAPTURE_REQUEST_ID":("CREQ",)}
for p,d in P.items():
    os.makedirs(R+p+"/src",exist_ok=True)
    c=open(R+p+"/contract.ts").read()
    if "export declare const" not in c: continue
    imp=set(re.findall(r'"@civicsmith/([a-z-]+)"',c)); assert imp<=set(d["deps"]),(p,imp-set(d["deps"]))
    # each declaration ends at the first ";" at bracket depth 0
    out="";i=0;n=0
    for m in list(re.finditer(r'^export declare const (\w+): ',c,re.M)):
        j=m.end();depth=0;s=None
        while True:
            ch=c[j]
            if c.startswith("//",j): j=c.index("\n",j)
            elif c.startswith("/*",j): j=c.index("*/",j)+1
            elif ch in '"`': j=c.index(ch,j+1)
            elif ch in "([{": depth+=1
            elif ch in ")]}": depth-=1
            elif ch=="<": depth+=1
            elif ch==">" and c[j-1]!="=": depth-=1
            elif ch==";" and depth==0: break
            j+=1
        name=m[1]
        rhs=f"{name}Impl" if name in d["real"] else f'later("{name}")'
        out+=c[i:m.start()]+f"export const {name}: "+c[m.end():j]+f" = {rhs};"
        i=j+1;n+=1
    c=out+c[i:]
    # the binding imports, after the last import from a package
    k_=max(m.end() for m in re.finditer(r'^(?:import type .*?|\} )from "@civicsmith/[a-z-]+";\n',c[:c.index("// ---- ")],re.M))
    imps="import { "+", ".join(f"{x} as {x}Impl" for x in sorted(d["real"]))+' } from "./src/declare.ts";\nimport { later } from "./src/later.ts";\n'
    # capture's and gathering's passing-on stands after the imports
    e=c.rfind('\nimport type',0,c.index("// ---- "))
    k_=c.index('";\n',e)+3
    c=c[:k_]+imps+c[k_:]
    open(R+p+"/contract.ts","w").write(c)
    print(p,n,"declared,",len(d["real"]),"truly bound")
    open(R+p+"/src/later.ts","w").write('''// What stands in for an item whose code isn't written yet. The writer binds each item of `contract.ts` to its code in
// place of this, and the file goes with the last of them.

/** Answers, as the type asked for, a function that throws when it is called. An op or a value so bound can be passed
 *  on, and says nothing of itself until it is written. */
export const later = <T>(item: string): T =>
  (() => {
    throw new Error(`${item} isn't written yet`);
  }) as unknown as T;
''')
    open(R+p+"/src/tables.ts","w").write('''// The package's tables.
import type { TableDeclaration } from "@civicsmith/kernel-store";

export const TABLES: readonly TableDeclaration[] = Object.freeze([]);
''')
    open(R+p+"/src/values.ts","w").write(f'''// Readers of an outcome. Pure.

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: {{ readonly ok: true; readonly value: T }} | {{ readonly ok: false; readonly code: string }},
  what: string,
): T {{
  if (!outcome.ok) throw new TypeError(`{p}: ${{what}} was refused (${{outcome.code}})`);
  return outcome.value;
}}
''')
    dep=[x for x in d["deps"] if not x.startswith(("found-","fleet-")) and x not in d["notdep"] and x!="kernel-grammar"]
    dep.sort(key=lambda x:(["kernel","intake","slice"].index(x.split("-")[0])))
    s="// What the package declares of itself, and the values its contract states in full.\n"
    if d["ids"]: s+='import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";\n'
    s+='import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";\nimport { TABLES } from "./tables.ts";\nimport { must } from "./values.ts";\n\n'
    s+=f'const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${{words}}`), words);\nexport const PACKAGE_NAME = nameOf("intake-{p}");\n/** What every write names as its producer. */\nexport const PRODUCED_BY = {{ component: PACKAGE_NAME, version: "0.1.0" }} as const;\n\n'
    for x in d["ids"]: s+=f'export const {x}: IdKind<"{PRE[x][0]}"> = {KIND[x]};\n'
    if d["ids"]: s+="\n"
    s+=f'''export const {d["const"]}: PackageDeclaration<CorpusScope> = Object.freeze({{
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([{", ".join(d["ids"])}]),
  dependsOn: Object.freeze({json.dumps(dep)}.map(nameOf)),
}}) as PackageDeclaration<CorpusScope>;
'''
    if p=="capture": s+='''
export const WORDS_MAX = 2000;
export const REASON_MAX = 500;
export const FETCHED_CEILING = "B";
export const RECEIVED_CEILING = "B";
export const CAPTURE_PAGE_MAX = 200;
'''
    if p=="gathering": s+='''
export const UPLOAD_PART_BYTES = 8_388_608;
'''
    open(R+p+"/src/declare.ts","w").write(s)
    ds=sorted(d["deps"])
    pj={"name":f"@civicsmith/intake-{p}","private":True,"type":"module","exports":{".":"./contract.ts"},
     "scripts":{"typecheck":"tsc -b","test":"node ../../../tools/build-cache/src/suite.ts"},
     "dependencies":{f"@civicsmith/{x}":"workspace:*" for x in ds},
     "devDependencies":{"@civicsmith/workers-test":"workspace:*","@cloudflare/workers-types":"5.20261216.1","@types/node":"^22","typescript":"7.1.2"}}
    open(R+p+"/package.json","w").write(json.dumps(pj,indent=2)+"\n")
    path=lambda x:(lambda t,n: ("../"+n) if t=="intake" else f"../../{t}/{n}")(*x.split("-",1))
    ts={"extends":"../../../tsconfig.base.json","compilerOptions":{"outDir":"dist","rootDir":"."},"include":["contract.ts","src"],"references":[{"path":path(x)} for x in ds]}
    open(R+p+"/tsconfig.json","w").write(json.dumps(ts,indent=2)+"\n")
