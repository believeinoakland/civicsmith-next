exec(open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-users-docket/two.py').read().split('# pages')[0])
f='public-read/test/workers/support.ts'; t=rd(f)
def cut(t,a,b,new=''):
    i=t.index(a); j=t.index(b,i); return t[:i]+new+t[j:]
t=one(t,'''record it reads, as the composition root starts both, with a pretended domain and pretended openings; a sound case
// and its files; owners' throwaway keys, whose signatures are made as `ssh-keygen` makes them; and the steps by which an
// act is published.''','''record it reads, as the composition root starts both, with a pretended domain and pretended openings; a sound case
// and its files; owners' throwaway keys; and the acts an owner publishes with them.''')
t=cut(t,'import {\n  caseRatifyStatement,','import type { Fetching','import type { SshPublicKey } from "@civicsmith/found-signatures";\n')
t=cut(t,'// ---- keys ----','// ---- a sound case ----','const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);\n\n')
t=cut(t,'import {\n  appendDocketEntry,','import { type Opening,','''import type {
  CapturedAsSent,
  DocketEntry,
  EntryBody,
  EntryCapture,
  OrderEffect,
  OrderedPart,
  PublicDocket,
} from "@civicsmith/slice-public-docket";
import { drawCaseId, nextEdition, type Publication, type PublishedReceipt } from "@civicsmith/slice-publication";
''')
t=one(t,'import type { CasesEnv } from "@civicsmith/workers-test/cases";\n','''import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { startPublishedFamily } from "@civicsmith/world-published";
import {
  carry as carryFor,
  clearingEdition,
  held,
  type Key,
  newKey,
  nextEntry,
  type Publishing,
  placeEntry,
  publishCase,
  type Signer,
} from "@civicsmith/world-published/publishers";
''')
t=one(t,'  writeCaseDocument,\n','')
t=one(t,'export function value<T,','export { bytesOf, held } from "@civicsmith/world-published/publishers";\n\nexport function value<T,')
t=t.replace('"harbor-watch" as TeamSlug','TEAM')
t=one(t,'export const PROJECT = id','const TEAM = "harbor-watch" as TeamSlug;\nexport const PROJECT = id')
t=one(t,'  readonly publication: Publication;\n','  readonly publication: Publication;\n  readonly docket: PublicDocket;\n')
t=cut(t,'  const publication = value(\n    startPublication({','  const catalog =','''  const { docket, publication } = startPublishedFamily({
    holds: (of) => ({
      store: value(bindPackage(store, of)) as PackageStore,
      ops: value(bindOpsPackage(ops, of)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of, types) => value(bindRecordPackage(recordKernel, stores.published, of, types)),
    files: value(openFiles(env.FILES, name, "published")),
    clock,
    team: () => now.team,
    displayName: () => "Harbor Watch, as it was",
    projects: (project) => {
      const owners = now.owners.get(project);
      return owners === undefined ? null : { owners };
    },
  });
''')
t=one(t,'    publication,\n    network:','    publication,\n    docket,\n    network:')
t=one(t,'    publication,\n    publicRead,','    publication,\n    docket,\n    publicRead,')
t=cut(t,'/** Every signature of an edition, by one member\'s key. */','export const newCase','''const publishing = ({ docket, publication, clock }: World): Publishing => ({ docket, publication, clock, team: TEAM });
const signer = (w: World, member: Actor): Signer => ({ ctx: w.ctx, member, key: keyOf(w, member) });

export const now = (w: World): Instant => instantAt(w.clock.now(), "millisecond");

/** Verifies and clears an edition, and answers what clearing it does. */
export const clearing = (w: World, doc: CaseDocument, by: Actor = ANA_M) =>
  clearingEdition(publishing(w), signer(w, by), doc, now(w));

/** Carries every file an act owes. */
export const carry = (w: World, crossing: Parameters<typeof carryFor>[1]): Promise<void> =>
  carryFor(publishing(w), crossing);

/** Takes an edition through every step. */
export const publish = (w: World, doc: CaseDocument, by: Actor = ANA_M): Promise<PublishedReceipt> =>
  publishCase(publishing(w), signer(w, by), doc, now(w));

''')
t=one(t,'export const today = (w: World): string => now(w).slice(0, 10);\n','')
t=one(t,'effect: "remove" | "redact" | "seal",','effect: OrderEffect,')
i=t.index('/** The next entry of a case\'s docket. */')
t=t[:i]+'''/** The document whose captured copy a body states: one of its own for each file, and none where it states no copy. */
const broughtBy = (body: EntryBody): Id<string> | null =>
  "captured" in body && body.captured !== null ? id(`INFO-2026-${body.captured.sha256.slice(0, 16)}`) : null;

/** Takes an entry through every step, and returns its number. */
export const place = (
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
): Promise<number> =>
  placeEntry(publishing(w), signer(w, ANA_M), nextEntry(publishing(w), of, body, over), { brings: broughtBy(body) });

/** Deletes a case's first edition for an order that names it whole, and returns the number of the entry that does. */
export async function deleteOrdered(w: World, of: Id<"CASE">): Promise<number> {
  const entry = await place(w, of, order("delete", [{ part: "edition" }]));
  return place(w, of, { ...deletion(), ground: { is: "court_order", order: { case: of, entry } } } as EntryBody);
}
'''
wr(f,t)
f='public-read/test/workers/deleted.cases.ts'; t=rd(f)
t=one(t,'    const by = { case: of, entry: await place(w, of, deletion()) };\n    const at','    const by = { case: of, entry: await deleteOrdered(w, of) };\n    const at')
t=one(t,'    const by = { case: of, entry: await place(w, of, deletion()) };\n    const early','    const by = { case: of, entry: await deleteOrdered(w, of) };\n    const early')
t=one(t,'  deletion,\n','  deleteOrdered,\n  deletion,\n')
wr(f,t)
# docket
f='docket/test/workers/support.ts'; t=rd(f)
t=one(t,'export const MINUTES = "The Board','''/** Enters an order that a case's first edition be deleted whole, and answers the ground it is. */
export async function deletionOrdered(w: World, of: EditionRef["case"]): Promise<C.DeletionAsked["ground"]> {
  const asked: C.OrderAsked = {
    place: "court_order",
    case: of,
    editions: 1,
    document: await w.read(`It is ordered that ${of} be deleted.\\n`),
    origin: "served on the team",
    carries: false,
    order: { effect: "delete", parts: [{ part: "edition" }] },
    says: "A judge ordered it deleted.",
    drafted: null,
    filing: null,
  };
  const { entry } = await w.done("bo", C.enterCourtOrder, await w.signed(asked));
  return { courtOrder: { case: of, entry } };
}
export const MINUTES = "The Board''')
wr(f,t)
f='docket/test/workers/going-on.cases.ts'; t=rd(f)
t=one(t,'const ground = { unlawful: [fileOf(MINUTES)] } as const;','const ground = await deletionOrdered(w, third.case);')
t=one(t,'assert.equal(entries(w, third.case), 1);','assert.equal(entries(w, third.case), 2, "the order, and one deletion");')
t=one(t,'entries(w, third.case)], [1, 1, 1]','entries(w, third.case)], [1, 1, 2]')
wr(f,t)
f='docket/test/workers/orders.cases.ts'; t=rd(f)
t=one(t,'await remove(w, deletion(on));\n','await remove(w, deletion(on, { ground: await deletionOrdered(w, on) }));\n')
wr(f,t)
f='docket/test/workers/told.cases.ts'; t=rd(f)
t=one(t,'''        ground: { unlawful: [fileOf(MINUTES)] },
        reason: "It showed something nobody may hold.",''','''        ground: await deletionOrdered(w, of),
        reason: "A judge ordered it deleted.",''')
t=one(t,'''        [`${of}#entry-2`, "entry_deletion", "2026-12-23"],''','''        [`${of}#entry-2`, "entry_court_order", "2026-12-23"],
        [`${of}#entry-3`, "entry_deletion", "2026-12-23"],''')
t=one(t,'second)).length, 3)','second)).length, 4)')
wr(f,t)
