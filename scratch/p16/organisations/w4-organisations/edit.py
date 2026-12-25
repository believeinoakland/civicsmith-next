import re
def sub(f, *prs):
    p='src/'+f; s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)

sub('tables.ts',
('/** Each member\'s latest attestation','''/** Every act of an administrator on an office, in the order made: it is confirmed as it stands (`corrected_to` null), or
 *  is really another. The latest governs, every earlier one kept. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const OFFICE_ACT = table(
  "office_act",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, office TEXT NOT NULL, corrected_to TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_office ON ${t} (office, seq)`,
  ]),
);

/** Each member's latest attestation'''),
('/** How many times a line was recorded','''/** The key of the item that tells of a member's ties to an entity that a project concerns, drawn at random when the first
 *  match is noticed: what is kept elsewhere of a mute then tells of no tie, as a digest of the tie's id would to whoever
 *  has the id. It stays when the match goes, so that one that comes back is the same item, and goes with the last tie of
 *  the member's to the entity to be expunged. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const TIE_ITEM = table(
  "tie_item",
  "never",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, member TEXT NOT NULL, project TEXT NOT NULL, entity TEXT NOT NULL, UNIQUE (member, entity, project))`,
  ]),
);

/** How many times a line was recorded'''),
('  SEEDED_OFFICE,\n  TIE_ATTESTATION,','  SEEDED_OFFICE,\n  OFFICE_ACT,\n  TIE_ATTESTATION,'),
('  TIE_NOTICED,\n  LINES_MARK,','  TIE_NOTICED,\n  TIE_ITEM,\n  LINES_MARK,'),
)
sub('readings.ts',('  LINE_WITHDRAWAL,\n  PROPOSAL,','  LINE_WITHDRAWAL,\n  OFFICE_ACT,\n  PROPOSAL,'),
('    [TIE_ATTESTATION.name]','    [OFFICE_ACT.name]: SAYS_NOTHING,\n    [TIE_ATTESTATION.name]'))
sub('outcome.ts',('import type { Accepted, Refused } from "@civicsmith/kernel-grammar";\n','import type { Accepted, Refused } from "@civicsmith/kernel-grammar";\nimport type { RefusalFact } from "@civicsmith/kernel-ops";\n'),
('/** Returns an outcome\'s value;','''/** What a refusal tells its caller of the argument it is about: its name. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const aboutField = (field: string): { readonly facts: readonly RefusalFact[] } => ({
  facts: [{ name: "field", value: field }],
});

/** Returns an outcome's value;'''))
for f in ['structure','ties','offices','line-acts']:
    p=f'src/{f}.ts'; s=open(p).read()
    s,n=re.subn(r'\{ detail: ("[a-z]+"|entry\.entry) \}',r'aboutField(\1)',s); print(f,n)
    s=re.sub(r'import \{ accept, refuse \} from "./outcome.ts"','import { aboutField, accept, refuse } from "./outcome.ts"',s)
    s=s.replace('import { accept, must, refuse } from "./outcome.ts"','import { aboutField, accept, must, refuse } from "./outcome.ts"')
    open(p,'w').write(s)
sub('lines.ts',('refuse(code, { ...(detail === null ? {} : { detail }), ...why });','refuse(code, { ...(detail === null ? {} : aboutField(detail)), ...why });'),
('import { must, refuse } from "./outcome.ts"','import { aboutField, must, refuse } from "./outcome.ts"'))
sub('acts.ts',
('): Outcome<true, "hypotheses_unreadable" | "hypothesis_cited", { readonly hypothesis?: string }> {','): Outcome<true, "hypotheses_unreadable" | "hypothesis_cited", OffendingItems> {'),
('refuse("hypothesis_cited", { hypothesis: named });','refuse("hypothesis_cited", { items: [named as Id<string>] });'),
('import type { CallContext } from "@civicsmith/kernel-ops";','import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";'))
sub('line-acts.ts',('detail: hypothesis.hypothesis ?? null','detail: hypothesis.items?.[0] ?? null'))
sub('proposals.ts',('      return refuse(created.code);','''      const { ok: _, code, ...why } = created;
      return refuse(code, code === "text_malformed" ? { ...aboutField("label"), ...why } : why);'''),
('import { accept, refuse } from "./outcome.ts"','import { aboutField, accept, refuse } from "./outcome.ts"'))
sub('declare.ts',
('    named("@civicsmith/kernel-work"),','    named("@civicsmith/kernel-work"),\n    named("@civicsmith/kernel-notice"),'),
('''  line_removed: "administrators_only",
  member_tie: "never",
  tie_disclosure: "never",
  tie_noticed: "never",
''','''  line_removed: "administrators_only",
  sector: "exported",
  seeded_office: "exported",
  office_act: "exported",
  member_tie: "never",
  tie_disclosure: "never",
  tie_noticed: "never",
  tie_attestation: "administrators_only",
  proposal: "exported",
'''),
('''// ---- reads of lines and structure ----
''','''/** The most offices one call names. */
const OFFICES_MAX = 200;
const parseOfficeList = parser<Args<typeof C.confirmOffices>>({ offices: "texts" });
export const parseOffices = (input: unknown): Outcome<Args<typeof C.confirmOffices>, C.ArgumentsMalformed> => {
  const args = parseOfficeList(input);
  return args.ok && args.value.offices.length > OFFICES_MAX ? { ok: false, code: "arguments_malformed" } : args;
};
export const officesAsHeld: typeof C.officesAsHeld = lookOp("offices_as_held", parseOffices);
export const confirmOffices: typeof C.confirmOffices = authoredOp("confirm_offices", parseOffices, REVERSIBLE);
export const parseCorrectOffice = parser<Args<typeof C.correctOffice>>({ office: "text", to: "text" });
export const correctOffice: typeof C.correctOffice = authoredOp("correct_office", parseCorrectOffice, REVERSIBLE);

// ---- reads of lines and structure ----
'''),
('''// ---- what the assistant proposes ----
''','''export const parseLinesRemovedOf = parser<Args<typeof C.linesRemovedOf>>({
  entity: "text",
  after: "text?",
  limit: "number",
});
export const linesRemovedOf: typeof C.linesRemovedOf = lookOp("lines_removed_of", parseLinesRemovedOf);

// ---- what the assistant proposes ----
'''))
sub('model-uses.ts',('  ties_of: {','''  offices_as_held: {
    purpose:
      "Read where offices come from: seeded from a place's rules, named by a member, confirmed, or corrected to another office.",
    args: record("The offices.", { offices: list("At most 200.", text("The office's entity id.")) }),
  },
  lines_removed_of: {
    purpose: "Read that lines leading from an entity were removed for good, when and on what ground, never what they said.",
    args: record("Whose lines.", { entity, after, limit: limit(500) }),
  },
  ties_of: {'''))
sub('start.ts',('import { sectorsOfRun,','import { confirmOfficesRun, correctOfficeRun, officesAsHeldRun } from "./office-acts.ts";\nimport { sectorsOfRun,'),
('import { OrgState } from "./state.ts";','import { linesRemovedOfRun } from "./removed.ts";\nimport { OrgState } from "./state.ts";'),
('    provide(D.readLine,','    provide(D.officesAsHeld, officesAsHeldRun),\n    provide(D.confirmOffices, confirmOfficesRun),\n    provide(D.correctOffice, correctOfficeRun),\n    provide(D.readLine,'),
('    provide(D.expunge, expungeRun),','    provide(D.expunge, expungeRun),\n    provide(D.linesRemovedOf, linesRemovedOfRun),'))
sub('expunge.ts',
('import { LINE, LINE_WITHDRAWAL, MEMBER_TIE, MEMBER_TIE_WITHDRAWAL, TIE_DISCLOSURE, TIE_NOTICED } from "./tables.ts";','import { LINE, LINE_WITHDRAWAL, MEMBER_TIE, MEMBER_TIE_WITHDRAWAL, TIE_DISCLOSURE, TIE_ITEM, TIE_NOTICED } from "./tables.ts";'),
('import type { OrgState } from "./state.ts";','import { type OrgState, runIn } from "./state.ts";'),
('    if (!isTie(row)) moveLinesMark(tx);','''    if (!isTie(row)) moveLinesMark(tx);
    else {
      // What an item was muted by goes with the last tie it told of, a withdrawn one counted.
      const [member, entity] = [text(row.from_member), text(row.to_entity)];
      runIn(
        tx,
        sql`DELETE FROM ${TIE_ITEM} WHERE member = ${member} AND entity = ${entity} AND NOT EXISTS (SELECT 1 FROM ${MEMBER_TIE} WHERE from_member = ${member} AND to_entity = ${entity})`,
      );
    }'''))
sub('ties.ts',
('import { MEMBER_TIE, MEMBER_TIE_WITHDRAWAL, TIE_ATTESTATION, TIE_DISCLOSURE, TIE_NOTICED } from "./tables.ts";','import {\n  MEMBER_TIE,\n  MEMBER_TIE_WITHDRAWAL,\n  TIE_ATTESTATION,\n  TIE_DISCLOSURE,\n  TIE_ITEM,\n  TIE_NOTICED,\n} from "./tables.ts";'),
('import { type Actor, parseActor, type Row, sql } from "@civicsmith/kernel-store";','import { type Actor, allocateId, parseActor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";'),
('  parseTieMatches,\n','  parseTieMatches,\n  ROW_ID,\n'),
('import { aboutField, accept, refuse } from','import { aboutField, accept, must, refuse } from'),
('/** How a project names an entity:','/** How a project names an entity:'),
('function namedBy(','export function namedBy('),
('function noticedOf(','export function noticedOf('),
('''/** What a match was made against, as the call may see it now: how many ties of the member stand, and how many entities
 *  and money facts of the project the call may see. */''','''/** What a match was made against, as the call may see it now: how many ties of the member stand, and how many entities
 *  and money facts of the project the call may see. */'''),
('''function denominatorSeen(state: OrgState, ctx: CallContext, ties: number, concerns: ProjectConcerns | null): string {
  const facts = (concerns?.moneyFacts ?? []).filter((fact) => factOf(state.money, ctx, fact).ok).length;
  return `ties=${ties};entities=${concerns?.entities.length ?? 0};money_facts=${facts}`;
}
''','''export function comparedWith(
  state: OrgState,
  ctx: CallContext,
  ties: number,
  concerns: ProjectConcerns | null,
): { readonly ties: number; readonly entities: number; readonly facts: number } {
  const facts = (concerns?.moneyFacts ?? []).filter((fact) => factOf(state.money, ctx, fact).ok).length;
  return { ties, entities: concerns?.entities.length ?? 0, facts };
}

/** Which matches held the call may be told of, and how many ties of a member stand. A match is told where the call may
 *  see the member's ties, the project, and the money fact cited; one of a tie since withdrawn is held until the next
 *  pass, and is no longer one. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:m3nb22 — A count is a disclosure
export function matchesSeen(
  state: OrgState,
  ctx: CallContext,
): { readonly seen: (row: Row) => boolean; readonly standingOf: (member: string) => number } {
  const standing = new Map(standingTies(state).map((tie) => [text(tie.id), text(tie.from_member)]));
  return {
    seen: (row) => {
      const { tie, member, project, through } = noticedOf(row);
      if (!seesTiesOf(ctx, member) || !standing.has(tie) || !seesProject(ctx, project)) return false;
      return !("vendor" in through) || factOf(state.money, ctx, through.vendor).ok;
    },
    standingOf: (member) => [...standing.values()].filter((one) => one === member).length,
  };
}
'''),
('''  // A match of a tie since withdrawn is held until the next pass, and is no longer one.
  const standing = new Set(
    standingTies(state)
      .filter((tie) => text(tie.from_member) === member)
      .map((tie) => text(tie.id)),
  );
  const seen = (row: Row): boolean => {
    const { tie, project, through } = noticedOf(row);
    if (!standing.has(tie)) return false;
    return seesProject(ctx, project) && (!("vendor" in through) || factOf(state.money, ctx, through.vendor).ok);
  };
''','''  const { seen, standingOf } = matchesSeen(state, ctx);
  const standing = standingOf(member);
'''),
('''    const held = denominators.get(project) ?? denominatorSeen(state, ctx, standing.size, reader.concerns(ctx, project));
    denominators.set(project, held);
    return held;''','''    const held = denominators.get(project);
    if (held !== undefined) return held;
    const { ties, entities, facts } = comparedWith(state, ctx, standing, reader.concerns(ctx, project));
    const said = `ties=${ties};entities=${entities};money_facts=${facts}`;
    denominators.set(project, said);
    return said;'''),
('''        for (const one of wanted)
          runIn(
            tx,
            sql`INSERT INTO ${TIE_NOTICED}''','''        for (const one of wanted) {
          // A tie expunged since it was read leaves nothing noticed of it.
          if (runIn(tx, sql`SELECT 1 AS held FROM ${MEMBER_TIE} WHERE id = ${one.tie}`).length === 0) continue;
          keyItem(state, tx, one.member, project, one.entity);
          runIn(
            tx,
            sql`INSERT INTO ${TIE_NOTICED}'''),
('''DO UPDATE SET pass = excluded.pass`,
          );
''','''DO UPDATE SET pass = excluded.pass`,
          );
        }
'''),
('/** Matches every standing declared tie against every project','''/** Draws the key of the item about a member's ties to an entity in a project, where none is held yet. */
function keyItem(state: OrgState, tx: Transaction, member: string, project: string, entity: string): void {
  const held = sql`SELECT 1 AS held FROM ${TIE_ITEM} WHERE member = ${member} AND entity = ${entity} AND project = ${project}`;
  if (runIn(tx, held).length > 0) return;
  const id = must(allocateId(tx, ROW_ID, state.year(), null), "an item's key");
  runIn(tx, sql`INSERT INTO ${TIE_ITEM} (id, member, project, entity) VALUES (${id}, ${member}, ${project}, ${entity})`);
}

/** Matches every standing declared tie against every project'''),
)
