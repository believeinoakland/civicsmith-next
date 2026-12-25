exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/edit.py').read().split("ed('cited.ts'")[0])
ed('cited.ts',[
('/** Holds the passages of a norm or a fact whose','''/** Marks the proposal being taken up, where one is, with the id the act made, and answers what was made. It is run last in
 *  the act's own transaction, so its refusal, or its throw, undoes the act whole. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export function marked<T, K extends string>(
  tx: Transaction,
  taking: C.NormTaking<K> | null,
  id: C.NormId | C.FactId,
  made: T,
): Outcome<T, K> {
  const mark = taking?.mark(tx, id) ?? null;
  return mark === null || mark.ok ? accept(made) : (refuse(mark.code) as Outcome<never, K>);
}

/** Holds the passages of a norm or a fact whose'''),
])
ed('declare-norm.ts',[
('import { type AsJson, type CitedPassage, type EntityId, entityOf }','import { type AsJson, type CitedPassage, type EntityId, type EntityKind, entityOf }'),
('import { acted, holdUndetermined } from "./cited.ts";','import { acted, holdUndetermined, marked } from "./cited.ts";'),
('import { answered, holdNames,','import { tell } from "./feed.ts";\nimport { answered, holdNames,'),
('import { type ProposalDecided, type Taking, takeUp } from "./uptake.ts";\n',''),
('export const BODY_KINDS: readonly string[]','export const BODY_KINDS: readonly EntityKind[]'),
('''export function writeNorm(
  state: NormsState,
  ctx: CallContext,
  d: Declaration,
  undetermined: C.PlaceUndetermined,
  taking: Taking | null,
): Outcome<C.Norm, C.SupersessionRefused | C.RestrictionRefused> {
  const proposal = taking?.id ?? null;''','''export function writeNorm<K extends string>(
  state: NormsState,
  ctx: CallContext,
  d: Declaration,
  undetermined: C.PlaceUndetermined,
  taking: C.NormTaking<K> | null,
): Outcome<C.Norm, C.SupersessionRefused | C.RestrictionRefused | K> {
  const proposal = taking?.proposal ?? null;'''),
('''      proposal,
      inquiry: d.inquiry,
      restricted''','''      proposal,
      proposal_project: taking?.project ?? null,
      inquiry: d.inquiry,
      restricted'''),
('''    takeUp(state, tx, ctx, taking, promoted.bundle);
    return accept(promoted.bundle as string);
''','''    tell(tx, at, { norm: promoted.bundle, did: "declared" });
    if (d.supersedes !== null) tell(tx, at, { norm: d.supersedes, did: "superseded" });
    return marked(tx, taking, promoted.bundle as C.NormId, promoted.bundle as string);
'''),
('''export async function declareNormRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.Norm, Codes | C.CitationRefused | ProposalDecided> {
  return acted<C.Norm, Codes, OffendingItems>(state''','''export async function declareNormRun<K extends string = never>(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: C.NormTaking<K> | null = null,
): Answer<C.Norm, Codes | C.CitationRefused | K> {
  return acted<C.Norm, Codes, OffendingItems, K>(state'''),
])
ed('facts.ts',[
('// forces per provision, bodies\' adoptions, held laws\' impositions, benchmark declarations and known-through records.\n','// forces per provision and known-through records.\n'),
('import { type CitedPassage, type DocumentId, type EntityKind, entityOf } from','import type { CitedPassage, DocumentId } from'),
('import { type EventId, eventDocuments, eventOf } from "@civicsmith/substrate-time";\n',''),
('import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";','import type { Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";'),
('import { acted, holdUndetermined, type Ready,','import { acted, holdUndetermined, marked, type Ready,'),
('  parseDeclareBenchmark,\n',''),('  parseRecordAdoption,\n',''),('  parseRecordImposition,\n',''),
('import { bodyOf, eventSeen, normRestriction, restrictionCovers } from "./declare-norm.ts";','import { normRestriction, restrictionCovers } from "./declare-norm.ts";\nimport { tell } from "./feed.ts";'),
('  normDetail,\n',''),('  isObject,\n',''),('  keysAre,\n',''),
('  ADOPTION,\n  BENCHMARK,\n',''),('  IMPOSITION,\n',''),
('import { type ProposalDecided, type Taking, takeUp } from "./uptake.ts";\n',''),
('''/** Allocates a fact's id and indexes it with its kind and norm, in the transaction. */
export function newFact(state: NormsState, tx: Transaction, kind: string, norm: string): C.FactId {''','''/** Allocates a fact's id, indexes it with its kind and the first of the norms it names, which is the one it is about,
 *  and tells it to the feed, in the transaction that records it. */
export function newFact(
  state: NormsState,
  tx: Transaction,
  kind: FactKind,
  norms: readonly [string, ...string[]],
  at: Instant,
): C.FactId {'''),
('''append(tx, FACT, { id: id.value, kind, norm });''','''append(tx, FACT, { id: id.value, kind, norm: norms[0] });'''),
('''was not indexed (${indexed.code})`);
''','''was not indexed (${indexed.code})`);
  tell(tx, at, { fact: id.value, is: kind, norms, did: "recorded" });
'''),
('''        const id = newFact(state, tx, "portion", norm);
        const instant = state.now();
''','''        const instant = state.now();
        const id = newFact(state, tx, "portion", [norm], instant);
'''),
('''export async function recordForceRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null = null,
): Answer<C.ProvisionForce, ForceJudgedCodes | C.CitationRefused | ProposalDecided> {''','''export async function recordForceRun<K extends string = never>(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: C.NormTaking<K> | null = null,
): Answer<C.ProvisionForce, ForceJudgedCodes | C.CitationRefused | K> {'''),
('''function forceJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: Taking | null,
): Ready<C.ProvisionForce, ForceJudgedCodes, OffendingItems> {''','''function forceJudged<K extends string>(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: C.NormTaking<K> | null,
): Ready<C.ProvisionForce, ForceJudgedCodes | K, OffendingItems> {'''),
('''        const id = newFact(state, tx, "force", norm);
        takeUp(state, tx, ctx, taking, id);
        const at = state.now();
''','''        const at = state.now();
        const id = newFact(state, tx, "force", [norm], at);
'''),
('          proposal: taking?.id ?? null,\n','          proposal: taking?.proposal ?? null,\n'),
('''        return accept({
          id,
          path: path.path,
          force: force as C.Force,''','''        return marked(tx, taking, id, {
          id,
          path: path.path,
          force: force as C.Force,'''),
('          proposal: (taking?.id ?? null) as C.ProposalId | null,\n','          proposal: taking?.proposal ?? null,\n'),
('''        const id = newFact(state, tx, "known_through", norm);
        const at = state.now();
''','''        const at = state.now();
        const id = newFact(state, tx, "known_through", [norm], at);
'''),
('''/** The tables of the facts a withdrawal reaches; a portion is not withdrawn. */
const WITHDRAWABLE: Readonly<Record<string, Parameters<typeof append>[1]>> = {''','''/** What a fact beside a norm is. */
export type FactKind = "portion" | "force" | "relation" | "override" | "known_through";

type Table = Parameters<typeof append>[1];

/** The tables of the facts a withdrawal reaches; a portion is not withdrawn. */
const WITHDRAWABLE: Readonly<Record<Exclude<FactKind, "portion">, Table>> = {'''),
('const TABLE_OF: Readonly<Record<string, Parameters<typeof append>[1]>> = {','const TABLE_OF: Readonly<Record<FactKind, Table>> = {'),
('''type Named = { readonly norms: string[]; readonly''','''/** The norms a fact names, the one it is about first, and the passages and the events. */
type Named = {
  readonly norms: readonly [string, ...string[]]; readonly'''),
('function namedBy(kind: string, row: Row): Named {','function namedBy(kind: FactKind, row: Row): Named {'),
('''    default:
      return { norms: [text(row.norm)], passages: [] };
''',''),
('  for (const [kind, table] of Object.entries(TABLE_OF))\n','  for (const [kind, table] of Object.entries(TABLE_OF) as [FactKind, Table][])\n'),
('): { readonly kind: string; readonly row: Row } | null {','): { readonly kind: FactKind; readonly row: Row } | null {'),
('''  const table = TABLE_OF[index.kind];
  if (table === undefined) return null;
  const [row] = state.rows(sql`SELECT * FROM ${table} WHERE id''','''  const [row] = state.rows(sql`SELECT * FROM ${TABLE_OF[index.kind]} WHERE id'''),
('''  if (seen === null || WITHDRAWABLE[seen.kind] === undefined) return refuse("fact_unknown");
''','''  if (seen === null || seen.kind === "portion") return refuse("fact_unknown");
  const { kind, row } = seen;
'''),
('''    appendRow(tx, WITHDRAWAL, { fact, ...withdrawn });
''','''    appendRow(tx, WITHDRAWAL, { fact, ...withdrawn });
    tell(tx, withdrawn.at, { fact, is: kind, norms: namedBy(kind, row).norms, did: "withdrawn" });
'''),
('''
/** Whether the fact stands: it is not withdrawn. */
export const standing = (state: NormsState, id: unknown): boolean => withdrawalOf(state, text(id)) === null;
''',''),
])
ed('relations.ts',[
('import { acted, citedJudged, holdUndetermined, type Ready,','import { acted, citedJudged, holdUndetermined, marked, type Ready,'),
('import { findDeclared } from "./find.ts";','import { tell } from "./feed.ts";\nimport { findDeclared } from "./find.ts";'),
('import { type ProposalDecided, type Taking, takeUp } from "./uptake.ts";\n',''),
('''/** The relationship kind of a role, where a layer claimed it. */
export function kindOfRole(state: NormsState, role: C.RelationRole): KindInfo | null {
  for (const info of state.kindInfo.values()) if (info.role === role) return info;
  return null;
}

''',''),
('/** Writes a relation of a kind the layer claimed or added, as the caller\'s act. */','/** Writes a relation of a kind the layer claimed or added, or of any layer\'s where none is given, as the caller\'s act. */'),
('''export async function writeRelationAs(
  state: NormsState,
  layer: Layer,
  ctx: CallContext,
  relation: C.RelationWrite,
  taking: Taking | null = null,
): Promise<Outcome<C.Relation, RelationCodes | C.CitationRefused | ProposalDecided, RelationDetail>> {
  state.serve();
''','''export async function writeRelationAs<K extends string = never>(
  state: NormsState,
  layer: Layer | null,
  ctx: CallContext,
  relation: C.RelationWrite,
  taking: C.NormTaking<K> | null = null,
): Promise<Outcome<C.Relation, RelationCodes | C.CitationRefused | K, RelationDetail>> {
'''),
('''function relationJudged(
  state: NormsState,
  layer: Layer,
  ctx: CallContext,
  relation: C.RelationWrite,
  taking: Taking | null,
): Ready<C.Relation, RelationCodes, RelationDetail> {''','''function relationJudged<K extends string>(
  state: NormsState,
  layer: Layer | null,
  ctx: CallContext,
  relation: C.RelationWrite,
  taking: C.NormTaking<K> | null,
): Ready<C.Relation, RelationCodes | K, RelationDetail> {'''),
('  if (info === undefined || info.layer !== layer) return refuse("relation_kind_unregistered");','  if (info === undefined || (layer !== null && info.layer !== layer)) return refuse("relation_kind_unregistered");'),
('relationDetailJudged(state, layer, ctx, relation.kind,','relationDetailJudged(state, info.layer, ctx, relation.kind,'),
('''        const id = newFact(state, tx, "relation", fromEnd.norm);
        takeUp(state, tx, ctx, taking, id);
''','''        const at = state.now();
        const id = newFact(state, tx, "relation", [fromEnd.norm, toEnd.norm], at);
'''),
('''          proposal,
          by: ctx.caller,
          at: state.now(),
''','''          proposal,
          by: ctx.caller,
          at,
'''),
('        return accept(relationFrom(state, ctx, row));\n      }),','        return marked(tx, taking, id, relationFrom(state, ctx, row));\n      }),'),
('''  const { state, layer } = LayerHoldOf.of(hold);
  state.serve();
  return acted(state, ctx, null, () => relationJudged(state, layer, ctx, relation, null));
''','''  const { state, layer } = LayerHoldOf.of(hold);
  return writeRelationAs(state.serve(), layer, ctx, relation);
'''),
('''        const id = newFact(state, tx, "override", override.by.norm);
''','''        const at = state.now();
        const id = newFact(state, tx, "override", [override.by.norm, override.target.norm], at);
'''),
('''          author: ctx.caller,
          at: state.now(),
''','''          author: ctx.caller,
          at,
'''),
('''    return accept({ norm: release.norm, by: released.value.entry.by, at: released.value.entry.at });
''','''    const { by, at } = released.value.entry;
    tell(tx, at, { norm: release.norm, did: "released" });
    return accept({ norm: release.norm, by, at });
'''),
])
ed('norms.ts',[
('import { FACT, NORM, PORTION, PROPOSAL, WITHDRAWAL } from "./tables.ts";','import { FACT, NORM, PORTION, WITHDRAWAL } from "./tables.ts";'),
('''/** The proposal a norm was adopted from, where the call may fully see the project it was made for. */''','''/** The proposal the norm of the row was adopted from, where the call may fully see the project it was made for. */'''),
('''export function proposalSeen(state: NormsState, ctx: CallContext, id: string | null): C.ProposalId | null {
  if (id === null) return null;
  const [row] = state.rows(sql`SELECT project FROM ${PROPOSAL} WHERE id = ${id}`);
  if (row === undefined) return null;
  const project = textOrNull(row.project);
  return project === null || fullySees(ctx, project) ? (id as C.ProposalId) : null;
}''','''export function proposalSeen(ctx: CallContext, row: Row): C.ProposalId | null {
  const project = textOrNull(row.proposal_project);
  return project === null || fullySees(ctx, project) ? (textOrNull(row.proposal) as C.ProposalId | null) : null;
}'''),
('proposalSeen(state, ctx, textOrNull(row.proposal))','proposalSeen(ctx, row)'),
('): { readonly kind: string; readonly norm: string } | null {','): { readonly kind: FactKind; readonly norm: string } | null {'),
('{ kind: text(row.kind), norm: text(row.norm) }','{ kind: text(row.kind) as FactKind, norm: text(row.norm) }'),
('import { normDetailSeen } from "./named.ts";','import type { FactKind } from "./facts.ts";\nimport { normDetailSeen } from "./named.ts";'),
])
ed('file-references.ts',[
('sql`SELECT kind, detail FROM','sql`SELECT kind, detail, proposal, proposal_project FROM'),
('proposalSeen(state, ctx, norm.proposal) === null','proposalSeen(ctx, row) === null'),
])
ed('readings.ts',[(f'  {n},\n','') for n in ['ADOPTION','BENCHMARK','IMPOSITION','PROPOSAL']]+[(f'    [{n}.name]: SAYS_NOTHING,\n','') for n in ['ADOPTION','BENCHMARK','IMPOSITION','PROPOSAL']]+[('import {\n  DETAIL_NAMES','import {\n  CHANGE,\n  DETAIL_NAMES'),('    [PLACE_UNDETERMINED.name]: SAYS_NOTHING,\n','    [PLACE_UNDETERMINED.name]: SAYS_NOTHING,\n    [CHANGE.name]: SAYS_NOTHING,\n')])
ed('tables.ts',[
('in the fact table; a withdrawal is a row beside it, never an edit. Proposals are held apart, in their own table.','in the fact table; a withdrawal is a row beside it, never an edit. What was done to each is told in one feed.'),
('''passage's document it was declared from. */''','''passage's document it was declared from; and, for one taken up from a proposal, the project that was made for. */''',),
('''    sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, id)`,
  ]),
''','''    sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, id)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN proposal_project TEXT`] }),
'''),
('''/** Every fact's id, its kind (`portion`, `force`, `relation`, `override`, `adoption`, `imposition`, `benchmark`,
 *  `known_through`) and the norm''','''/** Every fact's id, its kind (`portion`, `force`, `relation`, `override`, `known_through`) and the norm'''),
('/** The passages of a norm, a fact or a proposal (`subject` its id)','/** The passages of a norm or a fact (`subject` its id)'),
('export const TABLES:','''/** What was done to norms and to the facts beside them, in order: the subject's id, what it is (`NULL` for a norm), the
 *  norms a fact names, what was done and when. */
export const CHANGE = table(
  "change",
  "exported",
  "append-only",
  ["position"],
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, subject TEXT NOT NULL, fact_kind TEXT, norms TEXT, did TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_position ON ${t} (position)`,
  ]),
);

export const TABLES:'''),
('  PLACE_UNDETERMINED,\n]);','  PLACE_UNDETERMINED,\n  CHANGE,\n]);'),
])
ed('inforce.ts',[
('import { undeterminedOf } from "./cited.ts";\n',''),
('import { factSeen } from "./facts.ts";','import { factSeen, knownFrom } from "./facts.ts";'),
('''const knownFrom = (state: NormsState, ctx: CallContext, row: Row): C.KnownThrough => ({
  id: text(row.id) as C.FactId,
  norm: text(row.norm) as C.NormId,
  through: text(row.through),
  source: json(row.source),
  as: text(row.as_kind) as C.KnownThrough["as"],
  by: text(row.by) as C.KnownThrough["by"],
  at: text(row.at) as C.KnownThrough["at"],
  reason: text(row.reason),
  placeUndetermined: undeterminedOf(state, ctx, text(row.id)),
  withdrawn: null,
});

''',''),
])
ed('find.ts',[
('import { standingFactsSeen } from "./binding.ts";\n',''),
('import { ADOPTION, DETAIL_NAMES, FACT, FORCE, IMPOSITION, KNOWN,','import { DETAIL_NAMES, FACT, FORCE, KNOWN,'),
('''/** The entities a norm concerns: its issuer, and each body a standing adoption, imposition or benchmark declaration
 *  the call may see names. */''','''/** The entities a norm concerns: its issuer, and each body that what stands beside it names (`registerBesideNorms`),
 *  none where nothing is registered. */'''),
('''  const { adoptions, impositions, benchmarks } = standingFactsSeen(state, ctx, text(row.id));
  const bodies = [...adoptions, ...impositions, ...benchmarks].map((one) => text(one.body));
''','''  const bodies = state.beside?.bodiesOf(ctx, text(row.id) as C.NormId) ?? [];
'''),
('''type Recorded = { readonly norm: string; readonly by: string; readonly passages: readonly CitedPassage[] };
''','''/** What cites the document: the norm it is of, who recorded it, when (`null` for the norm's own declaration, before which
 *  nothing beside it is recorded) and its passages. */
type Recorded = {
  readonly norm: string;
  readonly by: string;
  readonly at: string | null;
  readonly passages: readonly CitedPassage[];
};
'''),
(' *  recorded, each with the norm it is about, who recorded it and its passages, its detail\'s included.',' *  recorded, each with the norm it is about, who recorded it, when, and its passages, its detail\'s included.'),
('SELECT id, norm, by, passage AS cites, requires FROM','SELECT id, norm, by, at, passage AS cites, requires FROM'),
('SELECT id, norm, by, cites FROM ${FORCE}','SELECT id, norm, by, at, cites FROM ${FORCE}'),
('SELECT id, from_norm AS norm, by, cites','SELECT id, from_norm AS norm, by, at, cites'),
('SELECT id, by_norm AS norm, author AS by, cites','SELECT id, by_norm AS norm, author AS by, at, cites'),
('SELECT id, norm, by, source AS cites','SELECT id, norm, by, at, source AS cites'),
('''    sql`SELECT id, norm, by, cites FROM ${ADOPTION} WHERE instr(cites, ${document}) > 0`,
    sql`SELECT id, norm, author AS by, cites FROM ${IMPOSITION} WHERE instr(cites, ${document}) > 0`,
''',''),
('''      by: text(row.by),
      passages: [''','''      by: text(row.by),
      at: text(row.at),
      passages: ['''),
('''    return norm === null ? [] : [{ norm: text(norm.id), by: text(norm.declared_by), passages: restsOn(state, norm) }];
''','''    if (norm === null) return [];
    return [{ norm: text(norm.id), by: text(norm.declared_by), at: null, passages: restsOn(state, norm) }];
'''),
('''  const beside = factsAt(state, ctx, document).filter((one) => normSeen(one.norm) !== null);
  const cited = [...own, ...beside].flatMap(({ norm, by, passages }) =>''','''  const beside = [...factsAt(state, ctx, document), ...(state.beside?.recordedOf(ctx, document) ?? [])].filter(
    (one) => normSeen(one.norm) !== null,
  );
  const cited = [...own, ...beside].flatMap(({ norm, by, at, passages }) =>'''),
('''at: canonicalExtent(read.extent), recorded }];''','''extent: canonicalExtent(read.extent), at: at ?? "", recorded }];'''),
('''  // A norm is declared before any fact beside it is recorded, and the sort keeps that order at one passage, so the
  // first there is the earliest.
  cited.sort((a, b) => a.place - b.place || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
''','''  // The sort keeps the order given within one instant: the core's own, then what stands beside norms.
  const inOrder = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  cited.sort((a, b) => a.place - b.place || inOrder(a.extent, b.extent) || inOrder(a.at, b.at));
'''),
(' *  standing fact beside it. */',' *  standing fact beside it, what is registered as standing beside norms (`registerBesideNorms`) included. */'),
])
