// Responses, statements and reactions looked for among what the record holds: what the assistant, or a member, suggests
// is held apart until a member files it in their own statement, or sets it aside.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  type DraftMark,
  judgeUptake,
  newProposalId,
  type ProposalSetAside,
  parseDraftMark,
  type Uptake,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { caseOf, editionOf } from "./cases.ts";
import { RESPONSE_WORK } from "./declare.ts";
import { heldNow, seesDocument } from "./documents.ts";
import { enter, filedNow } from "./entering.ts";
import { hasStanding, type Stated } from "./filing.ts";
import { alreadyFiled, filedBefore, fromRefused } from "./judge.ts";
import { accept, type Judged, must, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { actRefused, type DocketState, runIn, seesProject } from "./state.ts";
import { DECIDED, SUGGESTED } from "./tables.ts";
import { bit, idOf, json, keyOf, limitOf, textOrNull } from "./values.ts";

type Suggestion = C.ResponseSuggestion;
type Held = {
  readonly n: number;
  readonly id: WorkProposalId;
  readonly request: WorkRequestId | null;
  readonly suggests: Suggestion;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
};
const read = (row: Row): Held => ({
  n: Number(row.n),
  id: String(row.suggestion) as WorkProposalId,
  request: textOrNull<WorkRequestId>(row.request),
  suggests: json(row.suggests),
  by: String(row.by_actor) as Actor,
  machine: bit(row.machine),
  at: String(row.at) as Instant,
});

/** Whether the call may see a suggestion: its document, and, for one from a run over a hidden project, that project. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
const isSeen = (state: DocketState, ctx: CallContext, row: Row): boolean =>
  (!bit(row.hides) || (row.project !== null && seesProject(ctx, String(row.project)))) &&
  seesDocument(state, ctx, String(row.document));

/** The suggestions no member has decided on, from the first after `n`. */
const undecided = (state: DocketState, n: number): readonly Row[] =>
  state.rows(
    sql`SELECT s.* FROM ${SUGGESTED} s WHERE s.n > ${n} AND NOT EXISTS (SELECT 1 FROM ${DECIDED} d WHERE d.suggestion = s.suggestion) ORDER BY s.n`,
  );
/** An open suggestion the call may see, `null` for any other. */
export function openSuggestion(state: DocketState, ctx: CallContext, id: string): Held | null {
  const row = state.row(
    sql`SELECT s.* FROM ${SUGGESTED} s WHERE s.suggestion = ${id} AND NOT EXISTS (SELECT 1 FROM ${DECIDED} d WHERE d.suggestion = s.suggestion)`,
  );
  return row !== null && isSeen(state, ctx, row) ? read(row) : null;
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askRun: RunOf<typeof C.askForResponses> = async (state, ctx, args) => {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const one = caseOf(state, args.case);
  if (one === null) return refuse("case_unknown");
  const asked = await askForWork(state.given.work, ctx, RESPONSE_WORK, { case: one.id }, idOf(one.id));
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as never);
};

type SuggestRefused =
  | C.TextMalformed
  | C.NotNamedInCase
  | C.NoStanding
  | "arguments_malformed"
  | "case_unknown"
  | "edition_unknown"
  | C.DocumentUnknown
  | C.FiledAlready;
/** What is suggested as it is held, or why it cannot be. */
function judged(state: DocketState, ctx: CallContext, given: Suggestion): Judged<Suggestion, SuggestRefused> {
  if (caseOf(state, given.case) === null) return refuse("case_unknown");
  if (editionOf(state, given.case, given.edition) === null) return refuse("edition_unknown");
  if ((heldNow(state, ctx, given.document)?.capture ?? null) === null) return refuse("document_unknown");
  const isFit = given.kind === "response" || (given.kind === "statement") === hasStanding(given.from);
  if (!isFit || (given.kind !== "reaction" && given.summary !== null)) return refuse("arguments_malformed");
  const [name, why] = [state.words(given.from.name, "name"), state.words(given.why, "reason")];
  const summary = given.summary === null ? null : state.words(given.summary, "summary");
  if (name === null || why === null || (given.summary !== null && summary === null)) return refuse("text_malformed");
  const from = { ...given.from, name };
  const refused = fromRefused(state, given.case, given.edition, from, null);
  if (refused !== null) return refuse(refused);
  const before = filedBefore(state, { ...given, from } as never, given.document);
  return before === null ? accept({ ...given, from, why, summary }) : alreadyFiled(before);
}
/** What makes two suggestions one: the same thing of the same document. */
const alike = ({ case: of, edition, document, kind, from }: Suggestion): string =>
  keyOf([of, edition, document, kind, from]);

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:3r4djs — How responses are found and placed after publication
export const suggestRun: RunOf<typeof C.suggestResponse> = async (state, ctx, { request, proposal }) => {
  if (ctx.away) return refuse("arguments_malformed");
  const project = ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
  const hides = project !== null && (state.given.hidden(project)?.hidden ?? true);
  return state.transact(ctx.caller, (tx): Judged<{ readonly proposal: WorkProposalId }, SuggestRefused> => {
    const fit = judged(state, ctx, proposal);
    if (!fit.ok) return fit;
    const same = undecided(state, 0).find(
      (row) => isSeen(state, ctx, row) && (hides || !bit(row.hides)) && alike(read(row).suggests) === alike(fit.value),
    );
    if (same !== undefined) return accept({ proposal: read(same).id });
    const id = newProposalId(state.given.work);
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTED} (suggestion, request, suggests, document, by_actor, machine, project, hides, at) VALUES (${id}, ${request}, ${keyOf(fit.value)}, ${fit.value.document}, ${ctx.caller}, ${ctx.class === "interface" ? 0 : 1}, ${project}, ${hides ? 1 : 0}, ${state.instant()})`,
    );
    return accept({ proposal: id });
  });
};

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const openRun: RunOf<typeof C.openSuggestedResponses> = async (state, ctx, args) => {
  const after =
    args.after === null ? null : state.row(sql`SELECT * FROM ${SUGGESTED} WHERE suggestion = ${args.after}`);
  // One the call may not see is read as an id that names nothing.
  const from = after !== null && isSeen(state, ctx, after) ? Number(after.n) : 0;
  const open = undecided(state, from)
    .filter((row) => (args.request === null || row.request === args.request) && isSeen(state, ctx, row))
    .slice(0, limitOf(args.limit, 200))
    .map(read);
  return accept(
    open.map(({ id, request, suggests, by, machine, at }) => ({ id, request, proposal: suggests, by, machine, at })),
  );
};

function decide(
  state: DocketState,
  tx: Transaction,
  ctx: CallContext,
  { id, machine }: Held,
  how: { readonly uptake?: string; readonly filing?: string; readonly reason?: string | null },
): Instant {
  const at = state.instant();
  runIn(
    tx,
    sql`INSERT INTO ${DECIDED} (suggestion, uptake, filing, reason, machine, by_actor, at) VALUES (${id}, ${how.uptake ?? null}, ${how.filing ?? null}, ${how.reason ?? null}, ${machine ? 1 : 0}, ${ctx.caller}, ${at})`,
  );
  return at;
}

/** The statement a suggestion is taken up in, its summary marked where the machine drafted it, whether or not the member
 *  said so. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function marked(states: Stated, held: Held, taken: Uptake<Suggestion>["uptake"]): Stated {
  const { summary } = held.suggests;
  if (!held.machine || summary === null || states.kind !== "reaction") return states;
  if (states.summary === null || states.summary.drafted !== null || taken === "own_words") return states;
  const draft = held.id.replace(/^proposal-/, "draft-");
  const mark = must(parseDraftMark({ draft, edited: states.summary.words.trim() !== summary }), "a suggestion's mark");
  return { ...states, summary: { ...states.summary, drafted: mark as DraftMark } };
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
export const takeUpRun: RunOf<typeof C.takeUpResponse> = async (state, ctx, args) => {
  const { proposal, taken } = args;
  const stated = args.states as unknown as Stated;
  const done = state.transact(ctx.caller, (tx): Judged<C.FilingId, never> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused) as never;
    const held = openSuggestion(state, ctx, proposal);
    if (held === null) return refuse("suggestion_unknown") as never;
    const { case: of, edition, document } = held.suggests;
    const isOther = "content" in taken && taken.content.document !== document;
    if (isOther || stated.case !== of || stated.edition !== edition) return refuse("suggestion_other") as never;
    must(judgeUptake(RESPONSE_WORK, taken), "how a suggestion is taken up");
    const states = marked(stated, held, taken.uptake);
    const filed = enter(state, tx, ctx, { states, document, item: null, found: held.machine ? "assistant" : "member" });
    if (!filed.ok) return filed as never;
    decide(state, tx, ctx, held, { uptake: taken.uptake, filing: filed.value });
    return filed;
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(filedNow(state, done.value));
};

export const asideRun: RunOf<typeof C.setResponseAside> = async (state, ctx, { proposal, reason }) =>
  state.transact(
    ctx.caller,
    (
      tx,
    ): Judged<
      ProposalSetAside,
      "arguments_malformed" | "not_a_session" | "capability_missing" | C.SuggestionUnknown
    > => {
      const refused = actRefused(state, ctx);
      if (refused !== null) return refuse(refused);
      const held = openSuggestion(state, ctx, proposal);
      if (held === null) return refuse("suggestion_unknown");
      if (reason !== null && state.words(reason, "reason") === null) return refuse("arguments_malformed");
      return accept({ proposal, by: ctx.caller, at: decide(state, tx, ctx, held, { reason }), reason });
    },
  );
