import os
exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/fix1.py').read().split("sub('src/inforce.ts'")[0])
os.chdir('/home/user/w4-norms/packages/substrate/norm-binding')
s=open('src/proposals.ts').read()
a=s.index('/** The norms, passages and events a proposal names, those its'); b=s.index('/** A proposal as held, with who set it aside')
moved=s[a:b]
s=s[:a]+s[b:]
moved=moved.replace('function named(','export function named(').replace('function proposalSeen(','export function proposalSeen(')
moved=moved.replace('''/** Whether the viewer may see the proposal's row''','''/** Whether the viewer may see the proposal's row''')
open('src/proposal-sight.ts','w').write('''// Who may see a proposal: only a viewer who may fully see its project and see every passage, norm and event it names. By
// it the reads of proposals answer one, and whatever a proposal was taken up as names it.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { DetailPart } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { json, textOrNull } from "./shapes.ts";
import { type BindingState, fullySees } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

'''+moved+'''/** The proposal's row where one is held under the id and the viewer may see it, else `null`: hidden and absent alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function proposalRow(state: BindingState, ctx: CallContext, id: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  return row !== undefined && proposalSeen(state, ctx, row) ? row : null;
}
''')
for old,new in [
('''  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("proposal_unknown");''',
'''  const row = proposalRow(state, ctx, args.value.proposal);
  if (row === null) return refuse("proposal_unknown");'''),
('''  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${proposal}`);
  if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("proposal_unknown");''',
'''  const row = proposalRow(state, ctx, proposal);
  if (row === null) return refuse("proposal_unknown");'''),
('''    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || !proposalSeen(state, ctx, row)) return refuse("position_malformed");''',
'''    const row = proposalRow(state, ctx, after);
    if (row === null) return refuse("position_malformed");'''),
]:
    assert old in s; s=s.replace(old,new)
for old,new in [
('''// their own, at most once, with their own reason; and the reads of proposals, each answered only to a viewer who may
// fully see its project and see every passage and norm it names.
''','''// their own, at most once, with their own reason; and the reads of proposals, each answered only to a viewer who may see
// it (\`proposal-sight.ts\`).
'''.replace('\\`','`')),
('''    if (citation === null || reason === null) return "text_malformed";
''','''    if (citation === null || LINE_BREAK.test(citation) || reason === null) return "text_malformed";
'''),
('  isObject,\n  json,\n  keysAre,\n  memberText,\n','  isObject,\n  json,\n  keysAre,\n  LINE_BREAK,\n  memberText,\n'),
('import { type BindingState, fullySees, isMember, runIn }','import { named, proposalRow, proposalSeen } from "./proposal-sight.ts";\nimport { type BindingState, fullySees, isMember, runIn }'),
('''  const uptake = judgeUptake(NORMS_WORK_KIND, args.value.taken);
  if (!uptake.ok) return refuse(uptake.code);
  const content =
    uptake.value.uptake === "as_proposed"
      ? json<C.NormsProposal>(row.proposal)
      : judged(state, ctx, uptake.value.content);
  if (typeof content === "string") return refuse(content);
''','''  const uptake = judgeUptake(NORMS_WORK_KIND, args.value.taken);
  if (!uptake.ok) return refuse(uptake.code);
  const held = json<C.NormsProposal>(row.proposal);
  const content = uptake.value.uptake === "as_proposed" ? held : judged(state, ctx, uptake.value.content);
  if (typeof content === "string") return refuse(content);
  // An edit is of what was proposed: a norm stays a norm, and an adoption an adoption.
  if (Object.keys(content)[0] !== Object.keys(held)[0]) return refuse("arguments_malformed");
'''),
('''  // The project it was made for is the one it is held with, whatever an edit of it names.
  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  const project = textOrNull(row.project) as Id<string> | null;
''',''),
('''      proposal: taking.id,
      project,
''','''      proposal: taking.id,
'''),
]:
    assert s.count(old)==1,old; s=s.replace(old,new)
open('src/proposals.ts','w').write(s)
sub('src/shapes.ts',[('/** The most characters a member\'s reason holds. */','/** What ends a line; a citation holds none. */\nexport const LINE_BREAK = /[\\r\\n\\u2028\\u2029]/;\n/** The most characters a member\'s reason holds. */')])
sub('src/facts.ts',[
('''/** An adoption as held, with its withdrawal. */
export function adoptionFrom(state: BindingState, ctx: CallContext, row: Row): C.Adoption {
  const id = text(row.id);
''','''/** An adoption as held, with its withdrawal, and the proposal it takes up where the call may see it. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
export function adoptionFrom(state: BindingState, ctx: CallContext, row: Row): C.Adoption {
  const id = text(row.id);
  const proposal = textOrNull(row.proposal);
'''),
('    proposal: textOrNull(row.proposal) as ProposalId | null,\n','    proposal: proposal !== null && proposalRow(state, ctx, proposal) !== null ? (proposal as ProposalId) : null,\n'),
('import { accept, refuse } from "./outcome.ts";\n','import { accept, refuse } from "./outcome.ts";\nimport { proposalRow } from "./proposal-sight.ts";\n'),
])
sub('src/binding.ts',[
('''/** The local days an adoption may have started, each `null` where it cannot be told: both where it starts at an event
 *  with no date the call may read, and the last where a start is stated but the event that adopts has none, as while it
 *  is put off, since what was to be adopted there is not known to have been. */
''','''/** The local days an adoption may have started, each `null` where that end cannot be told: both where it starts at an
 *  event with no date the call may read. And whether the event that adopts has no such date, as while it is put off,
 *  since what was to be adopted there is not known to have been. */
'''),
('''): { readonly earliest: string | null; readonly latest: string | null } {
  const start =''','''): { readonly earliest: string | null; readonly latest: string | null; readonly unadopted: boolean } {
  const start ='''),
('''  return act.event !== undefined && state.whenOf(ctx, act.event) === null ? { ...stated, latest: null } : stated;
''','''  return { ...stated, unadopted: act.event !== undefined && state.whenOf(ctx, act.event) === null };
'''),
('''    const { earliest, latest } = adoptionStart(state, ctx, row);
    const started = latest !== null && earliest !== null && date >= latest;
''','''    const { earliest, latest, unadopted } = adoptionStart(state, ctx, row);
    const started = !unadopted && latest !== null && date >= latest;
'''),
('''      const start = adoptionStart(state, ctx, one);
      return {
        adoption: adoptionFrom(state, ctx, one),
        start: start.earliest === null || start.latest === null ? null : { first: start.earliest, last: start.latest },
      };
''','''      const { earliest, latest, unadopted } = adoptionStart(state, ctx, one);
      const undated = unadopted || (earliest === null && latest === null);
      return { adoption: adoptionFrom(state, ctx, one), start: undated ? null : { first: earliest, last: latest } };
'''),
('''        passages: [json(row.cites)],
      }));
  },
''','''        passages: [json(row.cites)],
      }));
  },
  proposalSeen: (ctx, proposal) => proposalRow(state.serve(), ctx, proposal) !== null,
'''),
('import { calendarDate, dayBand, json, text } from "./shapes.ts";','import { proposalRow } from "./proposal-sight.ts";\nimport { calendarDate, dayBand, json, text } from "./shapes.ts";'),
])
sub('src/resting.ts',[
('''      // A fact is seen only with every norm it names.
      if (goes && norms[0] !== undefined && norms.every((norm) => document(norm as Id<string>) !== "hidden"))
        resting.add(norms[0]);
''','''      // A fact is seen only with everything it names.
      const seen =
        [...norms, ...passages.map((one) => one.document)].every((one) => document(one as Id<string>) !== "hidden") &&
        events.every((one) => event(one as Id<string>) !== "hidden");
      if (goes && seen && norms[0] !== undefined) resting.add(norms[0]);
'''),
])
sub('contract.ts',[
("kind's detail (a standard's edition, local amendments and mode), the member, the instant, the reason, the proposal\n *  it takes up, and its withdrawal or `null`. */",
 "kind's detail (a standard's edition, local amendments and mode), the member, the instant, the reason, the proposal\n *  it takes up (`null` too to a viewer who may not see that proposal), and its withdrawal or `null`. */"),
("(one day for a date,\n *  an event's band of days, each bound inclusive), or `null` where the event it starts at,",
 "(one day for a date,\n *  an event's band of days, each bound inclusive, and `null` where the band is open there), or `null` where the event it starts at,"),
("  readonly start: { readonly first: string; readonly last: string } | null;","  readonly start: { readonly first: string | null; readonly last: string | null } | null;"),
("in which case it","in which case it") if False else ("/** Takes the acceptance of a proposal (as proposed, edited, or in the member's own words; a norm's acceptance carries","/** Takes the acceptance of a proposal (as proposed, edited, or in the member's own words, what it proposes staying of\n *  the kind it is, a norm a norm, else `arguments_malformed`; a norm's acceptance carries"),
])
