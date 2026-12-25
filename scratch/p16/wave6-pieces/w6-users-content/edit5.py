import sys,re
R='/home/user/w6-users-content/'
def one(s,a,b,f):
    n=s.count(a)
    if n!=1: sys.exit(f'{f}: {n} x {a[:90]!r}')
    return s.replace(a,b)
def sub(f,*prs):
    s=open(R+f).read()
    for a,b in prs: s=one(s,a,b,f)
    open(R+f,'w').write(s)
sub('packages/slice/contradiction/contract.ts',('import type { ContestedReader } from "@civicsmith/intake-review";\n','import type { Interpreting } from "@civicsmith/intake-interpretation";\nimport type { ContestedReader } from "@civicsmith/intake-review";\nimport type { TextKeeping } from "@civicsmith/intake-text";\n'))
s=open(R+'packages/slice/inquiry/contract.ts').read()
i=s.index('import type { AsideAct, Reviewing }'); 
m=re.search(r'import type \{[^}]*\} from "@civicsmith/intake-sources";\n',s[i:]); assert m
k=i+m.end(); s=s[:k]+'import type { TextKeeping } from "@civicsmith/intake-text";\n'+s[k:]
open(R+'packages/slice/inquiry/contract.ts','w').write(s)
sub('packages/slice/inquiry/src/narrowing.ts',('''  const place = readExtent(args.place);
  if (piece''','''  // Of no place at all `cite` reads the whole document, which narrows nothing.
  if (args.place === null) return refuse("place_malformed");
  const place = readExtent(args.place);
  if (piece'''))
# worlds shared
sub('tools/world/src/slice-content.ts',('import { acquiringOf } from','import { acquiringOf, textKeepingOf } from'),('import { capturingOf, reviewingOf,','import { reviewingOf,'),
 ('      derived: w.files("derived", CONTENT_PACKAGE.name),\n      capturing: capturingOf(w),\n',''),('      scheduler: own.scheduler,\n',''),
 ('      acquiring: acquiringOf(w),\n','      text: textKeepingOf(w),\n      acquiring: acquiringOf(w),\n'))
sub('tools/world/src/slice-contradiction.ts',('import { acquiringOf } from','import { interpretingOf, textKeepingOf } from'),('      acquiring: acquiringOf(w),\n','      text: textKeepingOf(w),\n      interpreting: interpretingOf(w),\n'))
sub('tools/world/src/slice-inquiry.ts',('import { acquiringOf, interpretingOf } from','import { interpretingOf, textKeepingOf } from'),('      acquiring: acquiringOf(w),\n','      text: textKeepingOf(w),\n      interpreting: interpretingOf(w),\n'))
sub('packages/app/plane/src/compose.ts',
 ('''      safety,
      acquiring,
      provenance,
      ties,
    }),''','''      safety,
      text,
      acquiring,
      provenance,
      ties,
    }),'''),
 ('''      reviewing,
      acquiring,
      sources,
      bias,''','''      reviewing,
      text,
      interpreting,
      sources,
      bias,'''),
 ('''      withholding,
      acquiring,
      entities,
      money,''','''      withholding,
      text,
      interpreting,
      entities,
      money,'''))
sub('packages/edge/words/test/unmet-types.ts',('starting: ["CitedReaderRegistered", "RegistrationRefused",','starting: ["CitedReaderRegistered", "CopiesGivenInPart", "RegistrationRefused",'))
