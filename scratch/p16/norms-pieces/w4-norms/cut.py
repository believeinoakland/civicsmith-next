import re,io
N='norms/src/';B='norm-binding/src/'
def rd(p): return open(p).read()
def wr(p,s): open(p,'w').write(s)
f=rd(N+'facts.ts')
# --- adoptions, impositions, benchmarks out of facts.ts
a=f.index('// ---- adoptions, impositions and benchmarks ----'); b=f.index('// ---- known through a date ----')
moved=f[a:b]
f=f[:a]+f[b:]
w0=f.index('// ---- withdrawal, and a fact\'s sight ----')
wd=f[w0:]
head='''// What a member records of whom a norm binds, each a row of its own with an `NBF` id, and its withdrawal: bodies'
// adoptions, held laws' impositions and benchmark declarations. Each is the member's act, in one transaction; nothing is
// edited, a wrong fact is withdrawn with a reason.
'''
wr(B+'facts.ts',head+f[f.index('import {'):f.index('// ---- portions ----')]+moved+wd)
def cutrow(s,key):
    return s
f=f.replace('''    case "adoption":
      return {
        norms: [text(row.norm), ...(row.act_norm === null ? [] : [text(row.act_norm)])],
        passages: [p(row.cites)],
        events: [...event(row.act), ...event(row.start)],
      };
    case "imposition":
      return { norms: [text(row.norm), text(row.by_norm)], passages: [p(row.cites)] };
''','')
f=f.replace('''  adoption: ADOPTION,
  imposition: IMPOSITION,
  benchmark: BENCHMARK,
''','')
wr(N+'facts.ts',f)
# isMeasure from binding.ts
t=rd(B+'binding.ts'); i=t.index('/** Whether the norm is a measure for the caller')
measure=t[i:]; wr(B+'binding.ts',t[:i].rstrip()+'\n')
r=rd(N+'reads.ts')
i=r.index('/** A norm with its portions, its provisions\' forces'); j=r.index('export function normOf(')
readnorm=r[i:j]; 
wr(B+'reads.ts','''// A norm read with its portions, its forces, whom it binds and the days it was recorded as known in force.
'''+r[r.index('import '):r.index('type Answer')]+"type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;\n\n"+readnorm.rstrip()+'\n')
r=r[:i]+r[j:].rstrip()+'\n\n'+measure
wr(N+'reads.ts',r)
# tables
t=rd(N+'tables.ts')
def block(name):
    global t
    k=t.index(f'export const {name} = table('); s=t.rfind('/**',0,k); e=t.index('\n);\n',k)+4
    x=t[s:e]; t=t[:s]+t[e:].lstrip('\n'); return x+'\n'
out=t[t.index('import {'):t.index('/** One row per norm')]
blocks=''.join(block(n) for n in ['ADOPTION','IMPOSITION','BENCHMARK','PROPOSAL'])
for n in ['  ADOPTION,\n','  IMPOSITION,\n','  BENCHMARK,\n','  PROPOSAL,\n']: t=t.replace(n,'')
keep=t
wd_=block('WITHDRAWAL'); pu=block('PLACE_UNDETERMINED'); t=keep
wr(B+'tables.ts',out+blocks+wd_+pu)
wr(N+'tables.ts',t)
# declare
d=rd(N+'declare.ts')
i=d.index('export const parseRecordAdoption'); j=d.index('export const parseRecordKnownThrough')
s1=d[i:j]; d=d[:i]+d[j:]
i=d.index('// ---- proposals ----'); j=d.index('// ---- reads ----')
s2=d[i:j]; d=d[:i]+d[j:]
rn='export const readNorm: typeof C.readNorm = lookOp("read_norm", parseNormArgs);\n\n'
d=d.replace(rn,'')
i=d.index('// ---- parsers ----'); j=d.index('// ---- a norm and the rows beside it ----')
wr(B+'declare-ops.part','\n'+d[i:j]+s1+s2+'// ---- reads ----\n\n'+rn)
wr(N+'declare.ts',d)
