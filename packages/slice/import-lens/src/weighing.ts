// An imported edition weighed under another lens and set against this side's own bar, and the statements this side
// applies to its legs. The edition never changes: everything here is worked out from its signed text at each read.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type AgainstBar, againstBar, type FrozenStrength } from "@civicsmith/slice-basis";
import { type LensFingerprint, lensFor } from "@civicsmith/slice-bias";
import type { CaseDocument, LensStatement } from "@civicsmith/slice-case-document";
import type { TextMalformed } from "@civicsmith/slice-import";
import type * as Held from "@civicsmith/slice-import-keeping";
import { documentInHand, type FindingInHand } from "@civicsmith/slice-import-keeping";
import { type Lens, type Reweighing, reweigh, type StatementRef } from "@civicsmith/tool-case-checker";
import type * as C from "../contract.ts";
import { type Edition, editionAsked, editionOf, findingHeld, findingsHeld, printedBy, refOf } from "./held.ts";
import { drawn } from "./ids.ts";
import { type Answer, accept, type Judged, refuse, refuseOf, refuseTelling } from "./outcome.ts";
import { actRefused, type LensState, positionRefused, runIn, seesProject } from "./state.ts";
import { APPLIED, APPLIED_WORDS } from "./tables.ts";
import { json, jsonOrNull, textOrNull, wordsOf, written } from "./values.ts";

export type Stated = Pick<LensStatement, "id" | "kind" | "subject" | "text">;
export type OwnLens = { readonly fingerprint: LensFingerprint | null; readonly statements: readonly Stated[] };
/** The statements in force on one side, or that they can't be told, which is never read as none. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:8ghvb1 — Undetermined is a first-class answer
export function ownLens(
  state: LensState,
  ctx: CallContext,
  project: string | null,
): Judged<OwnLens, C.OwnLensUnreadable> {
  const lens = lensFor(state.given.bias, ctx, project as Id<string> | null);
  if (lens.inForce === null) return refuse("own_lens_unreadable");
  if (!lens.inForce) return accept({ fingerprint: null, statements: [] });
  // A statement's own id is only its set's, so the two together name it here.
  const statements = lens.statements.map(({ set, id, kind, subject, text }) => ({
    id: `${set}/${id}`,
    kind,
    subject: state.given.subjectNamed(ctx, subject) ?? subject,
    text,
  }));
  return accept({ fingerprint: lens.fingerprint, statements });
}
const alike = (a: Stated, b: Stated): boolean => a.kind === b.kind && a.subject === b.subject && a.text === b.text;
/** The statements an edition prints that this side has in force too, of the same kind, subject and words. */
// canon:y1wem8 — An importing team applies its own lens to an imported case
export const sharedWith = (printed: readonly LensStatement[], own: OwnLens): readonly string[] =>
  printed.filter((one) => own.statements.some((mine) => alike(one, mine))).map(({ id }) => id);

// ---- what a side applied ----

/** What stands where words were, from what an application keeps of who removed them. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const goneAs = (gone: Row): Held.WordsExpunged => ({
  expungedBy: String(gone.by_actor) as Actor,
  at: String(gone.at) as Instant,
  ground: String(gone.ground) as Held.WordsExpunged["ground"],
});

const isInForce = (by: StatementRef, own: OwnLens, shared: readonly string[]): boolean =>
  by.of === "case" ? shared.includes(by.statement) : own.statements.some(({ id }) => id === by.statement);
type Applying = { readonly own: OwnLens; readonly shared: readonly string[] };
function appliedRead(state: LensState, row: Row, { own, shared }: Applying): C.AppliedHere {
  const by: StatementRef = { of: String(row.of_lens) as StatementRef["of"], statement: String(row.statement) };
  const gone = jsonOrNull<Row>(row.gone);
  const words = state.row(
    sql`SELECT words FROM ${APPLIED_WORDS} WHERE application = ${row.application ?? null} AND kind = 'on'`,
  );
  return {
    application: String(row.application) as C.ApplicationId,
    finding: String(row.finding) as Held.ImportedFindingId,
    leg: Number(row.leg),
    by,
    effect: json(row.effect),
    bears: isInForce(by, own, shared) ? "now" : "statement_not_held",
    appliedBy: String(row.by_actor) as Actor,
    appliedAt: String(row.at) as Instant,
    reason: gone === null ? String(words?.words) : goneAs(gone),
  };
}
const appliedBy = (state: LensState, edition: string, project: string | null, on: Applying) =>
  state
    .rows(
      sql`SELECT * FROM ${APPLIED} WHERE edition = ${edition} AND project IS ${project} AND off_by IS NULL ORDER BY n`,
    )
    .map((row) => appliedRead(state, row, on));

/** The lens a side weighs an edition under: the case's statements it holds too, its own, and where it applied any that
 *  is still in force. */
export function sideLens(
  state: LensState,
  edition: Edition,
  findings: readonly FindingInHand[],
  project: string | null,
  own: OwnLens,
) {
  const shared = sharedWith(printedBy(state, edition), own);
  const applied = appliedBy(state, edition.id, project, { own, shared });
  const keyOf = new Map<string, string>(findings.map(({ ref, key }) => [ref.finding, key]));
  const lens: Lens = {
    is: "own",
    keeps: shared,
    statements: own.statements,
    applications: applied.flatMap(({ finding, leg, by, effect, bears }) =>
      bears === "now" ? [{ finding: keyOf.get(finding) ?? "", leg, by, effect }] : [],
    ),
  };
  return { lens, shared, applied };
}
export function weigh(document: CaseDocument, lens: Lens): Reweighing {
  const weighed = reweigh(document, lens);
  if (!weighed.ok) throw new TypeError(`import-lens: a lens made here does not fit its case (${weighed.code})`);
  return weighed.value;
}

// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
function ownBar({ projects }: LensState, ctx: CallContext, project: string | null): C.OwnBar {
  const bar = projects === null ? "undetermined" : projects.bar(ctx, project as Id<string> | null);
  return bar === "undetermined" ? { bar } : { bar };
}

export async function weighRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly at: Held.ImportedAsked; readonly lens: Lens["is"]; readonly under: C.Under },
): Answer<
  C.Weighed,
  | Held.EditionRefused
  | NonNullable<ReturnType<typeof positionRefused>>
  | C.OwnLensUnreadable
  | Held.TextLost
  | "files_unavailable"
> {
  const { under } = args;
  const asked = editionAsked(state, args.at);
  if (!asked.ok) return asked;
  const refused = positionRefused(state, ctx, under);
  if (refused !== null) return refuse(refused);
  const read = await documentInHand(state.given.held, ctx, refOf(asked.value));
  if (!read.ok) return read;
  const edition = editionOf(state, asked.value.id);
  if (edition === null) return refuse("edition_expunged");
  const findings = [...findingsHeld(state, edition)];
  const own = args.lens === "own" ? ownLens(state, ctx, under) : null;
  if (own !== null && !own.ok) return own;
  const side = own === null ? null : sideLens(state, edition, findings, under, own.value);
  const reweighing = weigh(read.value.document, side?.lens ?? ({ is: args.lens } as Lens));
  const bar = ownBar(state, ctx, under);
  const against = (strength: FrozenStrength | null): AgainstBar | null =>
    bar.bar === "undetermined" || strength === null ? null : againstBar(bar.bar, strength);
  const weighed = new Map(reweighing.findings.map((one) => [one.finding, one.under]));
  return accept({
    at: refOf(edition),
    reweighing,
    ownBar: bar,
    publisher: edition.publisher,
    against: findings.map(({ ref, key, published }) => ({
      finding: ref.finding,
      key,
      published: against(published),
      under: against(weighed.get(key) ?? null),
    })),
    own:
      side === null || own === null
        ? null
        : {
            fingerprint: own.value.fingerprint,
            statements: own.value.statements,
            shared: side.shared,
            applied: side.applied,
          },
  });
}

// ---- applying one ----

type ActBarred = "not_a_session" | "capability_missing" | NonNullable<ReturnType<typeof positionRefused>>;
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export async function applyRun(
  state: LensState,
  ctx: CallContext,
  args: {
    readonly at: Held.ImportedAsked;
    readonly under: C.Under;
    readonly finding: string;
    readonly leg: number;
    readonly by: StatementRef;
    readonly effect: C.AppliedHere["effect"];
    readonly reason: string;
  },
): Answer<
  C.AppliedHere,
  | ActBarred
  | Held.EditionRefused
  | Held.ImportedFindingUnknown
  | C.LegNotThere
  | C.StatementNotHeld
  | C.OwnLensUnreadable
  | TextMalformed
> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof applyRun>> => {
    const { under, finding, leg, by, effect } = args;
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, under);
    if (refused !== null) return refuse(refused);
    const asked = editionAsked(state, args.at);
    if (!asked.ok) return asked;
    const edition = asked.value;
    const held = findingHeld(state, edition, finding);
    if (held === null) return refuseOf("imported_finding_unknown", [finding]);
    if (!Number.isSafeInteger(leg) || leg < 0 || leg >= held.legs)
      return refuseTelling("leg_not_there", { leg, legs: held.legs });
    const own = ownLens(state, ctx, under);
    if (!own.ok) return own;
    const shared = sharedWith(printedBy(state, edition), own.value);
    if (!isInForce(by, own.value, shared)) return refuseTelling("statement_not_held", { statement: by.statement });
    const reason = wordsOf("reason", args.reason);
    if (!reason.ok) return reason;
    const application = drawn(state.given.randomness);
    const at = state.instant();
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${APPLIED} (application, edition, project, finding, leg, of_lens, statement, effect, by_actor, at) VALUES (${application}, ${edition.id}, ${under}, ${finding}, ${leg}, ${by.of}, ${by.statement}, ${written(effect)}, ${ctx.caller}, ${at}) RETURNING *`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${APPLIED_WORDS} (application, kind, edition, project, words) VALUES (${application}, 'on', ${edition.id}, ${under}, ${reason.value})`,
    );
    return accept(appliedRead(state, row ?? {}, { own: own.value, shared }));
  });
}

/** An application the call may see: a project's, only one of a project it sees in full. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function applicationSeen(state: LensState, ctx: CallContext, application: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${APPLIED} WHERE application = ${application}`);
  const project = textOrNull(row?.project);
  return row !== null && (project === null || seesProject(ctx, project)) ? row : null;
}
export async function takeOffRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly application: string; readonly reason: string },
): Answer<{ readonly application: C.ApplicationId }, ActBarred | C.ApplicationUnknown | TextMalformed> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof takeOffRun>> => {
    const { application } = args;
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = applicationSeen(state, ctx, application);
    if (row === null || row.off_by !== null) return refuse("application_unknown");
    const position = positionRefused(state, ctx, textOrNull(row.project));
    if (position !== null) return refuse(position);
    const reason = wordsOf("reason", args.reason);
    if (!reason.ok) return reason;
    runIn(
      tx,
      sql`UPDATE ${APPLIED} SET off_by = ${ctx.caller}, off_at = ${state.instant()} WHERE application = ${application}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${APPLIED_WORDS} (application, kind, edition, project, words) VALUES (${application}, 'off', ${row.edition ?? null}, ${row.project ?? null}, ${reason.value})`,
    );
    return accept({ application: application as C.ApplicationId });
  });
}
