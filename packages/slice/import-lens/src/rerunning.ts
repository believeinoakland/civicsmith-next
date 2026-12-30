// A project's own redoing of an imported edition's work: declaring and ending it, pairing its questions with the
// source's findings, and setting the two side by side. All of it is the project's: a call that does not see the project
// in full is answered as though none had been declared.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql } from "@civicsmith/kernel-store";
import { AXES, type Axis, type FrozenStrength } from "@civicsmith/slice-basis";
import type * as Held from "@civicsmith/slice-import-keeping";
import { documentInHand } from "@civicsmith/slice-import-keeping";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { editionAsked, editionOf, findingHeld, findingsHeld, printedBy, refOf } from "./held.ts";
import { RERUN_ID } from "./ids.ts";
import { type Answer, accept, must, refuse, refuseOf } from "./outcome.ts";
import { batches, orderAfter, pageOf, placed } from "./positions.ts";
import { actRefused, type LensState, positionRefused, runIn, seesProject } from "./state.ts";
import { PAIRED, RERUN } from "./tables.ts";
import { limitOf, textOrNull } from "./values.ts";
import { type OwnLens, ownLens, type Stated, sideLens, weigh } from "./weighing.ts";

const rerunRead = (row: Row): C.Rerun => ({
  rerun: String(row.rerun) as C.RerunId,
  project: String(row.project) as Id<string>,
  of: { imported: String(row.imported) as Held.ImportId, edition: Number(row.number) },
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  ended: textOrNull<Instant>(row.ended),
});
/** A rerun of a project the call sees in full. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function rerunSeen(state: LensState, ctx: CallContext, id: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${RERUN} WHERE rerun = ${id}`);
  return row !== null && seesProject(ctx, String(row.project)) ? row : null;
}

type Position = NonNullable<ReturnType<typeof positionRefused>>;
type Barred = "not_a_session" | "capability_missing";

// canon:p8cfbw — A team receiving another's work reruns it under its own lens
export async function startRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly project: string; readonly at: Held.ImportedAsked },
): Answer<C.Rerun, Barred | Position | Held.EditionRefused | C.RerunDeclared> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof startRun>> => {
    const { project } = args;
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, project, "owner");
    if (refused !== null) return refuse(refused);
    const asked = editionAsked(state, args.at);
    if (!asked.ok) return asked;
    const { id, imported, edition: number } = asked.value;
    if (state.has(sql`SELECT 1 AS held FROM ${RERUN} WHERE project = ${project} AND edition = ${id} AND ended IS NULL`))
      return refuse("rerun_declared");
    const at = state.instant();
    const rerun = must(allocateId(tx, RERUN_ID, Number(at.slice(0, 4)), null), "a rerun's id");
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${RERUN} (rerun, project, imported, edition, number, by_actor, at) VALUES (${rerun}, ${project}, ${imported}, ${id}, ${number}, ${ctx.caller}, ${at}) RETURNING *`,
    );
    return accept(rerunRead(row ?? {}));
  });
}
export async function endRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly rerun: string },
): Answer<C.Rerun, Barred | Position | C.RerunUnknown | C.RerunEnded> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof endRun>> => {
    const barred = actRefused(state, ctx);
    if (barred !== null) return refuse(barred);
    const row = rerunSeen(state, ctx, args.rerun);
    if (row === null) return refuse("rerun_unknown");
    const refused = positionRefused(state, ctx, String(row.project), "owner");
    if (refused !== null) return refuse(refused);
    if (row.ended !== null) return refuse("rerun_ended");
    const ended = state.instant();
    runIn(tx, sql`UPDATE ${RERUN} SET ended = ${ended} WHERE rerun = ${args.rerun}`);
    return accept(rerunRead({ ...row, ended }));
  });
}

// canon:jkcfra — How regrade and rerun work
export async function pairRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly rerun: string; readonly finding: string; readonly question: string; readonly paired: boolean },
): Answer<
  { readonly rerun: C.RerunId },
  Barred | Position | C.RerunUnknown | C.RerunEnded | Held.ImportedFindingUnknown | C.QuestionNotDrawn
> {
  const { finding, question, paired } = args;
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const seen = rerunSeen(state, ctx, args.rerun);
  // What a question comes to is asked before the transaction, which can't wait.
  const drawn =
    seen === null
      ? null
      : ((await state.projects?.reading(ctx, String(seen.project) as Id<string>, question as QuestionId)) ?? null);
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof pairRun>> => {
    const again = actRefused(state, ctx);
    if (again !== null) return refuse(again);
    const row = rerunSeen(state, ctx, args.rerun);
    if (row === null) return refuse("rerun_unknown");
    const project = String(row.project);
    const refused = positionRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    if (row.ended !== null) return refuse("rerun_ended");
    const edition = editionOf(state, String(row.edition));
    if (edition === null || findingHeld(state, edition, finding) === null)
      return refuseOf("imported_finding_unknown", [finding]);
    const { rerun } = args;
    const isPaired = state.has(
      sql`SELECT 1 AS held FROM ${PAIRED} WHERE rerun = ${rerun} AND finding = ${finding} AND question = ${question}`,
    );
    // A question the project draws on no longer can still be unpaired.
    if (drawn === null && (paired || !isPaired)) return refuse("question_not_drawn");
    if (paired && !isPaired)
      runIn(
        tx,
        sql`INSERT INTO ${PAIRED} (rerun, project, finding, question, by_actor, at) VALUES (${rerun}, ${project}, ${finding}, ${question}, ${ctx.caller}, ${state.instant()})`,
      );
    else if (!paired)
      runIn(tx, sql`DELETE FROM ${PAIRED} WHERE rerun = ${rerun} AND finding = ${finding} AND question = ${question}`);
    return accept({ rerun: rerun as C.RerunId });
  });
}

// ---- side by side ----

/** On which axes two strengths part, or that this can't be told because one is not graded where the other is. */
const partsOf = (source: FrozenStrength | "undetermined" | null, own: FrozenStrength | "undetermined") => {
  if (source === null || source === "undetermined" || own === "undetermined") return "undetermined";
  const apart: Axis[] = [];
  for (const axis of AXES) {
    const [a, b] = [source[axis], own[axis]];
    if (a.state === "undetermined" || b.state === "undetermined" || a.state !== b.state) return "undetermined";
    if (a.letter !== b.letter) apart.push(axis);
  }
  return apart;
};

type Told = Pick<Stated, "kind" | "subject" | "text">;
const told = ({ kind, subject, text }: Told): Told => ({ kind, subject, text });
/** How the statements of the source's lens and the project's differ. */
function compared(printed: readonly Stated[], own: OwnLens): C.LensesCompared {
  const keyOf = (one: Told): string => JSON.stringify([one.kind, one.subject, one.text]);
  const [theirs, ours] = [new Set(printed.map(keyOf)), new Set(own.statements.map(keyOf))];
  const whole = ({ id, kind, subject, text }: Stated): Stated => ({ id, kind, subject, text });
  return {
    onlySource: printed.filter((one) => !ours.has(keyOf(one))).map(whole),
    onlyOwn: own.statements.filter((one) => !theirs.has(keyOf(one))).map(whole),
    both: printed.filter((one) => ours.has(keyOf(one))).map(told),
  };
}

// canon:jkcfra — How regrade and rerun work
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
export async function readRun(
  state: LensState,
  ctx: CallContext,
  args: { readonly rerun: string; readonly after: string | null; readonly limit: number },
): Answer<
  Held.ImportPage<C.RerunFinding> & {
    readonly rerun: C.Rerun;
    readonly lenses: C.LensesCompared;
    readonly publisher: Held.PublisherStanding;
    readonly limit: "reweighs_only_the_analysis_that_exists";
  },
  C.RerunUnknown | Held.EditionExpunged | Held.PositionMalformed | Held.TextLost | "files_unavailable"
> {
  const asked = rerunSeen(state, ctx, args.rerun);
  if (asked === null) return refuse("rerun_unknown");
  const named = editionOf(state, String(asked.edition));
  if (named === null) return refuse("edition_expunged");
  const list = ["rerun", args.rerun];
  const from = orderAfter(state, list, args.after, 0);
  if (!from.ok) return from;
  const read = await documentInHand(state.given.held, ctx, refOf(named));
  if (!read.ok) {
    const { code } = read;
    return refuse(code === "text_lost" || code === "files_unavailable" ? code : "edition_expunged");
  }
  const { document } = read.value;

  // Either may have gone while the text was read.
  const row = rerunSeen(state, ctx, args.rerun);
  if (row === null) return refuse("rerun_unknown");
  const project = String(row.project);
  const edition = editionOf(state, String(row.edition));
  if (edition === null) return refuse("edition_expunged");
  const own = ownLens(state, ctx, project);
  const all = [...findingsHeld(state, edition)];
  const weighed = own.ok ? weigh(document, sideLens(state, edition, all, project, own.value).lens) : null;
  const lenses = own.ok ? compared(printedBy(state, edition), own.value) : own.code;
  const under = new Map(weighed?.findings.map((one) => [one.finding, one]));
  const rows = placed(all, from.value);
  const page = await pageOf(state, list, rows, limitOf(args.limit), async (one): Promise<C.RerunFinding> => {
    const { ref, key, claim, published } = one.is;
    const { finding } = ref;
    const underOwnLens = under.get(key)?.under ?? "undetermined";
    const paired: C.Paired[] = [];
    for (const pair of state.rows(
      sql`SELECT * FROM ${PAIRED} WHERE rerun = ${args.rerun} AND finding = ${finding} ORDER BY n`,
    )) {
      const question = String(pair.question) as QuestionId;
      const now = (await state.projects?.reading(ctx, project as Id<string>, question)) ?? null;
      const strength = now?.strength ?? "undetermined";
      paired.push({
        question,
        claim: now?.claim ?? null,
        own: strength,
        removed: now?.removed ?? [],
        by: String(pair.by_actor) as Actor,
        at: String(pair.at) as Instant,
        parts: partsOf(published, strength),
        partsBeyondLens: partsOf(underOwnLens, strength),
      });
    }
    return {
      finding: ref,
      claim,
      published,
      underOwnLens,
      made: under.get(key)?.made ?? [],
      paired,
    };
  });
  return accept({
    ...page,
    rerun: rerunRead(row),
    lenses,
    publisher: edition.publisher,
    // canon:9bwc6m — Every regrade report states its honest limit
    limit: "reweighs_only_the_analysis_that_exists",
  });
}

// canon:m3nb22 — A count is a disclosure
export async function listRun(
  state: LensState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly of: Held.ImportedAsked | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<Held.ImportPage<C.Rerun>, Held.PositionMalformed> {
  const { project, of } = args;
  const list = ["reruns", ctx.caller, project, of === null ? null : [of.imported, of.edition]];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT * FROM ${RERUN} WHERE n < ${before} AND (${project} IS NULL OR project = ${project}) AND (${of?.imported ?? null} IS NULL OR (imported = ${of?.imported ?? null} AND number = ${of?.edition ?? null})) ORDER BY n DESC LIMIT 100`,
    ),
  );
  return accept(
    await pageOf(state, list, rows, limitOf(args.limit), (row) =>
      seesProject(ctx, String(row.project)) ? rerunRead(row) : null,
    ),
  );
}
