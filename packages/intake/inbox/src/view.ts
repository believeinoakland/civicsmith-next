// What one call may see of the inbox. Every read and act asks a `View`, so that what a refusal or a count rests on is
// what its caller sees.
import { INFORMATION, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ConsentTo } from "../contract.ts";
import { type AnswerSeen, type InboxState, idOf } from "./state.ts";
import { CONTENT, ITEM } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** Whether the call is a member's own signed-in session, the member active now. */
// canon:y34vs4 — Only an authenticated member's act writes record state
export const ownSession = (state: InboxState, ctx: CallContext): boolean =>
  ctx.class === "interface" && !ctx.away && ctx.session !== null && state.given.activeMember(ctx.caller) === true;

/** Whether the call may see a document that is held now. */
export function seesHeld(state: InboxState, ctx: CallContext, document: string): boolean {
  if (!parseId(INFORMATION_ID, document).ok) return false;
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.type === INFORMATION.name;
}

/** Who says who may see an answer. While nobody does, whatever tells of the inbox as a whole throws, so that no
 *  withdrawal is passed over in silence. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function answersSeen(state: InboxState): AnswerSeen {
  if (state.answerSeen === null) throw new TypeError("inbox: no package has bound the kind answer (bindAnswers)");
  return state.answerSeen;
}

export const itemRow = (state: InboxState, item: string): Row | null =>
  state.row(sql`SELECT * FROM ${ITEM} WHERE item = ${item}`);

export const contentOf = (state: InboxState, item: string): Row | null =>
  state.row(sql`SELECT * FROM ${CONTENT} WHERE item = ${item}`);

export class View {
  readonly state: InboxState;
  readonly ctx: CallContext;
  readonly #answered = new Map<string, boolean>();

  constructor(state: InboxState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** Answers once for each thing in a call. */
  #once(key: string, judge: () => boolean): boolean {
    const known = this.#answered.get(key);
    if (known !== undefined) return known;
    const answer = judge();
    this.#answered.set(key, answer);
    return answer;
  }

  /** Whether the call may see a document, or could see it last where it was expunged. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  document(document: string): boolean {
    const { ctx, state } = this;
    return this.#once(`document ${document}`, () => {
      if (seesHeld(state, ctx, document)) return true;
      if (!parseId(INFORMATION_ID, document).ok) return false;
      return bundleHistory(state.given.record, ctx, document as Id<string>, 0, 1).ok;
    });
  }

  /** Whether the call sees a project in full. */
  project(project: string): boolean {
    const { projects } = this.ctx.sight;
    return projects === "all" || projects.includes(project as Id<string>);
  }

  // canon:zs2kg2 — Inbox
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  item(row: Row): boolean {
    const document = textOrNull(row.document);
    if (document !== null && !this.document(document)) return false;
    if (row.kind === "knock") return true;
    return this.#once(`item ${row.item}`, () => {
      if (row.kind === "answer") return this.#answer(String(row.source), json<ConsentTo | "everything">(row.answer_to));
      const kind = this.state.kinds.get(String(row.kind));
      try {
        return kind?.seen(this.ctx, String(row.about)) === true;
      } catch {
        return false;
      }
    });
  }

  /** Whether the call may see a sender, who may have sent nothing that is held: an answer of theirs of everything would
   *  be seen by whoever sees them. */
  // canon:m3nb22 — A count is a disclosure
  sender(source: string): boolean {
    return this.#once(`sender ${source}`, () => this.#answer(source, "everything"));
  }

  #answer(source: string, to: ConsentTo | "everything"): boolean {
    try {
      return this.state.answerSeen?.(this.ctx, { source: idOf<"SRC">(source), to }) === true;
    } catch {
      return false;
    }
  }
}
