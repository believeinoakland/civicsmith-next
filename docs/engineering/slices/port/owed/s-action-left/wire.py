import re,json
R='/home/user/wt/s-action/packages/app/plane/'
def sub(s,a,b,n=1):
    assert a in s, a[:90]
    return s.replace(a,b,n)
p=R+'src/own.ts'; s=open(p).read()
s=sub(s,'import { AI_ACCOUNTS_PACKAGE,','import { ACTION_PACKAGE, ACTION_READINGS } from "@civicsmith/slice-action";\nimport { AI_ACCOUNTS_PACKAGE,')
i=s.index('export const PACKAGES'); j=s.index('\n]',i); s=s[:j]+'\n  ACTION_PACKAGE,'+s[j:]
i=s.index('export const READINGS'); j=s.index('\n]',i); s=s[:j]+'\n  ACTION_READINGS,'+s[j:]
i=s.index('export const RESTING'); j=s.index('\n]',i); s=s[:j]+'\n  ACTION_PACKAGE,'+s[j:]
open(p,'w').write(s)
p=R+'src/compose.ts'; s=open(p).read()
s=sub(s,'import {\n  ACCOUNT','import {\n  ACCOUNT') if False else s
imp='''import {
  ACTION_ITEMS,
  ACTION_PACKAGE,
  ACTION_TEAM_TEXTS,
  ACTION_TYPES,
  ACTION_WORK,
  actionDeadlines,
  actionKindReader,
  actionReader,
  actionTimeline,
  type CaseReader,
  holdCheck,
  ownActsReader,
  ownSendingCheck,
  registerRemovedUnderHold,
  requestsSent,
  restingReader as actionsResting,
  startActions,
} from "@civicsmith/slice-action";
'''
k=re.search(r'import \{[^}]*\} from "@civicsmith/slice-ai-accounts";',s).start()
s=s[:k]+imp+s[k:]
def addimport(s,pkg,*names):
    m=re.search(r'import \{([^}]*)\} from "@civicsmith/'+pkg+'";',s); assert m,pkg
    have=m.group(1).strip().rstrip(',')
    return s[:m.start()]+'import { '+have+', '+', '.join(n for n in names if n.split(' as ')[0] not in re.split(r'[\s,]+',have))+' } from "@civicsmith/'+pkg+'";'+s[m.end():]
for pkg,*n in [("kernel-store","registerHoldCheck"),("slice-inquiry","bindQuestionOpener","questionsExpungedUnderHold"),("slice-steps","registerActionReader","stepsExpungedUnderHold"),
 ("slice-publication","publishedCases","type PublishedPosition","publishedRemovedUnderHold"),("intake-capture","expungedUnderHold as documentsExpungedUnderHold"),("intake-sources","expungedUnderHold as sourcesExpungedUnderHold"),
 ("slice-case-drafts","draftsExpungedUnderHold"),("slice-content","observationsExpungedUnderHold"),("slice-contradiction","contradictionsExpungedUnderHold"),("slice-docket","docketExpungedUnderHold"),
 ("slice-determinations","determinationsExpungedUnderHold","registerOwnActs"),("slice-following","followWordsExpungedUnderHold"),("slice-guides","guideWordsExpungedUnderHold"),("slice-import","importsExpungedUnderHold"),
 ("slice-looks","wordsExpungedUnderHold"),("slice-operations","standingWordsExpungedUnderHold"),("slice-registers","rowsRemovedUnderHold"),("substrate-obligations","registerTriggerSource")]:
    if pkg=="kernel-store" and not re.search(r'\} from "@civicsmith/kernel-store";',s): raise SystemExit("no kernel-store import")
    s=addimport(s,pkg,*n)
s=sub(s,'} from "./own.ts";','} from "./own.ts";\nimport { ofProjects, ofTeam } from "./removals.ts";')
# determinations handle
if 'const determinations = kept(' not in s:
    s=re.sub(r'(  //[^\n]*\n)*  kept\(\n    startDeterminations\(','  const determinations = kept(\n    startDeterminations(',s,1)
s=sub(s,'  const guides = kept(\n    startGuides({','''  // A case is held once it is published. One only prepared is held by its project until the package that prepares it is
  // here.
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  const cases: CaseReader = (_ctx, project, id) => {
    if (typeof project !== "string") return null;
    let after: PublishedPosition | null = null;
    do {
      const page = publishedCases(publication, project as Id<string>, after, 200);
      const found = page.items.find((one) => one.case === id);
      if (found !== undefined) return { case: found.case, project: found.project };
      after = page.next;
    } while (after !== null);
    return null;
  };
  const actions = kept(
    startActions({
      ...holds(ACTION_PACKAGE),
      ...common,
      record: recordOf(ACTION_PACKAGE, ACTION_TYPES),
      work: workOf(ACTION_PACKAGE, [ACTION_WORK]),
      items: itemsOf(ACTION_PACKAGE, ACTION_ITEMS),
      opener: kept(bindQuestionOpener(inquiries, ACTION_PACKAGE.name)),
      determinations,
      inquiries,
      steps,
      docket,
      norms,
      time,
      entities,
      organisations,
      obligations,
      cases,
      caseDrafts: drafts,
      profiles: profiles.jurisdiction,
    }),
  );
  const guides = kept(
    startGuides({''')
s=sub(s,'actionKinds: profiles.actionKinds,','actionKinds: actionKindReader(actions),')
s=sub(s,'  // ---- the slots: what one package makes for another ----\n','''  // ---- the slots: what one package makes for another ----

  kept(registerHoldCheck(bound.store, holdCheck(actions)));
  kept(registerActionReader(steps, actionReader(actions)));
  kept(registerOwnActs(determinations, ownActsReader(actions)));
  for (const [name, source] of [
    ["capture", ofTeam((after, limit) => documentsExpungedUnderHold(capturing, after, limit))],
    ["sources", ofTeam((after, limit) => sourcesExpungedUnderHold(sources, after, limit))],
    ["looks", ofTeam((after, limit) => wordsExpungedUnderHold(looks, after, limit))],
    ["content", ofTeam((after, limit) => observationsExpungedUnderHold(contents, after, limit))],
    ["inquiry", ofTeam((after, limit) => questionsExpungedUnderHold(inquiries, after, limit))],
    ["contradiction", ofTeam((after, limit) => contradictionsExpungedUnderHold(contradictions, after, limit))],
    ["steps", ofTeam((after, limit) => stepsExpungedUnderHold(steps, after, limit))],
    ["determinations", ofTeam((after, limit) => determinationsExpungedUnderHold(determinations, after, limit))],
    ["publication", ofTeam((after, limit) => publishedRemovedUnderHold(publication, after, limit))],
    ["import", ofTeam((after, limit) => importsExpungedUnderHold(importing, after, limit))],
    ["docket", ofTeam((after, limit) => docketExpungedUnderHold(docket, after, limit))],
    ["registers", ofTeam((after, limit) => rowsRemovedUnderHold(registers, after, limit))],
    ["following", ofTeam((after, limit) => followWordsExpungedUnderHold(following, after, limit))],
    ["operations", ofTeam((after, limit) => standingWordsExpungedUnderHold(operating, after, limit))],
    ["guides", ofTeam((after, limit) => guideWordsExpungedUnderHold(guides, after, limit))],
    [
      "case-drafts",
      ofProjects(everyProject, (project) => (after, limit) => draftsExpungedUnderHold(drafts, project, after, limit)),
    ],
  ] as const)
    kept(registerRemovedUnderHold(actions, name, source));
''')
s=sub(s,'    [CASE_DRAFTS_PACKAGE.name]: draftsResting(drafts),','    [CASE_DRAFTS_PACKAGE.name]: draftsResting(drafts),\n    [ACTION_PACKAGE.name]: actionsResting(actions),')
s=sub(s,'    () => registerLiveDeadlines(time, "obligations", liveDeadlines(obligations)),','''    () => registerTimelineSource(time, "team_acts", actionTimeline(actions)),
    () => registerLiveDeadlines(time, "obligations", liveDeadlines(obligations)),
    () => registerLiveDeadlines(time, "action_clocks", actionDeadlines(actions)),
    () => registerTriggerSource(obligations, "requests_sent", requestsSent(actions)),''')
s=sub(s,'    () => registerTextOriginCheck(policies, "member_account", memberAccounts(contents)),','    () => registerTextOriginCheck(policies, "member_account", memberAccounts(contents)),\n    () => registerTextOriginCheck(policies, "team_sending", ownSendingCheck(actions)),')
s=sub(s,'    ...OPERATIONS_TEAM_TEXTS,','    ...OPERATIONS_TEAM_TEXTS,\n    ...ACTION_TEAM_TEXTS,')
open(p,'w').write(s)
p=R+'package.json'; d=json.load(open(p)); d['dependencies']['@civicsmith/slice-action']='workspace:*'; d['dependencies']=dict(sorted(d['dependencies'].items())); open(p,'w').write(json.dumps(d,indent=2)+"\n")
