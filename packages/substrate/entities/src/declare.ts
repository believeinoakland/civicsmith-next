// What entities declares: its package and id kinds, its closed lists, and its ops with the parsers their arguments
// enter by from outside. A parser checks only each argument's type; what each holds is judged by the op itself.
import type { NotASession } from "@civicsmith/kernel-authority";
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type {
  AliasAbsent,
  AliasHeld,
  ArgumentsMalformed,
  CitationRefused,
  ConcernedDocument,
  DeclaredRelation,
  DocumentId,
  DocumentUnknown,
  Entity,
  EntityId,
  EntityKind,
  EntityUnknown,
  IdentifierAbsent,
  IdentifierFound,
  IdentifierHeld,
  IdentifierUnrecognized,
  IdsOver,
  KindUnknown,
  LeftOut,
  Page,
  PositionMalformed,
  ReferencesOver,
  RelationId,
  RelationKind,
  RelationKindUnknown,
  RelationSelf,
  RelationUnknown,
  Removed,
  Resolution,
  ResolutionUnknown,
  SchemeIdentifier,
  SpaceUnknown,
  TextMalformed,
  Unresolved,
} from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-entities");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
export const ENTITY_ID: IdKind<"ENT"> = must(declareIdKind("ENT", "sequential", null, false), "the entity id kind");

export const RELATION_ID: IdKind<"REL"> = must(declareIdKind("REL", "sequential", null, false), "the relation id kind");

// canon:8va9ez — Entities, resolutions and connections belong to the shared record, not to a project
export const ENTITIES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([ENTITY_ID, RELATION_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-passages"),
    named("@civicsmith/kernel-scheduler"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:dnkf6v — Every kind the registry carries is a legal subject
export const ENTITY_KINDS: readonly EntityKind[] = Object.freeze([
  "source",
  "institution",
  "office",
  "movement",
  "person",
  "body",
  "ordinance",
  "parcel",
  "contract",
  "fund",
  "proceeding",
]);

// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const RELATION_KINDS: readonly RelationKind[] = Object.freeze(["proxy_for", "member_of", "overlaps"]);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a list of anything, the
 *  directory's order, or anything (an absent `unknown` or nullable argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "texts?" | "number" | "list" | "order" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "texts?":
      return value === null || (Array.isArray(value) && value.every((item) => typeof item === "string"));
    case "number":
      return typeof value === "number";
    case "list":
      return Array.isArray(value);
    case "order":
      return value === "newest" || value === "name";
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type === "text?" || type === "texts?" || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act by which a decided one lands, and no decision of its own. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only unless the classes say otherwise. */
function authoredOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
): Op<A, T, C, AuthoredNature> {
  const op = declareOp<A, "one", T, C, AuthoredNature>({
    owner: PACKAGE_NAME,
    name,
    classes,
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight,
    parse,
  });
  if (!op.ok) throw new TypeError(`entities: the op ${name} breaks a fence (${op.code})`);
  return op.value;
}

const MODEL_USES = modelUses(ENTITY_KINDS);

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  classes: readonly CallerClass[] = ["interface", "assistant"],
): Op<A, T, C, LookNature> {
  const op = declareOp<A, "one", T, C, LookNature>({
    owner: PACKAGE_NAME,
    name,
    classes,
    applies: "one",
    target: null,
    dryRun: false,
    nature: "look",
    parse,
    model: MODEL_USES[name],
  });
  if (!op.ok) throw new TypeError(`entities: the op ${name} breaks a fence (${op.code})`);
  return op.value;
}

// ---- the ops' arguments ----

export type CreateEntityArgs = { readonly kind: string; readonly label: string; readonly aliases: readonly string[] };
export type AliasArgs = { readonly entity: string; readonly alias: string };
export type WithdrawAliasArgs = AliasArgs & { readonly reason: string };
export type DeclareRelationArgs = {
  readonly from: string;
  readonly to: string;
  readonly kind: string;
  readonly justification: string;
  readonly cites: unknown;
};
export type WithdrawRelationArgs = { readonly relation: string; readonly reason: string };
export type AddIdentifierArgs = {
  readonly entity: string;
  readonly space: string;
  readonly value: string;
  readonly valid: unknown;
  readonly basis: unknown;
};
export type WithdrawIdentifierArgs = {
  readonly entity: string;
  readonly space: string;
  readonly value: string;
  readonly reason: string;
};
export type ResolveArgs = { readonly document: string; readonly references: readonly unknown[] };
export type TestifyArgs = {
  readonly document: string;
  readonly reference: unknown;
  readonly entity: string;
  readonly basis: string;
};
export type ReportArgs = {
  readonly document: string;
  readonly reference: unknown;
  readonly entity: string;
  readonly reason: string;
};
export type EntityArgs = { readonly entity: string };
export type PageArgs = { readonly entity: string; readonly after: string | null; readonly limit: number };
export type SubjectsArgs = {
  readonly words: string;
  readonly kinds: readonly string[] | null;
  readonly after: string | null;
  readonly limit: number;
};
export type DirectoryArgs = {
  readonly kinds: readonly string[] | null;
  readonly order: "newest" | "name";
  readonly after: string | null;
  readonly limit: number;
};

export const parseCreateEntity = parser<CreateEntityArgs>({ kind: "text", label: "text", aliases: "texts" });
export const parseAlias = parser<AliasArgs>({ entity: "text", alias: "text" });
export const parseWithdrawAlias = parser<WithdrawAliasArgs>({ entity: "text", alias: "text", reason: "text" });
export const parseDeclareRelation = parser<DeclareRelationArgs>({
  from: "text",
  to: "text",
  kind: "text",
  justification: "text",
  cites: "any",
});
export const parseWithdrawRelation = parser<WithdrawRelationArgs>({ relation: "text", reason: "text" });
export const parseAddIdentifier = parser<AddIdentifierArgs>({
  entity: "text",
  space: "text",
  value: "text",
  valid: "any",
  basis: "any",
});
export const parseWithdrawIdentifier = parser<WithdrawIdentifierArgs>({
  entity: "text",
  space: "text",
  value: "text",
  reason: "text",
});
export const parseResolve = parser<ResolveArgs>({ document: "text", references: "list" });
export const parseTestify = parser<TestifyArgs>({ document: "text", reference: "any", entity: "text", basis: "text" });
export const parseReport = parser<ReportArgs>({ document: "text", reference: "any", entity: "text", reason: "text" });
export const parseEntity = parser<EntityArgs>({ entity: "text" });
export const parseByAlias = parser<{ readonly alias: string }>({ alias: "text" });
export const parseByIdentifier = parser<{ readonly space: string; readonly value: string; readonly at: string }>({
  space: "text",
  value: "text",
  at: "text",
});
export const parseDocument = parser<{ readonly document: string }>({ document: "text" });
export const parsePage = parser<PageArgs>({ entity: "text", after: "text?", limit: "number" });
export const parseSubjects = parser<SubjectsArgs>({ words: "text", kinds: "texts?", after: "text?", limit: "number" });
export const parseDirectory = parser<DirectoryArgs>({
  kinds: "texts?",
  order: "order",
  after: "text?",
  limit: "number",
});
export const parseLabels = parser<{ readonly ids: readonly string[] }>({ ids: "texts" });

// ---- the ops ----

// canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
// canon:ftqxt0 — A contract is registered as an entity, with aliases and scheme identifiers
export const createEntity: Op<
  CreateEntityArgs,
  { readonly entity: EntityId },
  ArgumentsMalformed | KindUnknown | TextMalformed,
  "authored"
> = authoredOp("create_entity", parseCreateEntity, OBSERVATION);

// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const addAlias: Op<
  AliasArgs,
  { readonly entity: EntityId; readonly alias: string },
  ArgumentsMalformed | EntityUnknown | TextMalformed | AliasHeld,
  "authored"
> = authoredOp("add_alias", parseAlias, REVERSIBLE);

// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const withdrawAlias: Op<
  WithdrawAliasArgs,
  { readonly entity: EntityId; readonly alias: string },
  ArgumentsMalformed | EntityUnknown | TextMalformed | AliasAbsent,
  "authored"
> = authoredOp("withdraw_alias", parseWithdrawAlias);

// canon:pmmj9c — A relation the team declares between two entities is constitutive, not evidentiary
export const declareRelation: Op<
  DeclareRelationArgs,
  { readonly relation: RelationId },
  | ArgumentsMalformed
  | CitationRefused
  | DocumentUnknown
  | EntityUnknown
  | RelationKindUnknown
  | RelationSelf
  | TextMalformed,
  "authored"
> = authoredOp("declare_relation", parseDeclareRelation);

// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export const withdrawRelation: Op<
  WithdrawRelationArgs,
  { readonly relation: RelationId },
  ArgumentsMalformed | RelationUnknown | TextMalformed,
  "authored"
> = authoredOp("withdraw_relation", parseWithdrawRelation);

export const addIdentifier: Op<
  AddIdentifierArgs,
  { readonly entity: EntityId; readonly identifier: SchemeIdentifier },
  | ArgumentsMalformed
  | CitationRefused
  | DocumentUnknown
  | EntityUnknown
  | SpaceUnknown
  | IdentifierUnrecognized
  | IdentifierHeld,
  "authored"
> = authoredOp("add_identifier", parseAddIdentifier, REVERSIBLE);

export const withdrawIdentifier: Op<
  WithdrawIdentifierArgs,
  { readonly entity: EntityId },
  ArgumentsMalformed | EntityUnknown | SpaceUnknown | IdentifierAbsent | TextMalformed,
  "authored"
> = authoredOp("withdraw_identifier", parseWithdrawIdentifier);

// The scheduler's class is admitted as well: the slice that reads documents reads what a member opened, cited or asked
// for in the background.
// canon:9h9mg8 — From readings to entities
export const resolve: Op<
  ResolveArgs,
  readonly (Resolution | Unresolved)[],
  ArgumentsMalformed | CitationRefused | DocumentUnknown | ReferencesOver,
  "authored"
> = authoredOp("resolve_references", parseResolve, MACHINERY, ["interface", "scheduler"]);

// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const markReferencesStale: Op<
  ResolveArgs,
  { readonly document: DocumentId; readonly marked: number },
  ArgumentsMalformed | DocumentUnknown | ReferencesOver,
  "authored"
> = authoredOp("mark_references_stale", parseResolve, MACHINERY, ["interface", "scheduler"]);

// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
export const testify: Op<
  TestifyArgs,
  Resolution,
  ArgumentsMalformed | CitationRefused | DocumentUnknown | EntityUnknown | TextMalformed,
  "authored"
> = authoredOp("testify_resolution", parseTestify);

// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export const reportWrongResolution: Op<
  ReportArgs,
  { readonly reported: true },
  ArgumentsMalformed | DocumentUnknown | ResolutionUnknown | TextMalformed,
  "authored"
> = authoredOp("report_wrong_resolution", parseReport);

export const readEntity: Op<EntityArgs, Entity, ArgumentsMalformed | EntityUnknown, "look"> = lookOp(
  "read_entity",
  parseEntity,
);

export const entitiesByAlias: Op<{ readonly alias: string }, readonly Entity[], ArgumentsMalformed, "look"> = lookOp(
  "entities_by_alias",
  parseByAlias,
);

// The scheduler's class is admitted as well: `substrate/analysis` writes a member's requested rows of a table in the
// background, through money's act, which resolves each row's parties here.
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
export const entityByIdentifier: Op<
  { readonly space: string; readonly value: string; readonly at: string },
  IdentifierFound & Removed,
  ArgumentsMalformed | SpaceUnknown,
  "look"
> = lookOp("entity_by_identifier", parseByIdentifier, ["interface", "assistant", "scheduler"]);

// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const referencesRemoved: Op<
  { readonly document: string },
  Removed,
  ArgumentsMalformed | DocumentUnknown,
  "look"
> = lookOp("references_removed", parseDocument);

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const resolutionsFor: Op<
  { readonly document: string },
  readonly ((Resolution | Unresolved) & LeftOut)[],
  ArgumentsMalformed | DocumentUnknown | NotASession,
  "look"
> = lookOp("resolutions_for", parseDocument);

// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const concerns: Op<
  PageArgs,
  Page<ConcernedDocument> & LeftOut & Removed,
  ArgumentsMalformed | EntityUnknown | PositionMalformed,
  "look"
> = lookOp("documents_concerning", parsePage);

// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const namingDocuments: Op<
  PageArgs,
  Page<DocumentId> & LeftOut & Removed,
  ArgumentsMalformed | EntityUnknown | PositionMalformed,
  "look"
> = lookOp("documents_naming", parsePage);

// canon:8fbmdz — A statement's subject is a registry entry, never free text
export const subjectsNamed: Op<
  SubjectsArgs,
  Page<Entity>,
  ArgumentsMalformed | KindUnknown | PositionMalformed,
  "look"
> = lookOp("subjects_named", parseSubjects);

// canon:3j471j — People
// canon:bhmp07 — People may be searched, sorted and ranked by held facts, and a combined measure never orders people
export const entityDirectory: Op<
  DirectoryArgs,
  Page<Entity>,
  ArgumentsMalformed | KindUnknown | PositionMalformed,
  "look"
> = lookOp("entity_directory", parseDirectory);

export const relationsOf: Op<EntityArgs, readonly DeclaredRelation[], ArgumentsMalformed | EntityUnknown, "look"> =
  lookOp("relations_of", parseEntity, ["interface", "assistant", "scheduler"]);

// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export const declaredReach: Op<
  EntityArgs,
  {
    readonly entity: EntityId;
    readonly reaches: readonly { readonly entity: EntityId; readonly through: RelationId }[];
  },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = lookOp("declared_reach", parseEntity);

export const labelsOf: Op<
  { readonly ids: readonly string[] },
  readonly { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null }[],
  ArgumentsMalformed | IdsOver,
  "look"
> = lookOp("labels_of", parseLabels);
