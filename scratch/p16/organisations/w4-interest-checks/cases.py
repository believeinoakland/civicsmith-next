import re
p='/home/user/w4-interest-checks/packages/substrate/interest-checks/test/workers/checks.cases.ts'; t=open(p).read()
def r(a,b):
    global t
    assert t.count(a)==1,(a[:70],t.count(a)); t=t.replace(a,b)
r('import { addParticipant, type Event, setStatus } from "@civicsmith/substrate-time";','import { declareTie, setSector } from "@civicsmith/substrate-organisations";\nimport { addParticipant, attest, type Event, holdEvent, setStatus } from "@civicsmith/substrate-time";')
r('import { casesObject } from "@civicsmith/workers-test/cases";\nimport {\n  type CheckCut,\n  type CheckNoticed,\n  checkResults,\n  declareTie,\n','import { casesObject } from "@civicsmith/workers-test/cases";\nimport {\n  CHECK_EXPORT_CLASSES,\n  type CheckCut,\n  type CheckId,\n  type CheckNoticed,\n  checkNoticedBy,\n  checkResults,\n')
r('  setSector,\n  switchCheck,\n','  switchCheck,\n')
r('''        { check, version: 1, derivation: [post, next, contract], denominator: "posts in government", counted: 1 },
''','''        {
          check,
          version: 1,
          derivation: [post, next, contract],
          denominator: "posts in government",
          counted: 1,
          found: "2026-12-21T17:30:00.250Z",
        },
''')
open(p,'w').write(t)
