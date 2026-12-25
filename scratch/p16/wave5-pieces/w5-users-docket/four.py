exec(open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-users-docket/two.py').read().split('# pages')[0])
t=rd('docket/contract.ts')
i=t.index(' *  the record\'s kernel it has its hold, by which'); j=t.index(' */',i)
old=t[i:j]; words=' '.join(x.strip().lstrip('*').strip() for x in old.split('\n'))
out=[];cur=' * '
for w in words.split():
    if len(cur)+1+len(w)>120: out.append(cur);cur=' * '
    cur+=' '+w
out.append(cur); t=t[:i]+'\n'.join(out)+t[j:]; wr('docket/contract.ts',t)
f='case-drafts/test/workers/world.ts'; t=rd(f)
t=one(t,'import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";\n','')
t=one(t,'import { newKey } from "./editions.ts";\n','')
t=one(t,'import { SOURCES_FAMILY, startSourcesFamily } from "@civicsmith/world-sources";','import { newKey } from "@civicsmith/world-published/publishers";\nimport { SOURCES_FAMILY, startSourcesFamily } from "@civicsmith/world-sources";')
i=t.index('const draftsStart: CaseDraftsStart'); t=t[:i]+t[i:].replace('    capturing,\n    sources,','    capturing,\n    inbox,\n    sources,',1)
t=one(t,'    sources,\n    publication,\n    catalog,','    sources,\n    publicDocket,\n    publication,\n    catalog,')
wr(f,t)
f='contradiction/test/workers/world.ts'; t=rd(f)
t=one(t,'import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";\n','')
wr(f,t)
drop={'docket':['substrate-analysis'],'case-drafts':['substrate-analysis'],'contradiction':['substrate-analysis','slice-publication','intake-sources','intake-inbox']}
refs={'docket':['substrate/analysis','intake/sources'],'case-drafts':['substrate/analysis','intake/sources'],'contradiction':['substrate/analysis','slice/publication','intake/sources','intake/inbox']}
for p in drop:
    t=rd(p+'/package.json')
    for d in drop[p]: t=one(t,f'    "@civicsmith/{d}": "workspace:*",\n','')
    wr(p+'/package.json',t)
    t=rd(p+'/test/workers/tsconfig.json')
    for r in refs[p]: t=one(t,'    {\n      "path": "../../../../%s"\n    },\n'%r,'')
    wr(p+'/test/workers/tsconfig.json',t)
wr('case-drafts/test/workers/editions.ts','''// A sound case over records the cases hold, signed by an owner's throwaway key and taken through the published record's
// own steps; an order that withholds something of it; and its deletion.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { EditionRef, EntryBody, OrderedPart } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import {
  type EntryFacts,
  nextEntry,
  type Publishing,
  paperOf,
  placeEntry,
  publishCase,
  type Signer,
  sealing,
  soundCase,
} from "@civicsmith/world-published/publishers";
import type { World } from "./support.ts";
import { actor, TEAM, value } from "./world.ts";

/** What a case is about: its project, its one question, and the papers its finding rests on. */
export type About = {
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly papers: readonly [Id<string>, ...Id<string>[]];
};

const publishing = ({ publicDocket: docket, publication, clock }: World): Publishing => ({
  docket,
  publication,
  clock,
  team: TEAM,
});
const ann = async (w: World): Promise<Signer> => ({ ctx: await w.as("ann"), member: actor("ann"), key: w.key });

/** An id for a case not yet published. */
export const newCase = (w: World): Id<"CASE"> => value(drawCaseId(w.publication));

/** Publishes a case, or the next edition of the one given, with some of its facts put in place of the usual ones. */
export async function publish(w: World, about: About, of: Id<"CASE"> = newCase(w), over: Partial<CaseDocument> = {}) {
  const [first, ...rest] = about.papers;
  const papers = [paperOf(first), ...rest.map(paperOf)] as const;
  const doc = soundCase(publishing(w), of, { ...about, papers }, over);
  await publishCase(publishing(w), await ann(w), doc);
  return { case: of, edition: doc.edition } satisfies EditionRef;
}

/** Places an entry about a case's first edition on its docket, and answers its number. */
const place = async (w: World, of: Id<"CASE">, body: EntryBody, facts: EntryFacts): Promise<number> =>
  placeEntry(publishing(w), await ann(w), nextEntry(publishing(w), of, body), facts);

/** Places an order that seals parts of a case. */
export async function seal(w: World, of: Id<"CASE">, parts: readonly [OrderedPart, ...OrderedPart[]]): Promise<void> {
  const { body, facts } = sealing(parts);
  await place(w, of, body, facts);
}

/** Deletes a case's first edition, for an order that names it whole. */
export async function deleteEdition(w: World, of: Id<"CASE">): Promise<void> {
  const parts = [{ part: "edition" }] as const;
  const { body, facts } = sealing(parts);
  const entry = await place(w, of, { ...body, order: { effect: "delete", parts } } as EntryBody, facts);
  const ground = { is: "court_order", order: { case: of, entry } } as const;
  const reason = "A judge ordered it deleted.";
  await place(w, of, { kind: "deletion", shelf: "listed", ground, reason }, { brings: null });
}
''')
f='case-drafts/test/workers/moving.cases.ts'; t=rd(f)
t=one(t,'''    await place(w, gone, {
      kind: "deletion",
      shelf: "listed",
      ground: { is: "unlawful_to_hold" },
      reason: "It carried what may not be held.",
    });
''','    await deleteEdition(w, gone);\n')
t=one(t,'import { type About, newCase, place, publish, seal } from','import { type About, deleteEdition, newCase, publish, seal } from'); wr(f,t)
f='case-drafts/test/workers/world.ts'; t=rd(f)
t=one(t,'''    team: () => "oakland-team" as TeamSlug,
    displayName''','''    team: () => TEAM,
    displayName'''); print(t.count('"oakland-team" as TeamSlug')); 
t=t.replace('"oakland-team" as TeamSlug','TEAM')
t=one(t,'export const id = (text','/** The team whose copy this is. */\nexport const TEAM = "oakland-team" as TeamSlug;\nexport const id = (text')
wr(f,t)
