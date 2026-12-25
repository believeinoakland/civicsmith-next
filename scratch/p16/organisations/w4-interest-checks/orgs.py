import re,pathlib
O=pathlib.Path('/home/user/w4-interest-checks/packages/substrate/organisations')
P=pathlib.Path('/home/user/w4-interest-checks/docs/engineering/slices/splits/contracts/substrate-organisations.ts').read_text()
def edit(f,*subs):
    p=O/f; t=p.read_text()
    for a,b in subs:
        if isinstance(a,re.Pattern):
            t,n=a.subn(lambda m:b,t); assert n==1,(f,a.pattern[:60],n)
        else:
            assert t.count(a)==1,(f,a[:80],t.count(a)); t=t.replace(a,b)
    p.write_text(t)
# ---- contract
sec=P[P.index('// ---- what the packages above read here ----'):P.index('/** What a line is seen by, all of it needed')]
sec=re.sub(r'export declare const (\w+): ([\s\S]*?);\n(?=\n|$)',lambda m:f'export const {m[1]}: {m[2]} = {m[1]}Impl;\n',sec)
edit('contract.ts',
 (' to a person; never a conclusion about a person. Interest checks run on their own and reach members only as\n// "Noticed". It reads money for money given and received, and asks obligations, analysis, the inquiry and the sources\'\n// owner only through the slots below. Team-wide, in the meaning scope; interest checks\' switches are rows keyed by\n// project.\n',
  ' to a person; never a conclusion about a person. Interest checks are `substrate/interest-checks`\', which stands above\n// and reads lines here. It reads money for the vendors a tie is matched against, and asks obligations, analysis, the\n// inquiry and the sources\' owner only through the slots below. Team-wide, in the meaning scope.\n'),
 ('  MoneyKind,\n',''),
 ('import type { Role, Time } from','import type { Time } from'),
 ('  CHECK_ID as CHECK_IDImpl,\n',''),('  checkResults as checkResultsImpl,\n',''),('  defineCheck as defineCheckImpl,\n',''),
 ('  interestChecks as interestChecksImpl,\n',''),('  recordCheckGate as recordCheckGateImpl,\n',''),('  switchCheck as switchCheckImpl,\n',''),
 (re.compile(r'/\*\* An interest check\'s id kind[\s\S]*?export type CheckId = Id<"CHK">;\n\n'),''),
 ('its four id kinds and','its three id kinds and'),
 (' organisations answers to a search, which never answers or counts one either; the\n *  consumer `interest-checks` with `kernel/scheduler` (it evaluates the checks over what the record already holds,\n *  fetching nothing, and holds their results, idempotently), the consumer `tie-matches` (it matches each member\'s\n *  standing declared ties against every project\'s concerns, read through the project reader and money\'s `factOf`,\n *  fetching nothing, and holds each match, idempotently, in its own table), each a pass that works within its budget\n *  at a firing and resumes where it stopped at the next, and its work kinds',
  ' organisations answers to a search, which never answers or counts one either; the consumer `tie-matches` with\n *  `kernel/scheduler` (it matches each member\'s standing declared ties against every project\'s concerns, read through\n *  the project reader and money\'s `factOf`, fetching nothing, and holds each match, idempotently, in its own table, in\n *  a pass that works within its budget at a firing and resumes where it stopped at the next), and its work kinds'),
 ('// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent\n// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing\n','// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent\n'),
 ('until the reader is filled, no one switches a\n *  check and only administrators read','until the reader is filled, only\n *  administrators read'),
 ('// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project\n// canon:9vkpjy — Every act on a project checks the actor\'s own position\n// canon:g8h2z0','// canon:9vkpjy — Every act on a project checks the actor\'s own position\n// canon:g8h2z0'),
 ('A line (a member\'s declared tie\n *  included), an identity claim, a person fact or a check naming','A line (a member\'s declared tie\n *  included), an identity claim or a person fact naming'),
 (' *  disclosures and what the machine noticed of them, and source links never; interest checks, switches, gates and\n *  results to administrators alone. Read',' *  disclosures and what the machine noticed of them, and source links never. Read'),
 ('    | "source_link"\n    | "interest_check"\n    | "check_result",\n','    | "source_link",\n'),
 (re.compile(r'/\*\* What organisations\' rows name, for an export, stated for each table whose rows travel: each interest check\'s\n[\s\S]*? \*/\n'),
  "/** What organisations' rows name, for an export, stated for each table whose rows travel: no history, file or text.\n *  The composition root registers it with the package that exports the record. */\n"),
 (re.compile(r'// ---- interest checks ----\n[\s\S]*?(?=// ---- what the assistant proposes ----)'),''),
 ('// ---- what organisations answers to a search ----\n',sec+'// ---- what organisations answers to a search ----\n'),
)
t=(O/'contract.ts').read_text()
imp=t[t.index('import {\n  accept'):] if 'import {\n  accept' in t else ''
# ---- declare
d=O/'src/declare.ts'; t=d.read_text()
i=t.index('// ---- interest checks ----'); j=t.index('// ---- what the assistant proposes ----'); t=t[:i]+t[j:]
for a,b in [('// Every check is answered to every caller (`interestChecks`), so a counter tells nothing hidden.\nexport const CHECK_ID: IdKind<"CHK"> = must(declareIdKind("CHK", "sequential", null, false), "the check id kind");\n',''),
 ('PERSON_FACT_ID, CHECK_ID]','PERSON_FACT_ID]'),('  interest_check: "administrators_only",\n  check_result: "administrators_only",\n','')]:
    assert t.count(a)==1,a; t=t.replace(a,b)
d.write_text(t)
# ---- tables
d=O/'src/tables.ts'; t=d.read_text()
i=t.index("/** Every interest check's version, never changed"); j=t.index('/** Every proposal received from the work route'); t=t[:i]+t[j:]
for n in ['VERSION','SWITCH','GATE','RESULT','COUNT','CUT']: t=t.replace(f'  CHECK_{n},\n','')
a='/** When each of the machine\'s periodic runs last finished a pass'
assert t.count(a)==1
t=t.replace(a,'''/** How many times a line was recorded, corrected, withdrawn or expunged, or a sector set, in one row: told to the
 *  scheduled runs above as a mark. No declared tie moves it. It never leaves: a copy holding none begins again, and so do
 *  the runs that read it. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const LINES_MARK = table(
  "lines_mark",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), moves INTEGER NOT NULL)`]),
);

'''+a).replace('  TIE_NOTICED,\n  RUN,\n','  TIE_NOTICED,\n  LINES_MARK,\n  RUN,\n')
d.write_text(t)
# ---- readings
edit('src/readings.ts',('import { type OwnerReadings, SAYS_NOTHING, versionsReading } from','import { type OwnerReadings, SAYS_NOTHING } from'),
 ('  CHECK_COUNT,\n  CHECK_CUT,\n  CHECK_GATE,\n  CHECK_RESULT,\n  CHECK_SWITCH,\n  CHECK_VERSION,\n',''),
 (re.compile(r'    \[CHECK_VERSION[\s\S]*?\[CHECK_CUT\.name\]: SAYS_NOTHING,\n'),''))
edit('src/model-uses.ts',(re.compile(r'  interest_checks: \{[\s\S]*?(?=  ties_of: \{)'),''))
edit('src/state.ts',('  readonly contribute: ContributeReader;\n',''),('    this.contribute = given.contribute;\n',''),('import type { ContributeReader, Money, PositionReader }','import type { Money, PositionReader }'))
edit('src/start.ts',(re.compile(r'import \{\n  checkResultsRun,[\s\S]*?"\./checks\.ts";\n'),''),
 (re.compile(r'    provide\(D\.defineCheck[\s\S]*?(?=    provide\(D\.proposeToOrganisations,)'),''),
 ('  for (const consumer of [checksConsumer(state), tieMatchesConsumer(state)]) {\n    const made = registerConsumer(state.scheduler, consumer);\n    if (!made.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: made.code });\n  }\n',
  '  const made = registerConsumer(state.scheduler, tieMatchesConsumer(state));\n  if (!made.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: made.code });\n'),
 ('its two consumers with `kernel/scheduler`','its consumer with `kernel/scheduler`'),
 ('// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing\n',''))
edit('src/lines.ts',('MEMBER_TIE_WITHDRAWAL, RUN }','MEMBER_TIE_WITHDRAWAL, RUN }'),
 (re.compile(r'/\*\* Marks the machine\'s runs over lines due at once[\s\S]*?\n\}\n'),
'''/** Marks the matching of ties due at once. */
export function markTiesDue(tx: Transaction, at: number): void {
  runIn(
    tx,
    sql`INSERT INTO ${RUN} (name, last_ms, due) VALUES (${"tie-matches"}, ${at}, 1) ON CONFLICT (name) DO UPDATE SET due = 1`,
  );
}

/** Moves the mark of the lines and sectors held, in the transaction that changes one. */
export function moveLinesMark(tx: Transaction): void {
  runIn(tx, sql`INSERT INTO ${LINES_MARK} (one, moves) VALUES (1, 1) ON CONFLICT (one) DO UPDATE SET moves = moves + 1`);
}

/** The mark of the lines and sectors held. */
export const linesMarkOf = (state: OrgState): string =>
  text(state.rows(sql`SELECT moves FROM ${LINES_MARK}`)[0]?.moves ?? 0);
'''),
 ('import { LINE, LINE_WITHDRAWAL,','import { LINE, LINE_WITHDRAWAL, LINES_MARK,'),
 ('    markDue(tx, state.nowMs(), ["tie-matches"]);\n','    markTiesDue(tx, state.nowMs());\n'),
 ('  markDue(tx, state.nowMs(), ["interest-checks"]);\n','  moveLinesMark(tx);\n'),
 ('  markDue(tx, state.nowMs(), isTie(row) ? ["tie-matches"] : ["interest-checks"]);\n','  if (isTie(row)) markTiesDue(tx, state.nowMs());\n  else moveLinesMark(tx);\n'),
 ('answers its id; the machine\'s runs over it are marked due. */','answers its id; the matching of ties is marked due by a tie, and the mark of the lines moved by any other. */'),
 ('in one transaction; the machine\'s runs are marked due. */','in one transaction; the matching of ties is marked due\n *  by a tie, and the mark of the lines moved by any other. */'),
)
edit('src/offices.ts',('import { entityAt, markDue } from','import { entityAt, moveLinesMark } from'),
 ('    // A check end may read the sector, so the checks run again.\n    markDue(tx, state.nowMs(), ["interest-checks"]);\n','    moveLinesMark(tx);\n'),
 (re.compile(r'/\*\* An organisation\'s sector as the latest act set it, whoever may see it[\s\S]*?\n\}\n\n'),
'''/** An organisation's sector acts as the call may see them (an act from a passage only where it sees the document),
 *  latest first; none where the entity is unknown to the call or no organisation. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:p80hn5 — A fact from a public document follows that document's visibility
function* sectorsSeen(state: OrgState, ctx: CallContext, organisation: string): Generator<SectorHeld> {
  const entity = entityAt(state, ctx, organisation);
  if (entity === null || !ORGANISATION_KINDS.includes(entity.kind)) return;
  for (const row of state.rows(sql`SELECT * FROM ${SECTOR} WHERE entity = ${entity.id} ORDER BY seq DESC`)) {
    const basis = row.basis === null ? null : json<HeldPassage>(row.basis);
    if (basis !== null && !state.sees(ctx, basis.document)) continue;
    yield {
      entity: entity.id,
      sector: text(row.sector) as Sector,
      basis,
      by: text(row.author) as Actor,
      at: text(row.made_at) as Instant,
    };
  }
}

/** The sector act that governs for the call, or `null` where it may see none. */
export const sectorSeen = (state: OrgState, ctx: CallContext, organisation: string): SectorHeld | null =>
  sectorsSeen(state, ctx, organisation).next().value ?? null;

'''),
 (re.compile(r'/\*\* An organisation\'s sector acts as the call may see them \(an act from a passage only where it sees the document\),\n \*  latest first; the first governs for the call\. \*/\n// canon:kk7x03[^\n]*\n// canon:p80hn5[^\n]*\n'),"/** An organisation's sector acts as the call may see them, latest first; the first governs for the call. */\n// canon:kk7x03 — Every organization carries a sector from a closed list\n"),
 (re.compile(r'  const out: SectorHeld\[\] = \[\];\n[\s\S]*?  return accept\(out\);\n'),'  return accept([...sectorsSeen(state, ctx, entity.id)]);\n'),
)
edit('src/identity.ts',('lineView, markDue, testimony','lineView, testimony'),('    markDue(tx, state.nowMs(), ["interest-checks"]);\n',''))
edit('src/expunge.ts',('import { isTie, lineRow, lineView } from','import { isTie, lineRow, lineView, moveLinesMark } from'),
 ('    return accept({ expunged: true as const });\n','    if (removals.some(({ table }) => table === LINE)) moveLinesMark(tx);\n    return accept({ expunged: true as const });\n'))
# ---- above
(O/'src/above.ts').write_text('''// What the packages above read here in the middle of their own work, where no op can be waited for: an entity's lines, the
// people lines lead from, the sector that governs, and the mark that tells a scheduled run whether there is more to read.
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { ENTITY_ID, type EntityId, type Page } from "@civicsmith/substrate-entities";
import type { LineKind, LinesConcerning, Organisations, SectorHeld } from "../contract.ts";
import { bare, entityAt, linesAt, linesMarkOf, lineView } from "./lines.ts";
import { sectorSeen } from "./offices.ts";
import { accept, refuse } from "./outcome.ts";
import { text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { LINE, LINE_WITHDRAWAL } from "./tables.ts";

/** The most one of these reads answers. */
const READ_MAX = 1000;
const isLimit = (limit: number): boolean => Number.isInteger(limit) && limit >= 1 && limit <= READ_MAX;

export function linesConcerning(
  organisations: Organisations,
  ctx: CallContext,
  entity: Id<string>,
  kinds: readonly LineKind[],
  direction: "from" | "to" | "both",
  limit: number,
): Outcome<LinesConcerning, "arguments_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!isLimit(limit)) return refuse("arguments_malformed");
  const { lines, more } = linesAt(state, ctx, entity, kinds, direction, false, limit);
  return accept({ lines: lines.map(bare), more });
}

export function peopleWithLines(
  organisations: Organisations,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<EntityId>, "arguments_malformed" | "position_malformed"> {
  const state = OrgState.of(organisations).serve();
  if (!isLimit(limit)) return refuse("arguments_malformed");
  if (after !== null && !parseId(ENTITY_ID, after).ok) return refuse("position_malformed");
  const items: EntityId[] = [];
  const standing = sql`SELECT DISTINCT from_entity FROM ${LINE} WHERE from_entity > ${after ?? ""} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY from_entity`;
  for (const { from_entity } of state.rows(standing)) {
    const from = text(from_entity) as EntityId;
    if (entityAt(state, ctx, from)?.kind !== "person") continue;
    const lines = state.rows(
      sql`SELECT * FROM ${LINE} WHERE from_entity = ${from} AND id NOT IN (SELECT line FROM ${LINE_WITHDRAWAL}) ORDER BY seq`,
    );
    if (!lines.some((row) => lineView(state, ctx, row, "no ties") !== null)) continue;
    // The position is the last one answered, so it tells of none passed over.
    if (items.length === limit) return accept({ items, next: items.at(-1) ?? null });
    items.push(from);
  }
  return accept({ items, next: null });
}

export const sectorFor = (organisations: Organisations, ctx: CallContext, entity: Id<string>): SectorHeld | null =>
  sectorSeen(OrgState.of(organisations).serve(), ctx, entity);

export const linesMark = (organisations: Organisations): string => linesMarkOf(OrgState.of(organisations));
''')
