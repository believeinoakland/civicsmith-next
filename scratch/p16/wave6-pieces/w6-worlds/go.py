import re,json
R='/home/user/w6-worlds/packages/slice/'
def sub(s,a,b,n=1,rx=False):
    c=len(re.findall(a,s,re.S)) if rx else s.count(a)
    assert c==n,(a,c)
    return re.sub(a,lambda m:b,s,flags=re.S) if rx else s.replace(a,b)
for p in ['docket','import','case-drafts','steps','standing']:
    st=p=='standing'
    f=R+p+'/test/workers/'+('support.ts' if st else 'world.ts'); s=open(f).read()
    s=sub(s,r'import \{\n  ACQUISITION_ITEMS,[^}]*\} from "@civicsmith/intake-acquisition";\n','',1,True)
    if st: s=sub(s,'import { READING_WORK } from "@civicsmith/intake-interpretation";\n','')
    else: s=sub(s,'import { READING_WORK, registerPurposeWords }','import { registerPurposeWords }')
    s=sub(s,'import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";','import {\n  ACQUISITION_FAMILY,\n  ACQUISITION_FAMILY_FORGETTERS,\n  startAcquisitionFamily,\n} from "@civicsmith/world-acquisition";\nimport { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";')
    if st:
        s=sub(s,'CONTENT_PACKAGE, ACQUISITION_PACKAGE, FILE','CONTENT_PACKAGE, ...ACQUISITION_FAMILY, FILE')
        s=sub(s,'      ACQUISITION_PACKAGE.name,\n','      ...ACQUISITION_FAMILY_FORGETTERS,\n')
    else:
        s=sub(s,'\n    ACQUISITION_PACKAGE,\n','\n    ...ACQUISITION_FAMILY,\n')
        if p=='import': s=sub(s,'[FILE_SAFETY_PACKAGE, ACQUISITION_PACKAGE, CONTENT_PACKAGE, OPERATIONS_PACKAGE].map(({ name }) => name)','[\n FILE_SAFETY_PACKAGE.name,\n ...ACQUISITION_FAMILY_FORGETTERS,\n CONTENT_PACKAGE.name,\n OPERATIONS_PACKAGE.name,\n]')
        else: s=sub(s,'ACQUISITION_PACKAGE.name, CONTENT','...ACQUISITION_FAMILY_FORGETTERS, CONTENT')
    a=s.index('  const acquisition: AcquisitionStart = {'); e='  const acquiring = value(startAcquisition(acquisition));\n'; b=s.index(e)
    blk=s[a:b]
    names='{ text, interpreting, acquiring }'
    blk=sub(blk,'const acquisition: AcquisitionStart = {','const '+names+' = startAcquisitionFamily({')
    w='value(bindWorkPackage(work, of.name, [...kinds] as never))' if st else 'workOf'
    wo=f'    workOf: (of, kinds) => {w},\n' if st else '    workOf,\n'
    blk=sub(blk,'    store: bound(ACQUISITION_PACKAGE),\n    capturing,\n    reviewing,\n    withholding,\n','    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),\n    recordOf: corpus,\n'+wo+'    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),\n    capture: { capturing, reviewing, withholding },\n')
    blk=sub(blk,r'    ops: holdOf\(ACQ.*?\n    view:','    view:',1,True)
    blk=sub(blk,'\n  };\n','\n  });\n')
    s=s[:a]+blk+s[b+len(e):]
    s=sub(s,'textReader(acquiring)','textReader(text)')
    if not st:
        s=sub(s,'registerTextIndex(acquiring','registerTextIndex(text')
        s=sub(s,'registerPurposeWords(acquiring','registerPurposeWords(interpreting')
    s=s.replace('text: acquiring,','text,').replace('interpreting: acquiring,','interpreting,')
    # content's three fields
    s=sub(s,r' +derived: value\(openFiles\((files\.)?bucket, filesOf, "derived", CONTENT_PACKAGE.name\)\),\n +capturing,\n','',1,True)
    s=sub(s,r' +scheduler: schedulerOf\(CONTENT_PACKAGE\),\n','',1,True)
    if p in('import','standing'): s=sub(s,'    contents,\n    acquiring,\n    '+('bias' if p=='import' else 'provenance'),'    contents,\n    '+('bias' if p=='import' else 'provenance'))
    assert not re.search('ACQUISITION_(PACKAGE|ITEMS)|READING_WORK',s)
    open(f,'w').write(s); print(p,[l.strip() for l in s.split('\n') if 'acquiring' in l])
    f=R+p+'/package.json'; s=open(f).read()
    s=sub(s,'    "@civicsmith/world-'+('capture' if st else 'analysis')+'"','    "@civicsmith/world-acquisition": "workspace:*",\n    "@civicsmith/world-'+('capture' if st else 'analysis')+'"')
    s=sub(s,'    "@civicsmith/intake-acquisition": "workspace:*",\n','')
    if st: s=sub(s,'    "@civicsmith/intake-interpretation": "workspace:*",\n','')
    open(f,'w').write(s)
    f=R+p+'/test/workers/tsconfig.json'; s=open(f).read()
    s=sub(s,'    {\n      "path": "../../../../intake/acquisition"\n    },\n','')
    if st: s=sub(s,'    {\n      "path": "../../../../intake/interpretation"\n    },\n','')
    x='    {\n      "path": "../../../../../tools/world-capture"\n'
    s=sub(s,x,'    {\n      "path": "../../../../../tools/world-acquisition"\n    },\n'+x)
    open(f,'w').write(s)
    f=R+p+'/turbo.json'; s=open(f).read()
    k='"$TURBO_ROOT$/tools/world-'+('capture' if st else 'analysis')+'/src/**"'
    s=re.sub(r'(\s*)'+re.escape(k),lambda m:m[1]+'"$TURBO_ROOT$/tools/world-acquisition/src/**",'+m[0] if m[1] else m[0],s)
    open(f,'w').write(s)
