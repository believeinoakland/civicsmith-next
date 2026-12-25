import re,json,os
R='/home/user/w4-capture-starts/packages/intake/'
P={
'gathering':dict(pkg='GATHERING_PACKAGE',start='startGathering',st='GatheringStart',h='Gathering',after='`startCapture`',
 whom='the packages that bring documents in or ask how that\n *  stands',
 own='ops, the record (of no bundle type, to read by) and the scheduler',
 text='''/** What this package is given at startup: its store handle; its holds on ops, the record (of no bundle type, to read
 *  by) and the scheduler; the handles of provenance, fetch, members' sign-ins, the log of looks and capture; the readers
 *  of the contribute capability and of active members; the clock and the randomness. */''',
 fields=[('store','PackageStore'),('ops','PackageOps'),('record','RecordHold'),('scheduler','SchedulerHold'),('provenance','Provenance'),('fetching','Fetching'),('signIns','MemberSignIns'),('looks','Looks'),('capturing','Capturing'),('contribute','ContributeReader'),('activeMember','ActiveMemberReader'),('clock','Clock'),('randomness','Randomness')],
 imports=[('intake-capture',['Capturing']),('intake-fetch',['ActiveMemberReader','Fetching']),('intake-member-sign-ins',['MemberSignIns']),('kernel-authority',['ContributeReader']),('kernel-grammar',['Outcome']),('kernel-ops',['PackageOps']),('kernel-provenance',['Provenance']),('kernel-record',['RecordHold']),('kernel-scheduler',['SchedulerHold']),('kernel-store',['Clock','CorpusScope','PackageDeclaration','PackageStore','Randomness']),('slice-looks',['Looks'])]),
'review':dict(pkg='REVIEW_PACKAGE',start='startReview',st='ReviewStart',h='Reviewing',after='`startGathering`',
 whom='the packages that show or weigh held documents',
 text='''/** What this package is given at startup: its store handle; its own space of the files the system derives from the
 *  captured ones (`kernel/store`'s `derived`); its holds on ops, the record (of no bundle type, to read by) and the
 *  scheduler; the handles of provenance, fetch, attestations, the log of looks, capture and gathering; the edge kind of a
 *  link the source made (`substrate/ties`' `links_to`); the reader of the contribute capability; those of an address's
 *  origin system and of the systems there are; the clock and the randomness. */''',
 fields=[('store','PackageStore'),('derived','FileStore'),('ops','PackageOps'),('record','RecordHold'),('scheduler','SchedulerHold'),('provenance','Provenance'),('fetching','Fetching'),('attesting','Attesting'),('looks','Looks'),('capturing','Capturing'),('gathering','Gathering'),('linksTo','EdgeKind'),('contribute','ContributeReader'),('systemOf','SystemOfAddress'),('systemKnown','KnownSystem'),('clock','Clock'),('randomness','Randomness')],
 imports=[('intake-attestations',['Attesting']),('intake-capture',['Capturing','KnownSystem','SystemOfAddress']),('intake-fetch',['Fetching']),('intake-gathering',['Gathering']),('kernel-authority',['ContributeReader']),('kernel-grammar',['Outcome']),('kernel-ops',['PackageOps']),('kernel-provenance',['Provenance']),('kernel-record',['EdgeKind','RecordHold']),('kernel-scheduler',['SchedulerHold']),('kernel-store',['Clock','CorpusScope','FileStore','PackageDeclaration','PackageStore','Randomness']),('slice-looks',['Looks'])]),
'withholding':dict(pkg='WITHHOLDING_PACKAGE',start='startWithholding',st='WithholdingStart',h='WithholdingActs',after='`startReview`',
 whom='the packages that remove documents, that keep something of\n *  them, or that ask who may open one',
 text='''/** What this package is given at startup: its store handle; its holds on ops, the record (of no bundle type, to read
 *  by) and the scheduler; the handles of provenance, attestations, the log of looks, capture, gathering and review; the
 *  readers of the contribute capability, of active members, of whether a member has joined a project, of every project,
 *  and of which demands are lawful; the maker of redacted copies, `null` where the runtime has none; the packages that
 *  keep something of a document and must forget it when it goes (`registerDocumentForgetter`); those that keep what may
 *  rest on a document by something other than an edge of the record (`registerRestingReader`); the clock and the
 *  randomness. For now `demandKnown`, `redactor`, `forgetters` and `resting` hold as `startCapture` of `intake/capture`
 *  was given them, and must be the same here. */''',
 fields=[('store','PackageStore'),('ops','PackageOps'),('record','RecordHold'),('scheduler','SchedulerHold'),('provenance','Provenance'),('attesting','Attesting'),('looks','Looks'),('capturing','Capturing'),('gathering','Gathering'),('reviewing','Reviewing'),('contribute','ContributeReader'),('activeMember','ActiveMemberReader'),('joined','JoinedReader'),('everyProject','EveryProjectReader'),('demandKnown','KnownDemand'),('redactor','Redactor | null'),('forgetters','readonly PackageName[]'),('resting','readonly PackageName[]'),('clock','Clock'),('randomness','Randomness')],
 imports=[('intake-attestations',['Attesting']),('intake-capture',['Capturing','KnownDemand','Redactor']),('intake-fetch',['ActiveMemberReader']),('intake-gathering',['Gathering']),('intake-review',['Reviewing']),('kernel-authority',['ContributeReader','EveryProjectReader','JoinedReader']),('kernel-grammar',['Outcome']),('kernel-ops',['PackageOps']),('kernel-provenance',['Provenance']),('kernel-record',['RecordHold']),('kernel-scheduler',['SchedulerHold']),('kernel-store',['Clock','CorpusScope','PackageDeclaration','PackageName','PackageStore','Randomness']),('slice-looks',['Looks'])]),
}
heads={
'gathering':'''// The document that comes of it, its files, its arrivals and its grade are `intake/capture`'s. For now this contract has
// its own declaration, start and handle, and passes the rest on from `intake/capture`: each of those items is declared,
// explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes it from
// here, and gives it this package's handle.
''',
'review':'''// The document itself, its files, its arrivals and its grade are `intake/capture`'s. For now this contract has its own
// declaration, start and handle, and passes the rest on from `intake/capture`: each of those items is declared,
// explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes it from
// here, and gives it this package's handle.
''',
'withholding':'''// The document itself, who holds it, and why something may be removed (`RemovalClass`) are `intake/capture`'s. For now
// this contract has its own declaration, start and handle, and passes the rest on from `intake/capture`: each of those
// items is declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of
// them takes it from here, and gives it this package's handle.
'''}
order=lambda n:(['kernel','found','fleet','intake','substrate','slice'].index(n.split('-')[0]),n)
for n,p in P.items():
    d=R+n+'/'
    s=open(d+'contract.ts').read()
    i=s.index('// The document'); j=s.index('// ---- the handle ----')
    k=s.index('\n// ----',j+5)
    imp=''.join('import type { %s } from "@civicsmith/%s";\n'%(', '.join(v),m) for m,v in p['imports'])
    imp+='import { %s as %sImpl } from "./src/declare.ts";\nimport { %s as %sImpl } from "./src/start.ts";\n'%(p['pkg'],p['pkg'],p['start'],p['start'])
    rest=s[k+1:]
    passed=''
    m=re.match(r'// ---- binding ----\n\n(export type [^\n]*\n)\n',rest)
    if m: passed='\n'+m.group(1); rest=rest[m.end():]
    body='// ---- binding ----\n'+passed+'\n'+p['text']+'\n// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in\nexport type %s = {\n'%p['st']+''.join('  readonly %s: %s;\n'%f for f in p['fields'])+'};\n\n'
    body+='''/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, no table
 *  and no id kind, and its dependencies. */
export const %s: PackageDeclaration<CorpusScope> = %sImpl;

/** This package's handle, given by the composition root to %s. */
export type %s = Capturing;

'''%(p['pkg'],p['pkg'],p['whom'],p['h'])
    body+='''/** Takes what this package is given, and returns its handle, which is capture's own, since every item passed on here
 *  reads what capture keeps. It refuses nothing. Called once by the composition root, at startup, after
 *  %s of `intake/%s`. */
export const %s: (start: %s) => Outcome<%s, never> = %sImpl;

'''%(p['after'],{'gathering':'capture','review':'gathering','withholding':'review'}[n],p['start'],p['st'],p['h'],p['start'])
    open(d+'contract.ts','w').write(s[:i]+heads[n]+'\n'+imp+'\n'+body+rest)
    os.makedirs(d+'src',exist_ok=True)
    deps=sorted({m for m,_ in p['imports']},key=order)
    open(d+'src/declare.ts','w').write('''// What this package declares: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`%s: ${name} is not a package's name`);
  return parsed.value;
}

export const %s: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-%s"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
%s  ]),
});
'''%(n,p['pkg'],n,''.join('    named("@civicsmith/%s"),\n'%x for x in deps)))
    open(d+'src/start.ts','w').write('''// Starting this package. Its items are `intake/capture`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { %s } from "../contract.ts";

export const %s = ({ capturing }: %s): Outcome<%s, never> => ({
  ok: true,
  value: capturing,
});
'''%(', '.join(sorted([p['h'],p['st']])),p['start'],p['st'],p['h']))
    pj=json.load(open(d+'package.json')); pj['dependencies']={'@civicsmith/'+x:'workspace:*' for x in sorted(deps)}
    json.dump(pj,open(d+'package.json','w'),indent=2); open(d+'package.json','a').write('\n')
    tj=json.load(open(d+'tsconfig.json')); tj['include']=['contract.ts','src']
    def path(x):
        t,m=x.split('-',1); return '../'+m if t=='intake' else '../../%s/%s'%(t,m)
    tj['references']=[{'path':path(x)} for x in sorted(deps)]
    json.dump(tj,open(d+'tsconfig.json','w'),indent=2); open(d+'tsconfig.json','a').write('\n')
