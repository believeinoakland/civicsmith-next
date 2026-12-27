// Starting entities: its kinds and read registered with `kernel/dimension`, its ops provided, and its handle made; and
// its entries registered as a row kind with `kernel/record`, and the consumer of its own with `kernel/scheduler`.
import { type DimensionHold, registerDimension } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OpNameTaken,
  type OpNotOwned,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import { type KindNotDeclared, type RecordHold, type RowKindTaken, registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type { DocumentSight, Entities, JurisdictionReader, KindsUnregistered } from "../contract.ts";
import {
  addAlias,
  addIdentifier,
  concerns,
  createEntity,
  declaredReach,
  declareRelation,
  ENTITY_ID,
  entitiesByAlias,
  entityByIdentifier,
  entityDirectory,
  labelsOf,
  markReferencesStale,
  namingDocuments,
  parseByAlias,
  parseDocument,
  parseEntity,
  parseLabels,
  RELATION_KINDS,
  readEntity,
  referencesRemoved,
  relationsOf,
  reportWrongResolution,
  resolutionsFor,
  resolve,
  subjectsNamed,
  testify,
  withdrawAlias,
  withdrawIdentifier,
  withdrawRelation,
} from "./declare.ts";
import { entitiesExpunged } from "./expunged.ts";
import { addIdentifierRun, entityByIdentifierRun, withdrawIdentifierRun } from "./identifiers.ts";
import { HUB_BOUND, neighboursOf } from "./neighbours.ts";
import { accept, refuse } from "./outcome.ts";
import { concernsRun, entityDirectoryRun, namingDocumentsRun, subjectsNamedRun } from "./reads.ts";
import {
  addAliasRun,
  createEntityRun,
  entitiesByFold,
  heldEntity,
  labelsOfIds,
  readEntityRun,
  withdrawAliasRun,
} from "./registry.ts";
import { declareRelationRun, reachOf, standingRelations, withdrawRelationRun } from "./relations.ts";
import { relationshipsRemoved, referencesRemoved as removedOfLetter } from "./removed.ts";
import { markStaleRun, reportRun, resolutionsForRun, resolveRun, testifyRun } from "./resolve.ts";
import { documentId } from "./shapes.ts";
import { EntitiesState, type KindNames } from "./state.ts";

/** The most ids one `labelsOf` call takes. */
const LABELS_MAX = 500;

// Every op is provided here, at startup, before the composition root admits a caller. Each handler runs its op's
// parser first, as the door does, so a package's call is held to the same checks as a request from outside.
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startEntities(
  store: PackageStore,
  ops: PackageOps,
  dimension: DimensionHold,
  jurisdiction: JurisdictionReader,
  documents: DocumentSight,
  clock: Clock,
): Outcome<
  Entities,
  KindsUnregistered | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly dimensionCode?: string }
> {
  const state = new EntitiesState(store, jurisdiction, documents, clock);
  const registered = registerDimension(dimension, {
    recordTypes: [],
    relationshipKinds: [
      ...RELATION_KINDS.map((name) => ({ name, graded: false, hubBound: HUB_BOUND, class: "declared" as const })),
      { name: "resolves_to", graded: true, hubBound: HUB_BOUND, class: "evidenced" as const },
    ],
    neighbours: (ctx, ask) => {
      if (state.kinds === null) throw new TypeError("entities: its kinds were not registered");
      return neighboursOf(state, state.kinds, ctx, ask);
    },
    removed: (ctx, { node }) => relationshipsRemoved(state, ctx, node),
  });
  if (!registered.ok) return refuse("kinds_unregistered", { dimensionCode: registered.code });
  const [proxyFor, memberOf, overlaps, resolvesTo] = registered.value;
  if (proxyFor === undefined || memberOf === undefined || overlaps === undefined || resolvesTo === undefined)
    throw new TypeError("entities: the registry named fewer kinds than were registered");
  const kinds: KindNames = { declared: { proxy_for: proxyFor, member_of: memberOf, overlaps }, resolvesTo };
  state.kinds = kinds;
  const looked =
    <A, T, C extends string>(
      parse: (input: unknown) => Outcome<A, C>,
      run: (ctx: CallContext, args: A) => Outcome<T, C>,
    ) =>
    async (ctx: CallContext, given: unknown) => {
      const args = parse(given);
      return args.ok ? run(ctx, args.value) : args;
    };
  const provisions: readonly Outcome<true, OpNotOwned | OpNameTaken | DryRunMismatch | "standing_check_mismatch">[] = [
    provideOp(ops, createEntity, (ctx, args) => createEntityRun(state, ctx, args), null, null),
    provideOp(ops, addAlias, (ctx, args) => addAliasRun(state, ctx, args), null, null),
    provideOp(ops, withdrawAlias, (ctx, args) => withdrawAliasRun(state, ctx, args), null, null),
    provideOp(ops, declareRelation, (ctx, args) => declareRelationRun(state, ctx, args), null, null),
    provideOp(ops, withdrawRelation, (ctx, args) => withdrawRelationRun(state, ctx, args), null, null),
    provideOp(ops, addIdentifier, (ctx, args) => addIdentifierRun(state, ctx, args), null, null),
    provideOp(ops, withdrawIdentifier, (ctx, args) => withdrawIdentifierRun(state, ctx, args), null, null),
    provideOp(ops, resolve, (ctx, args) => resolveRun(state, ctx, args), null, null),
    provideOp(ops, markReferencesStale, (ctx, args) => markStaleRun(state, ctx, args), null, null),
    provideOp(ops, testify, (ctx, args) => testifyRun(state, ctx, args), null, null),
    provideOp(ops, reportWrongResolution, (ctx, args) => reportRun(state, ctx, args), null, null),
    provideOp(
      ops,
      readEntity,
      (ctx, given) => {
        const args = parseEntity(given);
        return args.ok ? readEntityRun(state, ctx, args.value.entity) : Promise.resolve(args);
      },
      null,
      null,
    ),
    provideOp(
      ops,
      entitiesByAlias,
      looked(parseByAlias, (ctx, args) => accept(entitiesByFold(state, ctx, args.alias))),
      null,
      null,
    ),
    provideOp(ops, entityByIdentifier, (ctx, args) => entityByIdentifierRun(state, ctx, args), null, null),
    provideOp(
      ops,
      resolutionsFor,
      (ctx, given) => {
        const args = parseDocument(given);
        return args.ok ? resolutionsForRun(state, ctx, args.value.document) : Promise.resolve(args);
      },
      null,
      null,
    ),
    provideOp(
      ops,
      referencesRemoved,
      looked(parseDocument, (ctx, args) => {
        const document = documentId(args.document);
        if (document === null) return refuse("arguments_malformed");
        return state.sees(ctx, document)
          ? accept({ removed: removedOfLetter(state, ctx, document) })
          : refuse("document_unknown");
      }),
      null,
      null,
    ),
    provideOp(ops, concerns, (ctx, args) => concernsRun(state, ctx, args), null, null),
    provideOp(ops, namingDocuments, (ctx, args) => namingDocumentsRun(state, ctx, args), null, null),
    provideOp(ops, subjectsNamed, (ctx, args) => subjectsNamedRun(state, ctx, args), null, null),
    provideOp(ops, entityDirectory, (ctx, args) => entityDirectoryRun(state, ctx, args), null, null),
    provideOp(
      ops,
      relationsOf,
      looked(parseEntity, (ctx, args) => {
        const entity = heldEntity(state, args.entity);
        return entity === null ? refuse("entity_unknown") : accept(standingRelations(state, ctx, entity));
      }),
      null,
      null,
    ),
    provideOp(
      ops,
      declaredReach,
      looked(parseEntity, (ctx, args) => {
        const entity = heldEntity(state, args.entity);
        return entity === null ? refuse("entity_unknown") : accept({ entity, reaches: reachOf(state, ctx, entity) });
      }),
      null,
      null,
    ),
    provideOp(
      ops,
      labelsOf,
      looked(parseLabels, (_ctx, args) =>
        args.ids.length > LABELS_MAX ? refuse("ids_over") : accept(labelsOfIds(state, args.ids)),
      ),
      null,
      null,
    ),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("entities: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Entities);
}

// The registry answers every entry to every call, and so does the record: an entry that only hidden documents name must
// not read as unknown, which would tell of them. What tells that somebody looked into one asks `entitySeen` instead.
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const registerEntityRows = (
  entities: Entities,
  record: RecordHold,
): Outcome<true, KindNotDeclared | RowKindTaken> => {
  const state = EntitiesState.of(entities);
  return registerRowKind(record, ENTITY_ID, (id) => heldEntity(state, id) !== null);
};

export const registerEntitiesExpunged = (
  entities: Entities,
  scheduler: SchedulerHold,
  record: RecordHold,
  randomness: Randomness,
): ReturnType<typeof registerConsumer> => {
  const state = EntitiesState.of(entities);
  state.record = record;
  state.randomness = randomness;
  return registerConsumer(scheduler, entitiesExpunged(state, record));
};
