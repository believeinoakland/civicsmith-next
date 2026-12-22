// What a call may see: a document, through the record; the question and the project something was captured for; and an
// act that directed a fetch.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { InformationId, Purpose } from "../contract.ts";
import { INFORMATION, INFORMATION_ID } from "./ids.ts";
import { type CaptureState, idOf } from "./state.ts";
import { DOCUMENT } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: CaptureState, ctx: CallContext): boolean =>
  ctx.class === "interface" && ctx.session !== null && state.given.activeMember(ctx.caller) === true;

/** Throws under the context of a member who is away: it only reads, and nothing is kept, changed or fetched for it. */
export function mustBePresent(ctx: CallContext): void {
  if (ctx.away) throw new TypeError("capture: nothing is done in a call made for a member who is away");
}

/** A document's own row, whoever may see it. */
export const documentRow = (state: CaptureState, document: string): Row | null =>
  state.row(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);

/** The member who holds a document: whoever it was handed to last, or else who brought it in. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const holderOf = (row: Row): Actor => textOrNull<Actor>(row.held_by) ?? (String(row.brought_by) as Actor);

/** Whether the call may see a held document. */
export function sees(state: CaptureState, ctx: CallContext, document: string): boolean {
  if (!parseId(INFORMATION_ID, document).ok) return false;
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.type === INFORMATION.name;
}

/** A document's row, where the call may see it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function seenRow(state: CaptureState, ctx: CallContext, document: string): Row | null {
  return sees(state, ctx, document) ? documentRow(state, document) : null;
}

/** A document's id where the call may see it, else `null`. */
export const seenId = (state: CaptureState, ctx: CallContext, document: unknown): InformationId | null => {
  const given = textOrNull(document);
  return given !== null && sees(state, ctx, given) ? idOf<"INFO">(given) : null;
};

/** Every project a document is limited to, whoever may see them, or `null` where it is open to the team. */
export const limitedTo = (state: CaptureState, document: string): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, document as Id<string>);

/** Whether everyone who may see the one document may see the other: the other is open, or is limited to at least every
 *  project the one is. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function seenByAllWhoSee(state: CaptureState, one: string, other: string): boolean {
  const reach = limitedTo(state, other);
  if (reach === null) return true;
  const readers = limitedTo(state, one);
  return readers?.every((project) => reach.includes(project)) ?? false;
}

/** Whether a document is in use now, and why not where it is not. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function useOf(state: CaptureState, ctx: CallContext, document: string) {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle" ? { inUse: held.value.inUse, heldFor: held.value.heldFor } : null;
}

/** Whether the call sees a project in full. */
export function seesProject(state: CaptureState, ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all"
    ? state.given.owners(project as Id<string>) !== null
    : projects.includes(project as Id<string>);
}

/** Whether the call may see a question, held where the team shares its questions. */
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export function seesQuestion(state: CaptureState, ctx: CallContext, question: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, question as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.project === null && held.value.type !== INFORMATION.name;
}

/** Whether the call may see everything a purpose names. */
export const seesPurpose = (state: CaptureState, ctx: CallContext, { question, project }: Purpose): boolean =>
  (question === null || seesQuestion(state, ctx, question)) && (project === null || seesProject(state, ctx, project));

/** A purpose as the call is told it: each half left out where it may not see it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function purposeTold(state: CaptureState, ctx: CallContext, row: Row): Purpose {
  const [question, project] = [textOrNull(row.question), textOrNull(row.project)];
  return {
    question: question !== null && seesQuestion(state, ctx, question) ? idOf(question) : null,
    project: project !== null && seesProject(state, ctx, project) ? idOf(project) : null,
  };
}

/** The member a run works for, where the call may see the run. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function runMember(state: CaptureState, ctx: CallContext, run: string): Actor | null {
  try {
    return state.slots.runs?.(ctx, run as RunId)?.member ?? null;
  } catch {
    return null;
  }
}
