import re,sys
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
K='packages/kernel/dimension/'
sub(K+'contract.ts',
("""tells of relationships that went with a letter's file (absent or `null` where none of its own can), and what it
 *  answers""","""tells of relationships that went with a letter's file, declared exactly when it has a relationship kind, though none
 *  of its own can go so (it then answers nothing, and says why where it is declared), and what it
 *  answers"""),
("""re-derivation, or a re-derivation and no derived kind; or a find declaration and no record type. */""",
"""re-derivation, or a re-derivation and no derived kind; or relationship kinds and nothing that tells what went of
 *  them, or the reverse; or a find declaration and no record type. */"""),
("""the call of the relationships at the node that went with a letter's file: nothing where it declares no such read. */""",
"""the call of the relationships at the node that went with a letter's file. Asked of a package that registered no
 *  relationship kind, it is a defect and throws, since silence would read as nothing gone. */"""),
)
sub(K+'src/neighbours.ts',("""export const relationshipsRemoved = (
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RelationshipsRemovedAsk,
): readonly RemovedNote[] => Reader.of(reader).registry.dimensions.get(owner)?.removed?.(ctx, ask) ?? [];
""","""export function relationshipsRemoved(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  const removed = Reader.of(reader).registry.dimensions.get(owner)?.removed ?? null;
  if (removed === null) throw new TypeError(`dimension: ${owner} registered no relationship kind`);
  return removed(ctx, ask);
}
"""))
sub(K+'src/registry.ts',
("""    const find = declaration.find ?? null;
""","""    const removed = declaration.removed ?? null;
    const find = declaration.find ?? null;
"""),
("""(neighbours === null)) return refuse("read_mismatch");
""","""(neighbours === null)) return refuse("read_mismatch");
    // canon:tnxf4b — The removal of cited material is never silent
    if ((neighbours === null) !== (removed === null)) return refuse("read_mismatch");
"""),
("      removed: declaration.removed ?? null,\n","      removed,\n"))
E='packages/substrate/entities/src/'
sub(E+'start.ts',("""    removed: (ctx, { node }) => relationshipsRemoved(state, ctx, node),
""","""    removed: (ctx, ask) => relationshipsRemoved(state, ctx, ask),
"""))
sub(E+'removed.ts',
("""its references; and what the declared relations at it cite. */""","""its references; and what the declared relations at it cite; each where its kind is asked. */"""),
("""export function relationshipsRemoved(state: EntitiesState, ctx: CallContext, node: string): readonly RemovedNote[] {
  if (gaveWayIn(state, ctx) === null) return [];
  const relations = state.rows(
    sql`SELECT id, cites, made_at FROM ${RELATION} WHERE (from_entity = ${node} OR to_entity = ${node}) AND withdrawn_at IS NULL`,
  );
  return [
    ...documentsRemoved(state, ctx, node as string as EntityId),
    ...referencesRemoved(state, ctx, node as string as DocumentId),
    ...relations""","""export function relationshipsRemoved(
  state: EntitiesState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (state.kinds === null) throw new TypeError("entities: its kinds were not registered");
  if (gaveWayIn(state, ctx) === null) return [];
  const { declared, resolvesTo } = state.kinds;
  const isAsked = (name: RelationshipKindName) => kinds === null || kinds.includes(name);
  const relations = state
    .rows(
      sql`SELECT id, kind, cites, made_at FROM ${RELATION} WHERE (from_entity = ${node} OR to_entity = ${node}) AND withdrawn_at IS NULL`,
    )
    .filter(({ kind }) => isAsked(declared[text(kind) as RelationKind]));
  return [
    ...(isAsked(resolvesTo)
      ? [
          ...documentsRemoved(state, ctx, node as string as EntityId),
          ...referencesRemoved(state, ctx, node as string as DocumentId),
        ]
      : []),
    ...relations"""),
("""import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
""","""import type { RelationshipKindName, RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
"""),
("import type { DocumentId, EntityId } from","import type { DocumentId, EntityId, RelationKind } from"))
O='packages/substrate/obligations/src/'
sub(O+'start.ts',("removed: (ctx, { node }) => relationshipsRemoved(state.serve(), ctx, node)","removed: (ctx, ask) => relationshipsRemoved(state.serve(), ctx, ask)"))
sub(O+'removed.ts',
("""duties or is owed them, those duties. */""","""duties or is owed them, those duties; each where its kind is asked. Whether one that
 *  somebody bore was a duty or a power is known to nobody any more, so it is told of either. */"""),
("""export function relationshipsRemoved(state: ObligationsState, ctx: CallContext, node: string): readonly RemovedNote[] {
  if (gave""","""export function relationshipsRemoved(
  state: ObligationsState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (gave"""),
("""  if (node.startsWith("DUT-")) {
""","""  const { owes, holdsPower, owedTo, metBy, usedIn } = state.names();
  const isAsked = (...names: readonly RelationshipKindName[]) => kinds === null || names.some((one) => kinds.includes(one));
  if (node.startsWith("DUT-")) {
"""),
("""    const met = state.rows(
      sql`SELECT event FROM ${MATCH} m WHERE obligation = ${node} AND event IS NOT NULL AND seq = (SELECT max(n.seq) FROM ${MATCH} n WHERE n.obligation = m.obligation AND n.occurrence = m.occurrence)`,
    );
    return [...met.flatMap((row) => matchedRemoved(state, ctx, row)), ...usesRemoved(state, ctx, node)];
""","""    const met = isAsked(metBy)
      ? state.rows(
          sql`SELECT event FROM ${MATCH} m WHERE obligation = ${node} AND event IS NOT NULL AND seq = (SELECT max(n.seq) FROM ${MATCH} n WHERE n.obligation = m.obligation AND n.occurrence = m.occurrence)`,
        )
      : [];
    return [
      ...met.flatMap((row) => matchedRemoved(state, ctx, row)),
      ...(isAsked(usedIn) ? usesRemoved(state, ctx, node) : []),
    ];
"""),
("""  return (["obligor", "obligee"] as const).flatMap((as) =>
    listRemoved(""","""  const places = [...(isAsked(owes, holdsPower) ? (["obligor"] as const) : []), ...(isAsked(owedTo) ? (["obligee"] as const) : [])];
  return places.flatMap((as) =>
    listRemoved("""))
N='packages/substrate/norms/src/'
sub(N+'relations.ts',("removed: (ctx, { node }) => relationsRemoved(state.serve(), ctx, node)","removed: (ctx, ask) => relationsRemoved(state.serve(), ctx, ask)"))
sub(N+'removed.ts',
("""of the standing relations at a norm, or of""","""of the standing relations of the kinds asked at a norm, or of"""),
("""export function relationsRemoved(state: NormsState, ctx: CallContext, node: string): readonly RemovedNote[] {""",
"""export function relationsRemoved(
  state: NormsState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {"""),
("""    .filter((row) => withdrawalOf(state, text(row.id)) === null)
    .map(relationRead);
  return""","""    .filter((row) => kinds === null || (kinds as readonly string[]).includes(text(row.kind)))
    .filter((row) => withdrawalOf(state, text(row.id)) === null)
    .map(relationRead);
  return"""),
("""import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
""","""import type { RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
"""))
T='packages/substrate/time/src/'
sub(T+'start.ts',("removed: (ctx, { node }) => atRemoved(state.serve(), ctx, node)","removed: (ctx, ask) => relationshipsRemoved(state.serve(), ctx, ask)"),
("import { atRemoved } from","import { relationshipsRemoved } from"))
sub(T+'removed.ts',
(""" *  in one of the roles where some are given: of these""",""" *  in one of the roles where some are given, `null` among them for a concern: of these"""),
("""  roles: readonly string[] | null,
  gaveWay""","""  roles: readonly (string | null)[] | null,
  gaveWay"""),
("""roles === null || (role !== null && roles.includes(text(role))))""","""roles === null || roles.includes(textOrNull(role)))"""),
("""  kinds: readonly EventKind[] | null,
  roles: readonly string[] | null,
): readonly""","""  kinds: readonly EventKind[] | null,
  roles: readonly (string | null)[] | null,
): readonly"""),
("""/** Each letter once, by its id, with the last day told of it. */
""","""/** What the call is told went of the relationships at a node, of the kinds a walk asks. An event's relationships but for
 *  who took part are told of together, since what attested one may have attested any of them. */
// canon:tnxf4b — The removal of cited material is never silent
export function relationshipsRemoved(
  state: TimeState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const { roles: names, concerns } = state.names();
  const roles = ROLES.filter((role) => kinds?.includes(names[role]) ?? true);
  // More is asked than who took part: what events concern, or how they stand to one another.
  if (kinds === null || kinds.length > roles.length) {
    if (standing(state, node) !== null || kinds === null) return atRemoved(state, ctx, node);
    return listRemoved(state, ctx, node, null, kinds.includes(concerns) ? [...roles, null] : roles);
  }
  const event = standing(state, node);
  return event === null
    ? listRemoved(state, ctx, node, null, roles)
    : participantsRemoved(state, ctx, event, roles);
}

/** Each letter once, by its id, with the last day told of it. */
"""),
("""import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
""","""import type { RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
"""),
("""import { attestedOnce, kindSeen""","""import { ROLES } from "./declare.ts";
import { attestedOnce, kindSeen"""))
