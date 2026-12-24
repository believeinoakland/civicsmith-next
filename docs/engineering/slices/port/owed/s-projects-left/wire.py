import re,json
W='/home/user/wt/s-projects/packages/app/plane/'
p=W+'src/own.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert a in s,a; s=s.replace(a,b,n)
r('import {\n  PUBLIC_READ_PACKAGE,','import { PROJECTS_PACKAGE, PROJECTS_READINGS } from "@civicsmith/slice-projects";\nimport {\n  PUBLIC_READ_PACKAGE,')
r('  CASE_DRAFTS_PACKAGE,\n  GUIDES_PACKAGE,','  CASE_DRAFTS_PACKAGE,\n  PROJECTS_PACKAGE,\n  GUIDES_PACKAGE,')
r('  CASE_DRAFTS_READINGS,\n  GUIDES','  CASE_DRAFTS_READINGS,\n  PROJECTS_READINGS,\n  GUIDES')
open(p,'w').write(s)
p=W+'src/compose.ts'; s=open(p).read()
imp='''import {
  concernsReader,
  factsReader,
  findingsUnderLens,
  focusReader,
  importReader,
  measurements,
  objectiveReader,
  openGapReader,
  PROJECTS_ITEMS,
  PROJECTS_PACKAGE,
  projectPurposeWords,
  projectsTeamTexts,
  projectsTimeline,
  restingReader as projectsResting,
  showStake,
  standingReader,
  startProjects,
} from "@civicsmith/slice-projects";
'''
i=s.index('} from "@civicsmith/slice-public-read";'); j=s.rindex('import',0,i); s=s[:j]+imp+s[j:]
def add(module,*names):
    global s
    m=re.search(r'import \{([^}]*)\} from "'+re.escape(module)+'";',s); assert m,module
    s=s[:m.start()]+'import {'+m[1].rstrip().rstrip(',')+', '+', '.join(names)+' } from "'+module+'";'+s[m.end():]
add("@civicsmith/kernel-authority","registerStakeWatcher","stakeReader")
add("@civicsmith/kernel-instance","teamDefaultBarReader")
add("@civicsmith/slice-import","registerProjects")
add("@civicsmith/slice-looks","registerAuthority")
add("@civicsmith/slice-bias","registerWorkProducts")
add("@civicsmith/slice-registers","registerProjectFacts")
add("@civicsmith/slice-find","registerFocus")
add("@civicsmith/slice-understanding","registerOpenGaps","registerPursuitSource")
add("@civicsmith/substrate-organisations","registerProjectConcerns")
r('''  const guides = kept(
    startGuides({''','''  const stake = stakeReader(members);
  const projects = kept(
    startProjects({
      ...holds(PROJECTS_PACKAGE),
      ...common,
      record: projectsRecord,
      items: itemsOf(PROJECTS_PACKAGE, PROJECTS_ITEMS),
      inquiries,
      steps,
      understanding,
      bias,
      caseDrafts: drafts,
      publication,
      publicRead,
      operating,
      finding,
      capturing,
      entities,
      time,
      money,
      stake,
      defaultBar: teamDefaultBarReader(instance),
    }),
  );
  const guides = kept(
    startGuides({''')
r('kept(registerPurposeWords(acquiring, purposeWordsReader(inquiries)));','''const [ofQuestion, ofProject] = [purposeWordsReader(inquiries), projectPurposeWords(projects)];
  kept(registerPurposeWords(acquiring, (ctx, purpose) => ofQuestion(ctx, purpose) ?? ofProject(ctx, purpose)));''')
r('''    () => registerTimelineSource(time, "steps", stepTimeline(steps)),
''','''    () => registerTimelineSource(time, "steps", stepTimeline(steps)),
    () => registerTimelineSource(time, "projects", projectsTimeline(projects)),
''')
r('''    () => registerTeamDescription(bias, teamDescriptionReader(instance)),
''','''    () => registerTeamDescription(bias, teamDescriptionReader(instance)),
    () => registerWorkProducts(bias, "project_conclusion", findingsUnderLens(projects)),
    () => registerFocus(finding, focusReader(projects)),
    () => registerProjects(importing, importReader(projects)),
    () => registerProjectFacts(registers, factsReader(projects)),
    () => registerProjectConcerns(organisations, concernsReader(projects)),
    () => registerOpenGaps(understanding, openGapReader(projects)),
    () => registerPursuitSource(understanding, "projects", measurements(projects)),
    () => registerAuthority(looks, "objective", objectiveReader(projects)),
    () => registerRestingSources(operating, "objective", projectsResting(projects)),
    () => registerProjectStanding(operating, standingReader(projects)),
''')
s,k=re.subn(r'  // The head knows a project that is deactivated.*?\n  kept\(\n    registerProjectStanding\(.*?\n  \);\n','',s,flags=re.S); assert k==1
r('''    ...OPERATIONS_TEAM_TEXTS,
''','''    ...OPERATIONS_TEAM_TEXTS,
    ...projectsTeamTexts(projects),
''')
r('''  kept(registerMarks(finding, marksReader(following)));
''','''  kept(registerMarks(finding, marksReader(following)));
  // A stake changed is shown beside what is published at once; where it can't be, the projects' own work shows it later.
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  kept(
    registerStakeWatcher(members, async (project) => {
      showStake(projects, project);
    }),
  );
''')
s,k=re.subn(r'  // The record reads a project.s scope only once.*?  recordOf\(CASE_DRAFTS_PACKAGE\);\n','''  // The record reads a project's scope only once some package has bound it there, and what gathers from every scope asks
  // for each project's: the projects' own package binds it before any starts.
  const projectsRecord = recordOf(PROJECTS_PACKAGE);
''',s,flags=re.S); assert k==1
open(p,'w').write(s)
p=W+'package.json'; d=json.load(open(p))
for k in ('dependencies','devDependencies'):
    if '@civicsmith/slice-docket' in d.get(k,{}): d[k]['@civicsmith/slice-projects']='workspace:*'; d[k]=dict(sorted(d[k].items()))
open(p,'w').write(json.dumps(d,indent=2)+'\n')
