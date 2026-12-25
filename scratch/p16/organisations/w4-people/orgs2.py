import re
def rd(f): return open(f).read()
def wr(f,s): open(f,'w').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
def cut(s,a,b,new=''):
    i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
c=rd('contract.ts')
c=cut(c,'// The contract of','import type { DateTime','''// The contract of `substrate/organisations`: the organizations and people dimension's lines. It holds the structure of
// bodies and offices, and who held each post, as lines: dated, cited claims between two entities, graded in two parts,
// from a closed list of kinds. A member's own declared tie is an ordinary line on the member's handle, sourced to
// their own declaration, with its narrow sight, widened only by the member's own disclosure to a project or a case's;
// the machine matches ties against projects for their member and administrators alone. It holds too what sector an
// organization is in, which profile's entry seeded an office, and what the assistant proposes in the dimension. What
// else the record holds of a person is `substrate/people`'s, and interest checks are `substrate/interest-checks`'; both
// stand above and read lines here. It reads money for the vendors a tie is matched against, and asks analysis, the
// inquiry and the projects' owner only through the slots below. Team-wide, in the meaning scope.

''')
for n in 'claimIdentity IDENTITY_CLAIM_ID IDENTITY_CLAIM_TYPE identityOf linkSourceToPerson PERSON_FACT_ID PERSON_FACT_TYPE personAt personFactsOf recordPersonFact samePersonCandidates sourceLinksOf withdrawIdentityClaim withdrawPersonFact registerBindingReader registerSourceReader'.split():
    c=sub(c,f'  {n} as {n}Impl,\n','')
c=sub(c,', personFactsListed as personFactsListedImpl }',' }')
c=sub(c,'  linesMark as linesMarkImpl,\n','  lineSeenBy as lineSeenByImpl,\n  linesMark as linesMarkImpl,\n')
c=cut(c,'/** What organisations declares to the store','// canon:3yeakw','''/** What organisations declares to the store and to ops: its name, the meaning scope, its tables, its id kinds (the
 *  line's, and one whose ids mark its own rows and are answered as positions alone) and its dependencies. */
''')
c=cut(c,'/** The kinds of record this dimension holds','// canon:j328nb','''/** The kinds of record this dimension holds, each with its export class: lines are exported, each with its citation;
 *  members' declared ties, their disclosures and what the machine noticed of them never; whom a line removed for good
 *  led from, to administrators alone. Read by the slice that exports or shares a pack. Declared ties are kept in
 *  tables apart from every other line's, so each table holds one class. */
''')
# PassageAsked passed on, before recordLine's section
i=c.index('/** A line\'s withdrawal') if '/** A line\'s withdrawal' in c else None
wr('contract.ts',c)

s=rd('src/tables.ts')
s=sub(s,'''Every row is team data a whole-store purge clears. A
// line, a claim and a person fact are never changed in place but by their withdrawal, kept beside them; the tables an
// expunging reaches declare the key it names, so its tombstone holds no content.''','''Every row is team data a whole-store purge clears. A
// line is never changed in place but by its withdrawal, kept beside it; the tables an expunging reaches declare the key
// it names, so its tombstone holds no content.''')
s=cut(s,'/** Every identity claim, in the order made','/** Every proposal received')
s=cut(s,'  IDENTITY_CLAIM,\n  PERSON_FACT,','  PROPOSAL,\n]')
s=sub(s,'/** Every tie a member declared, in the order','''/** What is kept of each line expunged, but a declared tie, beside its tombstone: an opaque id of its own, the line's id,
 *  which the tombstone's key holds, the entity the line led from, and the document (as JSON, with none where it cited
 *  none) and events it was seen by. Which entity it led to is not kept: with both, the row would say the line. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const LINE_REMOVED = table(
  "line_removed",
  "administrators_only",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, line TEXT NOT NULL, entity TEXT NOT NULL, documents TEXT NOT NULL, events TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_line ON ${t} (line)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity)`,
  ]),
);

/** Every tie a member declared, in the order''')
s=sub(s,'  LINE_WITHDRAWAL,\n  MEMBER_TIE,','  LINE_WITHDRAWAL,\n  LINE_REMOVED,\n  MEMBER_TIE,')
wr('src/tables.ts',s)

s=rd('src/declare.ts')
s=cut(s,'// A claim and a person fact are seen','/** The record types organisations','''/** The kind of the ids by which organisations' own rows are told apart where nothing they say may be: what is kept of a
 *  line removed. */
export const ROW_ID: IdKind<"ORK"> = must(declareIdKind("ORK", "opaque", null, false), "the row id kind");

''')
s=cut(s,'/** The record types organisations','// canon:3yeakw','''/** The record type organisations answers to a search as. */
export const LINE_TYPE = must(parseObjectTypeName("line"), "the line's record type");

''')
s=sub(s,'Object.freeze([LINE_ID, IDENTITY_CLAIM_ID, PERSON_FACT_ID])','Object.freeze([LINE_ID, ROW_ID])')
s=cut(s,'// canon:dk21v7','/** The entity kinds that are organisations')
s=sub(s,'''  identity_claim: "exported",
  person_fact: "exported",
  contact: "never",
''','''  line_removed: "administrators_only",
''')
s=sub(s,'  source_link: "never",\n','')
s=cut(s,'// ---- identity ----','// ---- expunging ----')
wr('src/declare.ts',s)

s=rd('src/start.ts')
s=sub(s,'''// Starting organisations: its lines, claims and person facts registered as row kinds with `kernel/record`, its kinds
// and their read with `kernel/dimension`, its consumer with `kernel/scheduler`, every op provided, and its handle
// made.''','''// Starting organisations: its lines registered as a row kind with `kernel/record`, its kinds and their read with
// `kernel/dimension`, its consumer with `kernel/scheduler`, every op provided, and its handle made.''')
s=sub(s,'import { sql } from "@civicsmith/kernel-store";\n','')
s=sub(s,'  ClaimKind,\n','')
s=cut(s,'import {\n  claimIdentityRun','import { importSourceLinesRun')
s=cut(s,'import {\n  factRow','import {\n  acceptOrganisationsProposalRun')
s=sub(s,'  personAtRun,\n','')
s=sub(s,'import { IDENTITY_CLAIM } from "./tables.ts";\n','')
s=sub(s,'''A line, a claim and a person fact are row kinds whose resolver
 *  answers one only where the call may see what it rests on;''','''A line is a row kind whose resolver answers one only where the
 *  call may see what it rests on;''')
s=cut(s,'  const rowKinds = [','  const names = kindsToRegister','''  const rowKind = registerRowKind(state.record, D.LINE_ID, (id, ctx) => {
    const row = lineRow(state, id);
    return row !== null && !isTie(row) && lineView(state, ctx, row, "no ties") !== null;
  });
  if (!rowKind.ok) return refuse("registration_refused", { kernel: "record", kernelCode: rowKind.code });
''')
s=sub(s,'[D.LINE_TYPE, D.IDENTITY_CLAIM_TYPE, D.PERSON_FACT_TYPE]','[D.LINE_TYPE]')
s=sub(s,'    identity: pick<ClaimKind>(D.CLAIM_KINDS, "identity_"),\n','')
s=cut(s,'    provide(D.claimIdentity','    provide(D.expunge,')
wr('src/start.ts',s)

s=rd('src/handle.ts')
s=sub(s,'  BindingReader,\n','');s=sub(s,'  ClaimKind,\n','');s=sub(s,'  SourceReader,\n','')
s=cut(s,'export function registerBindingReader','export function registerRosterSource')
s=cut(s,'export function registerSourceReader','export function registerPositionReader')
s=sub(s,'  readonly identity: Readonly<Record<ClaimKind, RelationshipKindName>>;\n','')
s=sub(s,'    identity: Object.fromEntries(names.identity) as Record<ClaimKind, RelationshipKindName>,\n','')
wr('src/handle.ts',s)

s=rd('src/state.ts')
s=sub(s,'  BindingReader,\n','');s=sub(s,'  ClaimKind,\n','');s=sub(s,'  SourceReader,\n','')
s=sub(s,'  bindings: BindingReader | null;\n','');s=sub(s,'  sources: SourceReader | null;\n','')
s=sub(s,'    bindings: null,\n','');s=sub(s,'    sources: null,\n','')
s=sub(s,'  readonly identity: ReadonlyMap<ClaimKind, RelationshipKindName>;\n','')
wr('src/state.ts',s)

s=rd('src/readings.ts')
s=sub(s,'  IDENTITY_CLAIM,\n','');s=sub(s,'  PERSON_FACT,\n','');s=sub(s,'  LINE_WITHDRAWAL,\n','  LINE_REMOVED,\n  LINE_WITHDRAWAL,\n')
s=sub(s,'    [IDENTITY_CLAIM.name]: SAYS_NOTHING,\n    [PERSON_FACT.name]: SAYS_NOTHING,\n','')
s=sub(s,'    [LINE_WITHDRAWAL.name]: SAYS_NOTHING,\n','    [LINE_WITHDRAWAL.name]: SAYS_NOTHING,\n    [LINE_REMOVED.name]: SAYS_NOTHING,\n')
wr('src/readings.ts',s)

s=rd('src/structure.ts')
s=cut(s,'/** The kinds a person as of a date reads','/** Whether a person fact holds'); s=s[:s.index('/** Whether a person fact holds')].rstrip()+'\n'
s=sub(s,'''a
// person's career, an organisation's staffing beside its rosters, and a person as of a date. None reads a member's
// declared tie, and each read cut at the fan-out bound says so.''','''a
// person's career, and an organisation's staffing beside its rosters. None reads a member's declared tie, and each read
// cut at the fan-out bound says so.''')
s=sub(s,'import { bounds, type DateTime }','import type { DateTime }')
s=sub(s,'import type { CallContext, ForeignCode, OffendingItems }','import type { CallContext, OffendingItems }')
s=sub(s,'''import type {
  Binding,
  HolderAt,
  Line,
  LineKind,
  ObligationsUnread,
  PersonAt,
  PersonFact,
  ProceedingParties,''','''import type {
  HolderAt,
  Line,
  LineKind,
  ProceedingParties,''')
s=sub(s,'  parsePersonAt,\n','');s=sub(s,'import { factsOfPerson } from "./people.ts";\n','')
wr('src/structure.ts',s)

s=rd('src/model-uses.ts')
s=cut(s,'  person_at: {','  parties_of: {')
s=cut(s,'  source_links_of: {','  open_organisations_proposals: {')
s=sub(s,'const onePerson = record("The person.", { person });\n','')
wr('src/model-uses.ts',s)

s=rd('src/listed.ts')
s=cut(s,'// The standing lines and person facts','import { type IdKind','''// The standing lines in the order of their ids, for the rendering of an export: read only from the table whose rows
// travel, so no declared tie is among them, whoever calls.
''')
i=s.index('type Listed<T>')
s=s[:i]+'''/** A page of the standing lines after an id that the call may see, in the order of the ids; the next page's place is the
 *  last line answered, so it tells of none passed over. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:ttfbje — A member's ties are seen by that member and by administrators
export function linesListed(
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<Line>, "arguments_malformed" | "position_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && !parseId(LINE_ID, after).ok) return refuse("position_malformed");
  const seen: Line[] = [];
  let cursor = after ?? "";
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${LINE} WHERE id > ${cursor} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY id LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const one = lineView(state, ctx, row, "no ties");
      if (one !== null) seen.push(one);
      if (seen.length > limit) break;
    }
    const last = rows.at(-1);
    if (seen.length > limit || last === undefined || rows.length < BATCH) break;
    cursor = text(last.id);
  }
  const items = seen.slice(0, limit);
  return accept({ items, next: seen.length > limit ? (items.at(-1)?.id ?? null) : null });
}
'''
s=sub(s,'import { type IdKind, type Outcome, parseId }','import { type Outcome, parseId }')
s=sub(s,'import { type Row, type Statement, sql }','import { sql }')
s=sub(s,'import type { Line, Organisations, PersonFact }','import type { Line, Organisations }')
s=sub(s,'import { LINE_ID, PERSON_FACT_ID }','import { LINE_ID }')
s=sub(s,'import { factView } from "./people.ts";\n','');s=sub(s,'import { LINE, LINE_WITHDRAWAL, PERSON_FACT }','import { LINE, LINE_WITHDRAWAL }')
wr('src/listed.ts',s)

s=rd('src/neighbours.ts')
s=sub(s,'the standing lines and identity claims with a node at one end','the standing lines with a node at one end')
s=sub(s,'import type {\n  Grade,\n','import type {\n')
s=sub(s,'import { CAPACITIES, CLAIM_KINDS, LINE_KINDS, PACKAGE_NAME }','import { CAPACITIES, LINE_KINDS, PACKAGE_NAME }')
s=sub(s,'import { claimsOn } from "./identity.ts";\n','')
s=sub(s,'''one per line kind but `holds`, one per capacity of `holds`, one per
 *  identity claim's kind. */''','''one per line kind but `holds`, and one per capacity of
 *  `holds`. */''')
s=sub(s,'    ...CLAIM_KINDS.map((kind) => `identity_${kind}`),\n','')
s=cut(s,'  for (const claim of claimsOn','  return out.sort')
s=cut(s,'  const place = (relationship','  const rows: readonly Row[]')
s=sub(s,'''    const valid = line.valid as unknown as Validity;
''','''    const valid = line.valid as unknown as Validity;
    const stands = at === null ? "in" : standsAt(valid, at);
    if (stands === "out") continue;
''')
s=cut(s,'    place(\n      {\n        id: line.id','  return out.sort','''    out.push({
      id: line.id as unknown as RelationshipId,
      from: line.from.entity,
      to: line.to.entity,
      kind,
      owner: PACKAGE_NAME,
      valid,
      grounds,
      undeterminedAt: stands === "undetermined",
    });
  }
''')
s=sub(s,'as the call sees them, each with the order it is read in. */','as the call sees them, in the order of their ids. */')
s=sub(s,"a page of the node's lines and claims of the kinds asked","a page of the node's lines of the kinds asked")
s=sub(s,'...names.holds.values(), ...names.identity.values()]','...names.holds.values()]')
wr('src/neighbours.ts',s)

s=rd('src/resting.ts')
s=cut(s,'// What here rests on','import {','''// What here rests on documents about to be limited to some projects, by no edge of the record, and how a line would then
// stand. A line is seen only with everything it names, so it goes with the first of them to go; what it names besides is
// left behind.
''')
s=sub(s,'import { claimRests } from "./identity.ts";\n','');s=sub(s,'import { factRow } from "./people.ts";\n','')
s=sub(s,'import { IDENTITY_CLAIM, LINE, LINE_WITHDRAWAL, PERSON_FACTS }','import { LINE, LINE_WITHDRAWAL }')
s=cut(s,'  /** An identity claim: each document it cites','// canon:72kdx3','}\n\n')
s=sub(s,'  readonly #state: OrgState;\n','');s=sub(s,'    this.#state = state;\n','')
s=sub(s,'''      if (line !== null) return outsideTogether(outside.line(line));
''','''      return outsideTogether(line === null ? [] : outside.line(line));
''')
s=cut(s,'      const [claim] = state.rows','    };\n  };')
s=cut(s,'    for (const row of state.rows(sql`SELECT * FROM ${IDENTITY_CLAIM}`))','    const fact = factsOutside')
wr('src/resting.ts',s)

s=rd('src/find.ts')
s=cut(s,'// What organisations answers to a search','import type','''// What organisations answers to a search: its standing lines, in the order recorded and as the call's sight allows. A
// member's declared tie is never answered or counted, whoever calls.
''')
wr('src/find.ts',s)
