import re,json,sys
P=['contradiction','import','case-drafts','docket','steps']
for p in P:
    f=f'packages/slice/{p}/test/workers/world.ts'; s=open(f).read()
    # the start
    m=re.search(r'  const (\w+)(: InquiryStart)? = (value\(\n    startInquiry\()?\{\n(.*?)\n  +\}(\),\n  \))?;\n(  const held = value\(startInquiry\(\w+\)\);\n)?  value\(registerRestingReader\(withholding, INQUIRY_PACKAGE.name, restingReader\(\w+\)\)\);\n.*?citedReader\(\w+\)\)\);\n', s[s.index('store: bound(INQUIRY_PACKAGE)')-120:], re.S)
    off=s.index('store: bound(INQUIRY_PACKAGE)')-120
    body=m.group(4)
    wrapped=m.group(3) is not None
    lines=body.split('\n')
    if wrapped: lines=[l[2:] for l in lines]
    i=[k for k,l in enumerate(lines) if l.strip().startswith('dimensions:')][0]
    assert i==7,(p,i,lines[:9])
    head='''    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),'''
    names={'contradiction':'inquiries, reading, citing, ...family','import':'inquiries, reading, ...family'}.get(p,'inquiries, ...family')
    new=f'  const {{ {names} }} = startQuestionFamily({{\n{head}\n'+'\n'.join(lines[i:])+'''
  });
  for (const name of QUESTION_FAMILY_RESTING) value(registerRestingReader(withholding, name, family.resting));
  value(registerQuestionCheck(credentials.root, family.questionCheck));
  value(registerPurposeWords(interpreting, family.purposeWords));
  value(registerCited(contents, family.cited));
'''
    a,b=off+m.start(),off+m.end()
    s=s[:a]+new+s[b:]
    s=s.replace('inquiries: held,','inquiries,')
    s=s.replace('    INQUIRY_PACKAGE,\n','    ...QUESTION_FAMILY,\n',2) if False else s
    s=re.sub(r'(dependsOn: \[.*?)    INQUIRY_PACKAGE,\n',r'\1    ...QUESTION_FAMILY,\n',s,count=1,flags=re.S)
    s=s.replace('resting: [INQUIRY_PACKAGE.name,','resting: [...QUESTION_FAMILY_RESTING,')
    s=s.replace('value(bindQuestionOpener(inquiries, CONTRADICTION_PACKAGE.name))','family.openerOf(CONTRADICTION_PACKAGE.name)')
    s=re.sub(r'import \{ (bindQuestionOpener, )?VERSION_WORK \} from "@civicsmith/slice-citing";\n','',s)
    s=re.sub(r'import \{ citedReader, purposeWordsReader, questionCheck, restingReader \} from "@civicsmith/slice-question-reading";\n','',s)
    s=re.sub(r'  (INQUIRY_ITEMS|INQUIRY_PACKAGE|INQUIRY_TYPES|type InquiryStart|startInquiry),\n','',s)
    s=re.sub(r'import \{\n?\} from "@civicsmith/slice-inquiry";\n','',s)
    k=s.index('} from "@civicsmith/world-sources"'); k=s.rindex('import',0,k)
    s=s[:k]+'import { QUESTION_FAMILY, QUESTION_FAMILY_RESTING, startQuestionFamily } from "@civicsmith/world-questions";\n'+s[k:]
    if p!='steps':
        s=s.replace('import { keepTime, START, timeless } from "./time.ts";\n','').replace('export * from "./time.ts";','export * from "@civicsmith/clock";')
        k=re.search(r'^import (?!assert|type assert)',s,re.M).start()
        s=s[:k]+'import { keepTime, START, timeless } from "@civicsmith/clock";\n'+s[k:]
    if p in('contradiction','docket'):
        t='const '+('start' if p=='contradiction' else 'contradictionStart')+': ContradictionStart'
        k=s.index(t); j=s.index('    inquiries,\n',k); s=s[:j]+'    inquiries,\n    reading,\n    citing,\n'+s[j+len('    inquiries,\n'):]
        if p=='docket': s=s.replace('const { inquiries, ...family }','const { inquiries, reading, citing, ...family }')
    if p=='import':
        k=s.index('const start: ImportStart'); j=s.index('    inquiries,\n',k); s=s[:j]+'    reading,\n'+s[j+len('    inquiries,\n'):]
        s=s.replace('    inquiries,\n    importing,','    reading,\n    importing,')
        s=s.replace('const { inquiries, reading, ...family }','const { reading, ...family }')
    open(f,'w').write(s)
    # package.json
    f=f'packages/slice/{p}/package.json'; s=open(f).read()
    s=s.replace('    "@civicsmith/world-published": "workspace:*",\n','    "@civicsmith/world-published": "workspace:*",\n    "@civicsmith/world-questions": "workspace:*",\n')
    if p!='steps': s=s.replace('"devDependencies": {\n','"devDependencies": {\n    "@civicsmith/clock": "workspace:*",\n')
    open(f,'w').write(s)
    f=f'packages/slice/{p}/turbo.json'; s=open(f).read()
    s=s.replace('        "$TURBO_ROOT$/tools/world-published/src/**",\n','        "$TURBO_ROOT$/tools/world-published/src/**",\n        "$TURBO_ROOT$/tools/world-questions/src/**",\n')
    if p!='steps': s=s.replace('        "$TURBO_ROOT$/tools/world-acquisition/src/**",\n','        "$TURBO_ROOT$/tools/clock/src/**",\n        "$TURBO_ROOT$/tools/world-acquisition/src/**",\n')
    open(f,'w').write(s)
    f=f'packages/slice/{p}/test/workers/tsconfig.json'; s=open(f).read()
    add=['world-questions']+([] if p=='steps' else ['clock'])
    s=s.rstrip(); assert s.endswith('    }\n  ]\n}')
    s=s[:-len('\n  ]\n}')]+''.join(f',\n    {{\n      "path": "../../../../../tools/{a}"\n    }}' for a in add)+'\n  ]\n}\n'
    open(f,'w').write(s)
