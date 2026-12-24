p='test/workers/support.ts'; s=open(p).read()
def cut(a,b):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+s[j:]
def r(a,b):
    global s
    assert a in s,a[:90]; s=s.replace(a,b,1)
r('''// What the cases share: ops called by a caller named, as another package would; questions asked, with evidence and
// accounts of it; a flow declared and documents placed in it; and time let pass, with what falls due run on the way.''','''// What the cases share: ops called by a caller named, as another package would; questions asked, with evidence and
// accounts of it, and concluded on; drafts written, and taken as far as a case that is ready; and time let pass, with
// what falls due run on the way.''')
r('''/** A member's own words, which no machine drafted. */
export const own = (words: string): C.Wording => ({ words, drafted: null });
export const PAGE = { after: null, limit: 200 } as const;
export const NO_SCOPE = { about: [], from: null, to: null } as const;
export const DRAFTED = { draft: `draft-${"0".repeat(32)}`, edited: false } as unknown as NonNullable<
  C.Wording["drafted"]
>;
''','''export const PAGE = { after: null, limit: 200 } as const;
export const ON = { opens: "closed" } as const;

/** Parts of a draft by name, each in the form an op is given it, which its own parser reads. */
type Words = Readonly<Partial<Record<DraftPart, unknown>>>;
type Sentence = DraftSentenceAsked;
/** A sentence as a member gives one. */
export const says = (text: string, given: { readonly cites?: readonly object[]; readonly as?: Sentence["as"] } = {}) =>
  ({ text, cites: [], as: "own_reason", framedBy: null, ...given }) as Sentence;
export const onFinding = (question: string) => ({ to: "finding", question }) as const;
''')
cut('  // ---- a declared flow ----','  const draw = async')
r('  const draw = async','  // ---- the project ----\n\n  const draw = async')
s=s.replace('C.drawOn','drawOn').replace('C.readStance','readStance').replace('C.conclude','conclude_')
r('  /** Concludes for a project on','  /** Concludes for a project on')
s=s.replace('  const conclude = async (','  const conclude = async (')
r('''        falsifier: { none: true },''','''        falsifier: { statement: "Minutes that record a vote." },''')
r('''  /** What projects puts before a member now. */''','''  // ---- a draft, and the case it would be ----

  const shown = (draft: string, who: CallerName = "ann", project: string = TIPS) =>
    done(who, readDraft, { project, draft });
  /** Writes parts of a draft, each over the stamp it has now. */
  async function write(draft: string, words: Words, who: CallerName = "ann", project: string = TIPS): Promise<void> {
    const { parts } = await shown(draft, who, project);
    const put = (Object.keys(words) as DraftPart[]).map((part) => ({
      part,
      words: words[part],
      over: parts[part].stamp,
      began: null,
    }));
    await done(who, writeDraft, { project, draft, parts: put as never });
  }
  /** A draft of a case on one finding, its words written and nothing of its evidence made ready. */
  async function drafted(question: string, project: string = TIPS, of: string | null = null): Promise<string> {
    const { draft } = await done("ann", startDraft, { project, case: of, title: "The harbor lease" });
    const fact = (text: string) => says(text, { cites: [onFinding(question)], as: "fact" });
    await write(
      draft,
      {
        addressed: { to: "the Port Board", for: "a public vote" },
        area: "Port and harbor",
        findings: [{ key: null, question, role: "relied_on" }],
        account: [fact("The lease was not paid.")],
        says: [fact("The lease was not paid.")],
        why_this_subject: [says("Nobody else was looking at it.")],
        scope: [says("It covers one lease.")],
        left_out: { sentences: [says(`We left out what we could not check, ${draft}.`.replace(/, .*/, "."))], exclusions: [] },
        acknowledgment: [says("We went in expecting carelessness.")],
        ...(of === null ? {} : { what_changed: [says("We read it again.")] }),
      },
      "ann",
      project,
    );
    return draft;
  }
  const check = (draft: string, who: CallerName = "ann", project: string = TIPS) =>
    done(who, C.checkCase, { project, draft, ...ON });
  /** What a case still wants, by name. */
  const wants = async (draft: string, project: string = TIPS): Promise<readonly string[]> =>
    [...new Set((await check(draft, "ann", project)).wants.map(({ want }) => want))].sort();
  const faults = async (draft: string, project: string = TIPS): Promise<readonly string[]> =>
    [...new Set((await check(draft, "ann", project)).faults.map((one) => one.check))].sort();

  /** Does what a case still wants of its owner, as a member would who has looked at each. */
  async function ready(draft: string, project: string = TIPS): Promise<void> {
    const on = { project, draft };
    let after: string | null = null;
    do after = (await done("ann", C.readyEvidence, { ...on, after })).next;
    while (after !== null);
    for (const want of (await check(draft, "ann", project)).wants) {
      if (want.want === "credit" && want.for === "publishing")
        await done("ann", C.chooseCredit, {
          on: { ...on, for: "publishing" },
          credit: { level: "name" },
          reason: "I stand by it.",
        });
      if (want.want === "home_details_check") {
        const { shown: over } = await done("ann", C.homeDetails, { ...on, document: want.document });
        await done("ann", C.checkHomeDetails, {
          ...on,
          document: want.document,
          shown: over,
          notPersonal: [],
          marked: [],
        });
      }
      if (want.want === "self_attested_acknowledged")
        await done("ann", C.acknowledgeForCase, {
          ...on,
          shown: want.shown,
          of: { selfAttested: want.document, reason: "The city's own site shows it." },
        });
      if (want.want === "conflict_acknowledged")
        await done("ann", C.acknowledgeForCase, {
          ...on,
          shown: want.shown,
          of: { conflict: want.conflict, finding: want.finding },
        });
      if (want.want === "own_matter_stated")
        await done("ann", C.acknowledgeForCase, { ...on, shown: want.shown, of: { ownMatter: true } });
    }
  }
  /** Prepares a case as it was just checked. */
  async function prepare(draft: string, who: CallerName = "ann", project: string = TIPS) {
    const { over, faults: failing, wants: wanting } = await check(draft, who, project);
    assert.deepEqual({ failing, wanting }, { failing: [], wanting: [] });
    return done(who, C.prepareCase, { project, draft, ...ON, over, noUndeclaredTie: true });
  }
  /** A finding concluded on evidence, a draft of a case on it, and that case checked and held. */
  async function held(words = "Was the harbor lease paid?", project: string = TIPS) {
    const { asked, document } = await evidenced(words, project);
    await conclude(asked, "first", { project }, "ann");
    const draft = await drafted(asked, project);
    await ready(draft, project);
    return { asked, document, draft, prepared: await prepare(draft, "ann", project) };
  }
  /** Where a prepared case stands, as a package above asks. */
  const stands = (preparation: string, project: Id<string> = TIPS) =>
    C.heldStateOf(w.preparing, project, preparation as C.PreparationId);
  /** Why a prepared case is void, `null` for one that is not. */
  const voidedBy = (preparation: string, project: Id<string> = TIPS): readonly string[] | null => {
    const state = stands(preparation, project);
    return state?.is === "void" ? state.why : null;
  };

  /** What this package puts before a member now. */''')
s=s.replace('C.PROJECTS_PACKAGE.name','C.CASE_PREPARATION_PACKAGE.name')
for a in ['flow','place','page','objective','condition']:
    s=s.replace(f'    {a},\n','',1) if f'    {a},\n' in s else s
r('    evidenced,\n    scrutiny,','    evidenced,\n    shown,\n    write,\n    drafted,\n    check,\n    wants,\n    faults,\n    ready,\n    prepare,\n    held,\n    stands,\n    voidedBy,\n    scrutiny,')
r('import { createEntity } from "@civicsmith/substrate-entities";\nimport { declareProgression, placeInStage } from "@civicsmith/substrate-time";\n','import { conclude as conclude_, drawOn, readStance } from "@civicsmith/slice-projects";\nimport { createEntity } from "@civicsmith/substrate-entities";\n')
r('import { attestText,','import {\n  type DraftPart,\n  type DraftSentenceAsked,\n  readDraft,\n  startDraft,\n  writeDraft,\n} from "@civicsmith/slice-case-drafts";\nimport { attestText,')
s=s.replace('''`We left out what we could not check, ${draft}.`.replace(/, .*/, ".")''','''"We left out what we could not check."''')
open(p,'w').write(s)
