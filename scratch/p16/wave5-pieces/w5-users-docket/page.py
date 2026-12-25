p="docs/engineering/slices/port/owed/w5-users-docket.md"
s=open(p).read()
i=s.index("- `slice/docket`, `slice/case-drafts`, `slice/contradiction`: their worlds still start"); j=s.index("\n",i)+1
new="""- `slice/docket`, `slice/case-drafts`, `slice/contradiction`: this landed before `claude/w4-capture-users-slices`, `w4-capture-users-rest` and `w4-organisations`, by the coordinator's word. Each of the three merges it in, and makes the three worlds, `test/workers/world.ts` in each package, give every family its own handles:
  - *Capture* (the two branches of its users): `const capturing = value(startCapture({ ... }))` becomes `startCaptureFamily`. In the call of `startSourcesFamily`, the line `capture: { capturing, gathering: capturing, withholding: capturing, waitingFiles: waitingFiles(capturing) }` becomes what that starter answered, and the import of `waitingFiles` goes. Those are the only places that this unit added; the others that take capture's handle in these worlds are as they were.
  - *Organisations* (`claude/w4-organisations`): the call of `startOrganisations` gets what the landing asks and loses what it drops, `contribute` among it; `startAnalysisFamily`, just below it, is given `organisations` as it is, until the landing of `substrate/analysis` drops that field.
"""
s=s[:i]+new+s[j:]
open(p,"w").write(s)
