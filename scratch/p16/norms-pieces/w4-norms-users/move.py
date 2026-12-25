import re,json,os
def rd(p): return open(p).read()
def wr(p,s): open(p,'w').write(s)
def sub1(s,a,b,p):
    assert s.count(a)==1,(p,a,s.count(a)); return s.replace(a,b)
IMP='import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";\n'
def addimport(s,line,p):
    # after the last external import, before relative ones
    m=list(re.finditer(r'^(?:import .*?|\} )from "@[^"]+";\n',s,re.M|re.S))
    m=list(re.finditer(r'from "@[^"]+";\n',s))
    i=m[-1].end(); return s[:i]+line+s[i:]
def drop(s,names,p):
    for n in names:
        s2=re.sub(r'(?m)^  (type )?'+n+r',\n','',s,count=1); assert s2!=s,(p,n); s=s2
    return s
def pkgjson(d,keepbind):
    p=d+'/package.json'; j=json.loads(rd(p))
    j['devDependencies']['@civicsmith/world-norms']='workspace:*'
    if not keepbind: 
        assert '@civicsmith/substrate-norm-binding' in j['devDependencies'],d
        del j['devDependencies']['@civicsmith/substrate-norm-binding']
    j['devDependencies']=dict(sorted(j['devDependencies'].items()))
    wr(p,json.dumps(j,indent=2,ensure_ascii=False)+'\n')
    p=d+'/test/workers/tsconfig.json'; s=rd(p)
    refs=re.search(r'"references": \[\n(.*?)\n  \]',s,re.S); assert refs,p
    items=re.findall(r'    \{\n      "path": "([^"]+)"\n    \}|    \{ "path": "([^"]+)" \}',refs.group(1)); items=[a or b for a,b in items]
    assert len(items)==refs.group(1).count('"path"'),p
    if not keepbind:
        k=[i for i in items if i.endswith('norm-binding')]; assert len(k)==1,p; items.remove(k[0])
    at=[n for n,i in enumerate(items) if 'tools/workers-test' in i]
    items.insert(at[-1]+1 if at else len(items),'../../../../../tools/world-norms')
    s=s[:refs.start(1)]+",\n".join('    {\n      "path": "'+i+'"\n    }' for i in items)+s[refs.end(1):]
    wr(p,s)
BIND_IMP='import { NORMS_WORK_KIND } from "@civicsmith/substrate-norm-binding";\n'
# --- six slices
six=['case-drafts','contradiction','docket','import','inquiry','steps']
for n in six:
    d='slice/'+n; p=d+'/test/workers/world.ts'; s=rd(p)
    s=sub1(s,BIND_IMP,'',p); s=drop(s,['NORM_BUNDLE','NORMS_PACKAGE','startNorms'],p)
    s=sub1(s,"""  const norms = value(
    startNorms({
      store: bound(NORMS_PACKAGE),
      ops: holdOf(NORMS_PACKAGE),
      record: meaning(NORMS_PACKAGE, [NORM_BUNDLE]),
      dimension: dimensionOf(NORMS_PACKAGE),
      work: workOf(NORMS_PACKAGE, [NORMS_WORK_KIND]),
      provenance,
      entities,
      time,
      jurisdiction,
      clock,
    }),
  );
""","""  const { norms, bindings } = startNormsFamily({
    storeOf: bound,
    opsOf: holdOf,
    recordOf: meaning,
    dimensionOf,
    workOf,
    provenance,
    entities,
    time,
    jurisdiction,
    clock,
  });
""",p)
    s=sub1(s,'      norms,\n      contracts,\n','      norms,\n      bindings,\n      contracts,\n',p)
    s=sub1(s,'      norms,\n      policies,\n','      norms,\n      bindings,\n      policies,\n',p)
    s=sub1(s,'\n    NORMS_PACKAGE,\n','\n    ...NORMS_FAMILY,\n',p)
    s=addimport(s,IMP,p); wr(p,s); pkgjson(d,False)
for n in ['following','registers']:
    d='slice/'+n; p=d+'/test/workers/support.ts'; s=rd(p)
    s=sub1(s,BIND_IMP,'',p)
    s=re.sub(r'(import \{[^}]*)\bNORM_BUNDLE, NORMS_PACKAGE, ([^}]*), startNorms \}',r'\1\2 }',s,count=1)
    s=sub1(s,"""  const norms = value(
    startNorms({
      store: bound(NORMS_PACKAGE),
      ops: holdOf(NORMS_PACKAGE),
      record: value(bindRecordPackage(record, scopes.meaning, NORMS_PACKAGE, [NORM_BUNDLE])),
      dimension: dimensionOf(NORMS_PACKAGE),
      work: value(bindWorkPackage(work, NORMS_PACKAGE.name, [NORMS_WORK_KIND as never])),
      provenance,
      entities,
      time,
      jurisdiction: jurisdiction as never,
      clock,
    }),
  );
""","""  const { norms, bindings } = startNormsFamily({
    storeOf: bound,
    opsOf: holdOf,
    recordOf: (of, bundles) => value(bindRecordPackage(record, scopes.meaning, of, bundles)),
    dimensionOf,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction: jurisdiction as never,
    clock,
  });
""",p)
    s=sub1(s,'startStandards(holdOf(STANDARDS_PACKAGE), norms)','startStandards(holdOf(STANDARDS_PACKAGE), norms, bindings)',p)
    s=sub1(s,'      norms,\n      contracts,\n','      norms,\n      bindings,\n      contracts,\n',p)
    s=sub1(s,'\n    NORMS_PACKAGE.name,\n','\n    ...NORMS_FAMILY.map(({ name }) => name),\n',p)
    s=addimport(s,IMP,p); wr(p,s); 
    if n=='registers': pkgjson(d,False)
    else: pkgjson(d,True)
# --- five of the substrate
FAM="""  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => value(bindPackage(store, of)),
    opsOf: (of) => value(bindOpsPackage(ops, of)),
    recordOf: (of, bundles) => value(bindRecordPackage(kernel, stores.meaning, of, bundles)),
    dimensionOf: (of) => value(bindDimensionPackage(dimensions, of)),
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction: () => current,
    clock,
  });
"""
def inner(i): return "".join(i+l+"\n" for l in """store: value(bindPackage(store, NORMS_PACKAGE)),
ops: value(bindOpsPackage(ops, NORMS_PACKAGE)),
record: value(bindRecordPackage(kernel, stores.meaning, NORMS_PACKAGE, [NORM_BUNDLE])),
dimension: value(bindDimensionPackage(dimensions, NORMS_PACKAGE)),
work: value(bindWorkPackage(work, NORMS_PACKAGE.name, [NORMS_WORK_KIND as never])),
provenance,
entities,
time,
jurisdiction: () => current,
clock,""".split("\n"))
OLD1="  const norms = value(\n    startNorms({\n"+inner('      ')+"    }),\n  );\n"
W=lambda n:f'substrate/{n}/test/workers/support.ts'
T=('  readonly norms: Norms;\n','  readonly norms: Norms;\n  readonly bindings: NormBindings;\n')
TY='import type { NormBindings } from "@civicsmith/substrate-norm-binding";\n'
for n in ['obligations','analysis']:
    p=W(n); s=rd(p); s=sub1(s,OLD1,FAM,p)
    s=sub1(s,'import { NORMS_WORK_KIND, registerCommitmentsReader } from','import { registerCommitmentsReader } from',p)
    s=drop(s,['NORM_BUNDLE','NORMS_PACKAGE','startNorms'],p)
    s=sub1(s,'registerCommitmentsReader(norms, ','registerCommitmentsReader(bindings, ',p)
    s=sub1(s,'        NORMS_PACKAGE.name,\n','        ...NORMS_FAMILY.map(({ name }) => name),\n',p)
    if n=='obligations': s=sub1(s,'    norms,\n    contracts,\n    jurisdiction','    norms,\n    bindings,\n    contracts,\n    jurisdiction',p)
    else:
        s=sub1(s,'      norms,\n      contracts,\n','      norms,\n      bindings,\n      contracts,\n',p)
        s=sub1(s,'    norms,\n    policies,\n    jurisdiction','    norms,\n    bindings,\n    policies,\n    jurisdiction',p)
    s=addimport(s,IMP,p); wr(p,s)
p=W('judgments'); s=rd(p)
s=sub1(s,"  const normsStart: NormsStart = {\n"+inner('    ')+"  };\n  const norms = value(startNorms(normsStart));\n",FAM,p)
s=sub1(s,BIND_IMP,TY,p); s=drop(s,['NORM_BUNDLE','NORMS_PACKAGE','NormsStart','startNorms'],p)
s=sub1(s,*T,p); s=sub1(s,'    clock,\n    norms,\n','    clock,\n    norms,\n    bindings,\n',p)
s=sub1(s,'        NORMS_PACKAGE.name,\n','        ...NORMS_FAMILY.map(({ name }) => name),\n',p)
wr(p,addimport(s,IMP,p))
p=W('law'); s=rd(p)
s=sub1(s,"  const start: NormsStart = {\n"+inner('    ')+"  };\n  const norms = value(startNorms(start));\n",FAM.replace('{ norms, bindings }','{ norms }'),p)
s=sub1(s,BIND_IMP,'',p); s=drop(s,['NORM_BUNDLE','NORMS_PACKAGE','NormsStart','startNorms'],p)
s=sub1(s,'  readonly start: NormsStart;\n','',p); s=sub1(s,'    passages,\n    start,\n','    passages,\n',p)
s=sub1(s,'(norms: Norms, start: NormsStart, ops:','(norms: Norms, ops:',p); s=sub1(s,'before?.(norms, start, ops)','before?.(norms, ops)',p)
s=sub1(s,'given the core, what it was started with and the ops kernel','given the core and the ops kernel',p)
s=sub1(s,'dependsOn: [LAW_PACKAGE.name, NORMS_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name]','dependsOn: [LAW_PACKAGE, ...NORMS_FAMILY, TIME_PACKAGE, ENTITIES_PACKAGE].map(({ name }) => name)',p)
wr(p,addimport(s,IMP,p))
p='substrate/law/test/workers/start.cases.ts'; s=rd(p); assert s.count('(norms, _start, ops)')==3; wr(p,s.replace('(norms, _start, ops)','(norms, ops)'))
p=W('standards'); s=rd(p)
s=sub1(s,"  const start: NormsStart = {\n"+inner('    ')+"  };\n  const norms = value(startNorms(start));\n",
 "  const normsOps = value(bindOpsPackage(ops, NORMS_PACKAGE));\n"+FAM.replace("(of) => value(bindOpsPackage(ops, of))","(of) => (of === NORMS_PACKAGE ? normsOps : value(bindOpsPackage(ops, of)))"),p)
s=sub1(s,BIND_IMP,TY,p); s=drop(s,['NORM_BUNDLE','NormsStart','startNorms'],p)
s=sub1(s,*T,p); s=sub1(s,'    clock,\n    norms,\n','    clock,\n    norms,\n    bindings,\n',p)
s=sub1(s,'  readonly start: NormsStart;\n',"  /** Norms' own hold on ops: another package's, for standards. */\n  readonly normsOps: PackageOps;\n",p)
s=sub1(s,'    passages,\n    start,\n','    passages,\n    normsOps,\n',p)
s=sub1(s,"""  /** Runs before standards starts, the law layer registers and the core opens. */
  readonly before?: (norms: Norms, start: NormsStart, ops: PackageOps) => void;
""","""  /** Runs before standards starts, the law layer registers and the core opens, given standards' own hold on ops and
   *  norms'. */
  readonly before?: (given: {
    readonly norms: Norms;
    readonly bindings: NormBindings;
    readonly ops: PackageOps;
    readonly normsOps: PackageOps;
  }) => void;
""",p)
s=sub1(s,'before?.(norms, start, standardsOps)','before?.({ norms, bindings, ops: standardsOps, normsOps })',p)
s=sub1(s,'startStandards(standardsOps, norms)','startStandards(standardsOps, norms, bindings)',p)
s=sub1(s,'dependsOn: [STANDARDS_PACKAGE.name, NORMS_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name]','dependsOn: [STANDARDS_PACKAGE, ...NORMS_FAMILY, TIME_PACKAGE, ENTITIES_PACKAGE].map(({ name }) => name)',p)
wr(p,addimport(s,IMP,p))
p='substrate/standards/test/workers/start.cases.ts'; s=rd(p)
s=s.replace('before: (norms, _start, ops) =>','before: ({ norms, bindings, ops }) =>').replace('before: (norms, start) =>','before: ({ norms, bindings, normsOps }) =>').replace('startStandards(ops, norms)','startStandards(ops, norms, bindings)').replace('startStandards(start.ops, norms)','startStandards(normsOps, norms, bindings)').replace('startStandards(w.start.ops, w.norms)','startStandards(w.normsOps, w.norms, w.bindings)'); wr(p,s)
for p,a,b in [('substrate/standards/test/workers/incorporate.cases.ts','binds(w.norms,','binds(w.bindings,'),('substrate/standards/test/workers/detail.cases.ts','adoptionsOf(w.norms,','adoptionsOf(w.bindings,'),('substrate/judgments/test/workers/start.cases.ts','binds(w.norms,','binds(w.bindings,')]:
    s=rd(p); assert a in s; wr(p,s.replace(a,b))
for n in ['obligations','standards','analysis','judgments','law']:
    pkgjson('substrate/'+n,True); wr(f'substrate/{n}/turbo.json',rd('substrate/policies/turbo.json'))
for n in six+['following','registers']:
    p=f'slice/{n}/turbo.json'; s=rd(p); L='$TURBO_ROOT$/tools/world-norms/src/**'
    s=re.sub(r'"inputs": \["\$TURBO_EXTENDS\$", ("!test[^\]]*)\]',r'"inputs": ["$TURBO_EXTENDS$", "'+L.replace('\\','')+r'", \1]',s)
    s=s.replace('        "$TURBO_DEFAULT$",\n','        "$TURBO_DEFAULT$",\n        "'+L+'",\n'); 
    assert s.count(L)==len(json.loads(s)['tasks']); wr(p,s)