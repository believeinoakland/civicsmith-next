p='test/workers/world.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80]); s=s.replace(a,b,n)
r('''// composition root starts them; callers known by name; authority as the cases set it, with its ops on a project's life
// and participants; and projects started over them, last.''','''// composition root starts them; callers known by name; authority as the cases set it; what stands in for the packages
// that rest on this one; and case-preparation started over them all, last.''')
r("The world the cases run in: every package projects depends on","The world the cases run in: every package case-preparation depends on")
r('import { FIND_PACKAGE, registerFocus, registerTeamText, startFind } from "@civicsmith/slice-find";\n','''import {
  CONTRADICTION_ITEMS,
  CONTRADICTION_PACKAGE,
  CONTRADICTION_WORK,
  restingReader as contradictionsResting,
  startContradiction,
} from "@civicsmith/slice-contradiction";
import {
  DOCKET_ITEMS,
  DOCKET_PACKAGE,
  restingReader as docketResting,
  RESPONSE_WORK,
  startDocket,
} from "@civicsmith/slice-docket";
import { FIND_PACKAGE, registerFocus, registerTeamText, startFind } from "@civicsmith/slice-find";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  followsResting,
  startFollowing,
} from "@civicsmith/slice-following";
import { IMPORT_ITEMS, IMPORT_PACKAGE, importsResting, startImport } from "@civicsmith/slice-import";
''')
r('  citedReader,\n','  bindQuestionOpener,\n  citedReader,\n')
r('import { PUBLIC_READ_ITEMS,','''import {
  focusReader,
  PROJECTS_ITEMS,
  PROJECTS_PACKAGE,
  PROJECTS_TYPES,
  projectsTeamTexts,
  standingReader,
  startProjects,
} from "@civicsmith/slice-projects";
import { PUBLIC_READ_ITEMS,''')
r('import { STEP_WORK,','''import {
  ALERT_KEY,
  REGISTER_WORK,
  REGISTERS_BUNDLES,
  REGISTERS_ITEMS,
  REGISTERS_PACKAGE,
  registersResting,
  startRegisters,
} from "@civicsmith/slice-registers";
import { STEP_WORK,''')
r('import {\n  ANALYSIS_PACKAGE,','''import {
  HYPOTHESIS_WORK,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
  restingReader as understandingResting,
} from "@civicsmith/slice-understanding";
import {
  ANALYSIS_PACKAGE,''')
r('import { understandingOf } from "./understanding.ts";\n','')
r('    C.PROJECTS_PACKAGE,\n','    C.CASE_PREPARATION_PACKAGE,\n    PROJECTS_PACKAGE,\n    CONTRADICTION_PACKAGE,\n    DOCKET_PACKAGE,\n    IMPORT_PACKAGE,\n    REGISTERS_PACKAGE,\n    UNDERSTANDING_PACKAGE,\n    LOOKS_PACKAGE,\n')
r('''/** What a case may change of what projects is given. */
export type Options = { readonly start?: Partial<C.ProjectsStart> };''','''/** What a case may change of what this package is given. */
export type Options = { readonly start?: Partial<C.CasePreparationStart> };''')
r('''    defaultBar: null as ReturnType<C.DefaultBarReader>,
    /** Each member's own notes, by name. */
    notes: {} as Record<string, { by: string; text: string }>,
    /** What stands to be looked at under a question, and the feed that tells of it. */
    causes: new Map<string, readonly unknown[]>(),
    moved: [] as { position: number; did: string; question: string }[],
''','''    /** Each member's cover, as the roster has it. */
    covers: { cy: "Heron" } as Record<string, string>,
    /** The team's outward acts and the risk class a member stated, `null` while they can't be read. */
    acts: { acts: [], risk: "undetermined" } as ReturnType<C.OutwardActsReader>,
    /** What the team determined, and how often that changed. */
    determined: {} as Partial<NonNullable<ReturnType<C.DeterminationsForCases["read"]>>>,
    determinedMoves: 0,
''')
r('''        OPERATIONS_PACKAGE.name,
      ],
      resting: [INQUIRY_PACKAGE.name, CASE_DRAFTS_PACKAGE.name],''','''        OPERATIONS_PACKAGE.name,
        FOLLOWING_PACKAGE.name,
        REGISTERS_PACKAGE.name,
      ],
      resting: [
        INQUIRY_PACKAGE.name,
        CONTRADICTION_PACKAGE.name,
        DOCKET_PACKAGE.name,
        FOLLOWING_PACKAGE.name,
        IMPORT_PACKAGE.name,
        REGISTERS_PACKAGE.name,
        UNDERSTANDING_PACKAGE.name,
        CASE_DRAFTS_PACKAGE.name,
        C.CASE_PREPARATION_PACKAGE.name,
      ],''')
s=s.replace('cover: () => null','cover: (member) => (here.covers[member] ?? null) as never')
i=s.index('  const start: C.ProjectsStart = {'); j=s.index('  whole.ctx = value(await admitCaller')
s=s[:i]+'''  const wholeNow = () => {
    if (whole.ctx === null) throw new Error("the whole object is not started yet");
    return whole.ctx;
  };
  const demandKinds = () => ["records_act_order"];
  const contradictions = value(
    startContradiction({
      store: bound(CONTRADICTION_PACKAGE),
      ops: holdOf(CONTRADICTION_PACKAGE),
      record: meaning(CONTRADICTION_PACKAGE),
      scheduler: schedulerOf(CONTRADICTION_PACKAGE),
      work: workOf(CONTRADICTION_PACKAGE, CONTRADICTION_WORK),
      items: value(bindItemPackage(catalog, CONTRADICTION_PACKAGE.name, [...CONTRADICTION_ITEMS] as never)),
      dimension: dimensionOf(CONTRADICTION_PACKAGE),
      opener: value(bindQuestionOpener(held, CONTRADICTION_PACKAGE.name)),
      inquiries: held,
      contents,
      capturing,
      acquiring,
      entities,
      money,
      norms,
      contribute,
      position,
      fence,
      hidden,
      ownMatter: (project) => here.ownMatters.has(project),
      demandKinds,
      whole: wholeNow,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, CONTRADICTION_PACKAGE.name, contradictionsResting(contradictions)));
  const counselMatter = (project: string) => !PROJECTS.includes(id(project)) || here.counsel.has(project);
  const team = () => "oakland-team" as TeamSlug;
  const docket = value(
    startDocket({
      store: bound(DOCKET_PACKAGE),
      ops: holdOf(DOCKET_PACKAGE),
      scheduler: schedulerOf(DOCKET_PACKAGE),
      work: workOf(DOCKET_PACKAGE, [RESPONSE_WORK]),
      items: value(bindItemPackage(catalog, DOCKET_PACKAGE.name, [...DOCKET_ITEMS] as never)),
      sources,
      capturing,
      fetching,
      safety,
      contents,
      inquiries: held,
      contradictions,
      publication,
      contribute,
      owners: active as never,
      counselMatter,
      hidden,
      record: meaning(DOCKET_PACKAGE),
      team,
      jurisdiction,
      demandKinds,
      today: () => at(clock.now()).slice(0, 10),
      clock,
    }),
  );
  value(registerRestingReader(capturing, DOCKET_PACKAGE.name, docketResting(docket)));
  const custody = () => ({ administrators: [actor("ann")], founder: null });
  const zone = () => "America/Los_Angeles";
  const activeProject = (project: string) =>
    PROJECTS.includes(id(project)) && here.turns[project]?.at(-1)?.kind !== "abandoned";
  const following = value(
    startFollowing({
      store: bound(FOLLOWING_PACKAGE),
      ops: holdOf(FOLLOWING_PACKAGE),
      record: corpus(FOLLOWING_PACKAGE as never, [FOLLOW_BUNDLE]),
      scheduler: schedulerOf(FOLLOWING_PACKAGE),
      work: workOf(FOLLOWING_PACKAGE, [FOLLOW_WORK]),
      items: value(bindItemPackage(catalog, FOLLOWING_PACKAGE.name, [...FOLLOWING_ITEMS] as never)),
      fetching,
      capturing,
      safety,
      acquiring,
      provenance,
      looks,
      operating,
      entities,
      time,
      norms,
      obligations,
      view: () => view,
      zone,
      contribute,
      position,
      joined,
      owners: active as never,
      activeProject,
      custody,
      activeMember,
      demandKnown: () => true,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, FOLLOWING_PACKAGE.name, followsResting(following)));
  const registers = value(
    startRegisters({
      store: bound(REGISTERS_PACKAGE),
      derived: value(openFiles(bucket, filesOf, "derived", REGISTERS_PACKAGE.name)),
      ops: holdOf(REGISTERS_PACKAGE),
      record: corpus(REGISTERS_PACKAGE as never, REGISTERS_BUNDLES),
      scheduler: schedulerOf(REGISTERS_PACKAGE),
      work: workOf(REGISTERS_PACKAGE, [REGISTER_WORK]),
      items: value(bindItemPackage(catalog, REGISTERS_PACKAGE.name, [...REGISTERS_ITEMS] as never)),
      secrets: value(bindSecretsPackage(credentials.sealed, REGISTERS_PACKAGE.name, [ALERT_KEY])),
      fetching,
      capturing,
      safety,
      provenance,
      looks,
      operating,
      contents,
      following,
      entities,
      view: () => view,
      listed: () => ({ registers: [], limits: [] }),
      zone,
      contribute,
      position,
      joined,
      owners: active as never,
      activeProject,
      demandKnown: () => true,
      activeMember,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, REGISTERS_PACKAGE.name, registersResting(registers)));
  const importing = value(
    startImport({
      store: bound(IMPORT_PACKAGE),
      files: value(openFiles(bucket, filesOf, "imported")),
      ops: holdOf(IMPORT_PACKAGE),
      record: meaning(IMPORT_PACKAGE),
      scheduler: schedulerOf(IMPORT_PACKAGE),
      items: value(bindItemPackage(catalog, IMPORT_PACKAGE.name, [...IMPORT_ITEMS] as never)),
      fetching,
      capturing,
      safety,
      provenance,
      operating,
      inquiries: held,
      bias,
      publication,
      contribute,
      activeMember,
      position,
      team,
      demandKnown: () => true,
      subjectNamed: () => null,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, IMPORT_PACKAGE.name, importsResting(importing)));
  const understanding = value(
    startUnderstanding({
      store: bound(UNDERSTANDING_PACKAGE),
      ops: holdOf(UNDERSTANDING_PACKAGE),
      record: meaning(UNDERSTANDING_PACKAGE),
      scheduler: schedulerOf(UNDERSTANDING_PACKAGE),
      work: workOf(UNDERSTANDING_PACKAGE, [HYPOTHESIS_WORK]),
      items: value(bindItemPackage(catalog, UNDERSTANDING_PACKAGE.name, [...UNDERSTANDING_ITEMS] as never)),
      dimension: dimensionOf(UNDERSTANDING_PACKAGE),
      opener: value(bindQuestionOpener(held, UNDERSTANDING_PACKAGE.name)),
      inquiries: held,
      contradictions,
      steps,
      publication,
      docket,
      importing,
      contents,
      capturing,
      entities,
      time,
      money,
      norms,
      obligations,
      organisations,
      analysis,
      contribute,
      position,
      joined,
      fence,
      hidden,
      owners,
      custody,
      activeMember,
      demandKinds,
      zone,
      whole: wholeNow,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, UNDERSTANDING_PACKAGE.name, understandingResting(understanding)));
  const stake = (project: string) =>
    PROJECTS.includes(id(project)) ? ((here.stakes[project] ?? { stake: null, since: null }) as never) : null;
  const projects = value(
    startProjects({
      store: value(bindPackage(store, PROJECTS_PACKAGE)),
      ops: holdOf(PROJECTS_PACKAGE),
      record: value(bindRecordPackage(record, scopes.project, PROJECTS_PACKAGE, PROJECTS_TYPES)),
      scheduler: schedulerOf(PROJECTS_PACKAGE),
      items: value(bindItemPackage(catalog, PROJECTS_PACKAGE.name, [...PROJECTS_ITEMS] as never)),
      inquiries: held,
      steps,
      understanding,
      bias,
      caseDrafts,
      publication,
      publicRead,
      operating,
      finding,
      capturing,
      entities,
      time,
      money,
      contribute,
      position,
      joined,
      owners: active as never,
      activeMember,
      activeProject,
      hidden,
      everyProject: () => PROJECTS as never,
      stake,
      defaultBar: () => null,
      jurisdiction,
      demandKinds,
      clock,
      randomness,
      whole: wholeNow,
    }),
  );
  value(registerProjectStanding(operating, standingReader(projects)));
  value(registerFocus(finding, focusReader(projects)));
  for (const text of projectsTeamTexts(projects)) value(registerTeamText(finding, text));

  const start: C.CasePreparationStart = {
    store: value(bindPackage(store, C.CASE_PREPARATION_PACKAGE)),
    ops: holdOf(C.CASE_PREPARATION_PACKAGE),
    scheduler: schedulerOf(C.CASE_PREPARATION_PACKAGE),
    items: value(bindItemPackage(catalog, C.CASE_PREPARATION_PACKAGE.name, [...C.CASE_PREPARATION_ITEMS] as never)),
    caseDrafts,
    publication,
    publicRead,
    docket,
    projects,
    inquiries: held,
    understanding,
    contradictions,
    importing,
    registers,
    network,
    bias,
    looks,
    contents,
    capturing,
    fetching,
    safety,
    acquiring,
    sources,
    provenance,
    entities,
    organisations,
    ties,
    time,
    money,
    analysis,
    norms,
    standards: value(startStandards(holdOf(STANDARDS_PACKAGE), norms)),
    obligations,
    contribute,
    position,
    activeMember,
    counselMatter,
    ownMatter: (project) => here.ownMatters.has(project),
    everyProject: () => PROJECTS as never,
    owners: active as never,
    stake,
    cover: (member) => (here.covers[member] ?? null) as never,
    team,
    jurisdiction,
    demandKinds,
    clock,
    randomness,
    whole: wholeNow,
    ...options.start,
  };
  const preparing = value(C.startCasePreparation(start));
  value(registerRestingReader(capturing, C.CASE_PREPARATION_PACKAGE.name, C.preparationsResting(preparing)));
  // What the packages above give, which have no code yet.
  value(C.registerOutwardActs(preparing, () => here.acts));
  value(
    C.registerDeterminations(preparing, {
      read: () => ({
        determinations: [],
        outcomes: [],
        carried: [],
        drafted: [],
        undetermined: [],
        ended: [],
        waiting: [],
        unseen: false,
        ...here.determined,
      }),
      published: () => undefined,
      movedAfter: (_project, _of, after) => ({
        moved: Number(after ?? 0) < here.determinedMoves,
        next: String(here.determinedMoves),
      }),
    }),
  );
'''+s[j:]
r('''    start,
    projects,
''','''    start,
    preparing,
    projects,
    contradictions,
    sources,
    contents,
    entities,
    looks,
    docket,
''')
r('import { POLICIES_PACKAGE, startPolicies }','import { POLICIES_PACKAGE, startPolicies }')
r('import { linksTo, registerTextReader, startTies','import { STANDARDS_PACKAGE, startStandards } from "@civicsmith/substrate-standards";\nimport { linksTo, registerTextReader, startTies')
open(p,'w').write(s)
