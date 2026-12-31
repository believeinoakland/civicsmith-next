// Starting: what is registered with other packages, and the two handles made.
import {
  declareMechanicalOperation,
  registerEdgeKind,
  registerFileReferences,
  registerFocusReader,
  registerReleaseJudge,
} from "@civicsmith/kernel-record";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { registerChecks } from "./checks.ts";
import { cascadesConsumer } from "./consumer.ts";
import { INQUIRY_TYPES, ITSELF, PRODUCED_BY } from "./declare.ts";
import { takeLeftWords } from "./left.ts";
import { forgetRaisedWords } from "./raised.ts";
import { askedApart, askedIn, drawStampKey, heldOf, State, stampKey, takenUpBy, viewOf, Writing } from "./state.ts";
import { accept, refuse } from "./values.ts";

const MEANINGS = {
  rests_on: "a question rests on what one of its legs names",
  relies_on: "a leg's grade was read through a row, which is itself no leg",
  divided_from: "a question was divided from another",
} as const;

/** Who may open a limited question to the team: its asker; or, once they have left, an owner of a project it is limited
 *  to; and nobody while nobody has asked it. The record asks it of every release, and `writeHeld` before one, for its
 *  own code. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function mayOpen(
  state: State,
  ctx: Parameters<typeof viewOf>[1],
  askedBy: C.HeldQuestion["askedBy"],
  limited: readonly Parameters<C.QuestionKeepingStart["owners"]>[0][],
): boolean {
  if (askedBy === null) return false;
  if (state.given.activeMember(askedBy)) return askedBy === ctx.caller;
  return limited.some((project) => state.given.owners(project)?.active.includes(ctx.caller) ?? false);
}

export const registerQuestionWake: typeof C.registerQuestionWake = (held, owner, wake) => {
  const { wakes } = State.of(held);
  if (wakes.has(owner)) throw new TypeError(`question-keeping: ${owner} registered its wake already`);
  wakes.set(owner, wake);
};
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armQuestions: typeof C.armQuestions = async (held) => {
  const { given, wakes } = State.of(held);
  await arm(given.scheduler);
  for (const wake of wakes.values()) await wake();
};

export const startQuestionKeeping: typeof C.startQuestionKeeping = (start) => {
  const state = new State(start);
  const { record } = start;
  const from = (name: string, code: string) =>
    refuse("registration_refused", { package: `kernel/${name}`, packageCode: code });
  const kinds: Partial<Record<keyof typeof MEANINGS, string>> = {};
  for (const [name, meaning] of Object.entries(MEANINGS) as [keyof typeof MEANINGS, string][]) {
    const kind = registerEdgeKind(record, name, meaning);
    if (!kind.ok) return from("record", kind.code);
    kinds[name] = kind.value;
  }
  // The deferral of a question nobody acted on, the one write that no member and no assistant makes.
  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  const itself = declareMechanicalOperation(record, "defer_unasked", ["current_state", "prior_state", "state_history"]);
  if (!itself.ok) return from("record", itself.code);
  state.registered = { kinds: kinds as never, itself: itself.value };
  const checks = registerChecks(state);
  if (!checks.ok) return from("record", checks.code);
  for (const { name } of INQUIRY_TYPES) {
    const registered = [
      registerFocusReader(record, name, (question, limited) => {
        const project = askedIn(state, question as C.QuestionId);
        // A copy put back no longer knows which project it was, and a hold on one can't be told not to cover this.
        // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
        if (project === null && askedApart(state, question as C.QuestionId)) return refuse("focus_unknown");
        return accept([...new Set([...(project === null ? [] : [project]), ...(limited ?? [])])]);
      }),
      // What `held.json` names is answered name by name, by this package alone.
      registerFileReferences(record, name, () => null),
      registerReleaseJudge(record, name, (ctx, question, limited) => {
        const view = viewOf(state, ctx, question);
        return (
          view !== null &&
          mayOpen(state, ctx, heldOf(state, ctx, view).askedBy ?? takenUpBy(state, question as C.QuestionId), limited)
        );
      }),
    ];
    for (const one of registered) if (!one.ok) return from("record", one.code);
  }
  const forgets = registerWordsForgetter(start.work, forgetRaisedWords(state));
  if (!forgets.ok) return from("work", forgets.code);
  const takes = registerLeftWords(start.work, takeLeftWords(state));
  if (!takes.ok) return from("work", takes.code);
  const consumer = registerConsumer(start.scheduler, cascadesConsumer(state));
  if (!consumer.ok) return from("scheduler", consumer.code);
  if (stampKey(state) === null)
    transact(start.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
      drawStampKey(state, tx);
      return accept(true);
    });
  return accept({
    held: state as object as C.HeldQuestions,
    writing: new Writing(state) as object as C.HeldQuestionsWriter,
  });
};
