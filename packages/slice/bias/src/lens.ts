// The lens: which adoptions put which revisions in force, the statements they come to, the fingerprint, and everything
// the lens says of itself aloud. It is computed afresh at each read from the adoptions and the revisions they pin.
import { canonicalJson, type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type EntityId, entityOf, type RelationId, reachedFrom } from "@civicsmith/substrate-entities";
import type {
  Bias,
  BiasSetId,
  InteractionListed,
  Lens,
  LensFingerprint,
  LensLevel,
  LensStamp,
  LensStatement,
  LensUndetermined,
  LensUnreadable,
  OverrideListed,
  PinNotInForce,
  RevisionNumber,
  RevisionState,
  SetContent,
  SetInForce,
  Statement,
  StatementBearing,
  StatementRef,
  StatementStanding,
  SubjectsOver,
} from "../contract.ts";
import { wordsOf } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { isLimit, refKey, setId, statementNumber, text } from "./shapes.ts";
import { BiasState, sees } from "./state.ts";
import { ADOPTION, REVISION, SET, STANDS, STATEMENT } from "./tables.ts";

/** A revision put in force, or once in force, at a level. */
type Pin = { readonly set: BiasSetId; readonly revision: RevisionNumber; readonly level: LensLevel };

/** What makes a lens before its disclosures: no more is needed to stamp or compare work. */
export type Core =
  | { readonly inForce: false; readonly pinsNotInForce: readonly PinNotInForce[] }
  | LensUndetermined
  | {
      readonly inForce: true;
      readonly pinsNotInForce: readonly PinNotInForce[];
      readonly pins: readonly Pin[];
      readonly sets: readonly SetInForce[];
      readonly statements: readonly LensStatement[];
      readonly overrides: readonly OverrideListed[];
      readonly fingerprint: LensFingerprint;
    };

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const refOf = (one: LensStatement): StatementRef => ({ set: one.set, statement: one.id });

/** The digest of every statement of the lens, in its order. */
// canon:t1rtdf — A lens has one fingerprint over its whole effective set
// canon:sxfc7j — What the fingerprint covers, computed before any paging
export const fingerprintOf = (statements: readonly LensStatement[]): LensFingerprint =>
  sha256(
    canonicalJson(
      statements.map((one) => [
        one.set,
        one.id,
        one.kind,
        one.effect,
        one.subject,
        one.text,
        one.justification,
        one.locked,
      ]),
    ),
  ) as string as LensFingerprint;

/** The statements that pinned revisions come to, with what came of each override. An override names a statement of a
 *  set made for the team, whichever level put that set in force; its lock holds only where the team did. */
// canon:wggwty — How the effective lens is formed
// canon:yekv4e — A project may add statements and override the team's, naming what it overrides
// canon:98n310 — A project override of a locked team statement is a conformance error
// canon:tjpk6c — A lock is set by the team's adoption of the statement that carries it, so administrators set locks
function effective(held: readonly (Pin & { readonly words: SetContent })[]): {
  readonly statements: readonly LensStatement[];
  readonly overrides: readonly OverrideListed[];
} {
  const all = held.flatMap(({ set, level, words }) => words.statements.map((one) => ({ ...one, set, level })));
  const byRef = new Map(all.map((one) => [refKey({ set: one.set, statement: one.id }), one]));
  const gone = new Set<string>();
  const overrides: OverrideListed[] = [];
  for (const one of all) {
    if (one.overrides === null) continue;
    const by = { set: one.set, statement: one.id };
    const target = byRef.get(refKey(one.overrides));
    const outcome = target === undefined ? "idle" : target.locked && target.level === "team" ? "violation" : "applied";
    if (outcome === "applied") gone.add(refKey(one.overrides));
    if (outcome === "violation") gone.add(refKey(by));
    overrides.push({
      by,
      of: one.overrides,
      does: one.text === null ? "nullifies" : "replaces",
      outcome,
      justification: one.justification,
      teamJustification: target?.justification ?? null,
    });
  }
  const statements = all
    .filter((one): one is Statement & { set: BiasSetId; level: LensLevel; text: string } => one.text !== null)
    .filter((one) => !gone.has(refKey({ set: one.set, statement: one.id })))
    .sort((a, b) => byText(a.set, b.set) || byText(a.id, b.id));
  return { statements, overrides };
}

/** The lens of a project, or of work outside any, whoever asks. */
// canon:5sxb48 — Which adoptions the lens reads, and in what order
// canon:yez18h — Only a member's authored adoption of an adopted revision puts a lens in force
// canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
// canon:jbv9ws — A pin whose text cannot be produced is undetermined, never "not in force"
export function coreOf(state: BiasState, project: string | null): Core {
  const rows = state.rows(
    sql`SELECT a.*, r.stands_at FROM ${ADOPTION} a JOIN ${SET} s ON s.set_id = a.set_id JOIN ${STANDS} r ON r.set_id = a.set_id AND r.revision = a.revision WHERE a.project IN ('', ${project ?? ""}) AND s.state <> 'retired' ORDER BY a.set_id, a.project`,
  );
  const pinsNotInForce: PinNotInForce[] = [];
  const unreadable: Pin[] = [];
  const held: (Pin & { readonly words: SetContent })[] = [];
  const sets: SetInForce[] = [];
  for (const row of rows) {
    const pin: Pin = {
      set: text(row.set_id) as BiasSetId,
      revision: Number(row.revision) as RevisionNumber,
      level: row.project === "" ? "team" : "project",
    };
    const adopted = { by: text(row.author) as Actor, at: text(row.made_at) as Instant };
    if (row.stands_at !== "adopted") {
      pinsNotInForce.push({ ...pin, standsAt: text(row.stands_at) as RevisionState, ...adopted });
      continue;
    }
    // The team's adoption is read first, so a set both levels put in force is the team's.
    if (held.at(-1)?.set === pin.set || unreadable.at(-1)?.set === pin.set) continue;
    const words = wordsOf(state, pin.set, pin.revision);
    if (words === null) {
      unreadable.push(pin);
      continue;
    }
    held.push({ ...pin, words });
    sets.push({
      ...pin,
      title: words.title,
      ...adopted,
      reason: text(row.reason),
      source: words.source,
      doesNotEnforce: words.doesNotEnforce,
      drafted: { title: words.drafted.title, doesNotEnforce: words.drafted.doesNotEnforce },
    });
  }
  if (unreadable.length > 0) return { inForce: null, unreadable, pinsNotInForce };
  if (held.length === 0) return { inForce: false, pinsNotInForce };
  const { statements, overrides } = effective(held);
  return {
    inForce: true,
    pinsNotInForce,
    pins: held.map(({ set, revision, level }) => ({ set, revision, level })),
    sets,
    statements,
    overrides,
    fingerprint: fingerprintOf(statements),
  };
}

/** The statements that were in force under a stamp, from the revisions it names; none for "no lens", and `null` where
 *  their words are no longer held or the stamp could not say. */
// canon:kgyv0r — Old work stays honest as written because it cites its manifest
export function statementsUnder(state: BiasState, stamp: LensStamp): readonly LensStatement[] | null {
  if (stamp.lens.inForce === null) return null;
  if (!stamp.lens.inForce) return [];
  const held: (Pin & { readonly words: SetContent })[] = [];
  for (const pin of stamp.lens.sets) {
    const words = wordsOf(state, pin.set, pin.revision);
    if (words === null) return null;
    held.push({ ...pin, words });
  }
  return effective(held).statements;
}

/** The entities one entity's statements reach, each with the relation that joins them. */
// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export function reachOf(state: BiasState, ctx: CallContext, subject: string): ReadonlyMap<string, RelationId | null> {
  const reach = new Map<string, RelationId | null>();
  const read = reachedFrom(state.entities, ctx, subject);
  if (read.ok) for (const one of read.value.reaches) if (!reach.has(one.entity)) reach.set(one.entity, one.through);
  return reach.set(subject, null);
}

/** Whether one statement loosens another on its subject by its effect: the one inference it can be told of. */
// canon:53hnbc — Override is defined by effect, not by form
export const loosens = (one: Pick<Statement, "effect">, other: Pick<Statement, "effect">): boolean =>
  one.effect === "licenses" && other.effect === "blocks";

/** Every statement at the project's level that meets one at the team's on a subject without naming it. */
// canon:b8x4gp — A project statement on a team statement's subject is listed as an interaction
function interactionsOf(
  state: BiasState,
  ctx: CallContext,
  statements: readonly LensStatement[],
): readonly InteractionListed[] {
  const team = statements.filter((one) => one.level === "team");
  const out: InteractionListed[] = [];
  if (team.length === 0) return out;
  const reaches = new Map<string, ReadonlyMap<string, RelationId | null>>();
  for (const one of statements) {
    if (one.level !== "project") continue;
    const reach = reaches.get(one.subject) ?? reachOf(state, ctx, one.subject);
    reaches.set(one.subject, reach);
    for (const other of team) {
      const through = reach.get(other.subject);
      if (through === undefined) continue;
      if (one.overrides !== null && refKey(one.overrides) === refKey(refOf(other))) continue;
      out.push({
        project: refOf(one),
        team: refOf(other),
        through,
        loosens: loosens(one, other),
        locked: other.locked,
        justification: one.justification,
        teamJustification: other.justification,
      });
    }
  }
  return out;
}

/** Whether the registry holds the subject. */
export const isRegistered = (state: BiasState, ctx: CallContext, subject: string): boolean =>
  entityOf(state.entities, ctx, subject).ok;

// canon:er92en — The reader is the backstop
// canon:8cnb7e — Introducing a new subject is a loud, disclosed act
function disclosed(state: BiasState, ctx: CallContext, core: Core): Lens {
  if (core.inForce !== true) return core;
  const { fingerprint, sets, statements, overrides, pinsNotInForce } = core;
  const known = new Map<string, boolean>();
  const newSubjects: { readonly statement: StatementRef; readonly subject: EntityId }[] = [];
  for (const one of statements) {
    const held = known.get(one.subject) ?? isRegistered(state, ctx, one.subject);
    known.set(one.subject, held);
    if (!held) newSubjects.push({ statement: refOf(one), subject: one.subject });
  }
  return {
    inForce: true,
    fingerprint,
    sets,
    statements,
    disclosures: { overrides, interactions: interactionsOf(state, ctx, statements), newSubjects },
    pinsNotInForce,
  };
}

/** The lens a call reads for a project: that of one it does not see is the team's own, as for a project that has
 *  adopted nothing. */
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const coreFor = (state: BiasState, ctx: CallContext, project: string | null): Core =>
  coreOf(state, sees(ctx, project) ? project : null);

export function lensFor(bias: Bias, ctx: CallContext, project: Id<string> | null): Lens {
  const state = BiasState.serving(bias);
  return disclosed(state, ctx, coreFor(state, ctx, project));
}

/** The stamp of a lens computed for a project's work. */
export function stampOf(project: string | null, core: Core): LensStamp {
  const id = project as Id<string> | null;
  if (core.inForce === null) return { project: id, lens: { inForce: null } };
  if (!core.inForce) return { project: id, lens: { inForce: false } };
  return { project: id, lens: { inForce: true, fingerprint: core.fingerprint, sets: core.pins } };
}

/** The mark a stamp's lens is compared by: its fingerprint, empty where none was in force, or `null` where the stamp
 *  cannot say. */
export const markOf = (stamp: LensStamp | null): string | null =>
  stamp === null || stamp.lens.inForce === null ? null : stamp.lens.inForce ? stamp.lens.fingerprint : "";

// canon:9b0gb8 — Every work product cites the manifest in force when it was made
export function stampLens(bias: Bias, ctx: CallContext, project: Id<string> | null): LensStamp {
  const state = BiasState.serving(bias);
  // A narrower sight holds only projects, so only one that sees every project can be given an id that names none.
  const known = sees(ctx, project) && (project === null || state.projects(project) !== null);
  return known ? stampOf(project, coreOf(state, project)) : { project, lens: { inForce: null } };
}

function standingIn(core: Core, ref: StatementRef): StatementStanding {
  if (core.inForce === null) return { inForce: null };
  if (!core.inForce) return { inForce: false, fingerprint: null };
  const statement = core.statements.find((one) => one.set === ref.set && one.id === ref.statement);
  const { fingerprint } = core;
  return statement === undefined ? { inForce: false, fingerprint } : { inForce: true, statement, fingerprint };
}

export function statementInForce(
  bias: Bias,
  ctx: CallContext,
  project: Id<string> | null,
  statement: StatementRef,
): StatementStanding {
  const state = BiasState.serving(bias);
  return standingIn(coreFor(state, ctx, project), statement);
}

// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
export async function readStandingRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly project: string | null; readonly set: string; readonly statement: string },
): Promise<Outcome<StatementStanding, never, OffendingItems>> {
  return accept(standingIn(coreFor(state, ctx, args.project), args as unknown as StatementRef));
}

/** The most statements one page of the lens answers. */
const LENS_PAGE_MAX = 500;

/** Reads a position in the lens: the statement read last, which may have left it since. */
function lensPosition(value: string): StatementRef | null {
  const [set, statement, ...rest] = value.split(":");
  const id = setId(set);
  return id === null || rest.length > 0 || statementNumber(statement) === null
    ? null
    : { set: id, statement: statement as StatementRef["statement"] };
}

// canon:g4f60f — Read the lens in force
export async function readLensRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly project: string | null; readonly after: string | null; readonly limit: number },
): Promise<
  Outcome<
    { readonly lens: Lens; readonly total: number; readonly next: string | null },
    "arguments_malformed" | "position_malformed",
    OffendingItems
  >
> {
  if (!isLimit(args.limit, LENS_PAGE_MAX)) return refuse("arguments_malformed");
  const after = args.after === null ? null : lensPosition(args.after);
  if (args.after !== null && after === null) return refuse("position_malformed");
  const lens = disclosed(state, ctx, coreFor(state, ctx, args.project));
  if (lens.inForce !== true) return accept({ lens, total: 0, next: null });
  const rest = lens.statements.filter(
    (one) => after === null || (byText(one.set, after.set) || byText(one.id, after.statement)) > 0,
  );
  const page = rest.slice(0, args.limit);
  const last = page.at(-1);
  return accept({
    lens: { ...lens, statements: page },
    total: lens.statements.length,
    next: rest.length > page.length && last !== undefined ? refKey(refOf(last)) : null,
  });
}

/** The most subjects one asking of what bears on evidence takes. */
const SUBJECTS_MAX = 500;

// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
export function bearingOn(
  bias: Bias,
  ctx: CallContext,
  project: Id<string> | null,
  subjects: readonly EntityId[],
): Outcome<
  { readonly fingerprint: LensFingerprint; readonly bearing: readonly StatementBearing[] } | null,
  LensUnreadable | SubjectsOver
> {
  const state = BiasState.serving(bias);
  if (subjects.length > SUBJECTS_MAX) return refuse("subjects_over");
  const core = coreFor(state, ctx, project);
  if (core.inForce === null) return refuse("lens_unreadable");
  if (!core.inForce) return accept(null);
  const bearing = [...new Set(subjects)].flatMap((subject): readonly StatementBearing[] => {
    const reach = reachOf(state, ctx, subject);
    const here = core.statements.filter((one) => reach.has(one.subject));
    const blocks = here.filter((one) => one.effect === "blocks").map(refOf);
    return here.map((statement) => ({
      subject,
      statement,
      through: reach.get(statement.subject) ?? null,
      yieldsTo:
        statement.effect === "licenses"
          ? blocks.filter((one) => statement.overrides === null || refKey(one) !== refKey(statement.overrides))
          : [],
    }));
  });
  return accept({ fingerprint: core.fingerprint, bearing });
}

/** Every input any lens is computed from, as one digest: each adoption and the state of its set, of the set's standing
 *  revision and of the revision pinned, with whether that revision's words are held. */
// canon:thxehm — A sweep over unchanged lenses changes nothing
export function inputsOf(state: BiasState): string {
  const rows = state.rows(
    sql`SELECT a.project, a.set_id, a.revision, s.state, s.standing, r.stands_at, (SELECT v.statements FROM ${REVISION} v WHERE v.set_id = a.set_id AND v.revision = a.revision) AS stated, (SELECT count(*) FROM ${STATEMENT} w WHERE w.set_id = a.set_id AND w.revision = a.revision) AS held FROM ${ADOPTION} a JOIN ${SET} s ON s.set_id = a.set_id LEFT JOIN ${STANDS} r ON r.set_id = a.set_id AND r.revision = a.revision ORDER BY a.project, a.set_id`,
  );
  return sha256(
    canonicalJson(
      rows.map((row) => [
        row.project,
        row.set_id,
        row.revision,
        row.state,
        row.standing,
        row.stands_at,
        row.stated === row.held,
      ]) as never,
    ),
  );
}

/** The levels a revision is in force at: empty text for the team's, and each project that adopted it. */
export function levelsOf(state: BiasState, set: string, revision: number): readonly string[] {
  return state
    .rows(
      sql`SELECT a.project FROM ${ADOPTION} a JOIN ${STANDS} r ON r.set_id = a.set_id AND r.revision = a.revision WHERE a.set_id = ${set} AND a.revision = ${revision} AND r.stands_at = 'adopted'`,
    )
    .map((row) => text(row.project));
}
