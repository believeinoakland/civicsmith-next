// What arose from a reply.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { entryOf } from "@civicsmith/slice-action-keeping";
import { type QuestionUnknown, questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { acting, actRefused, projectRefused, type State, writes } from "./state.ts";
import { accept, atField, idsOf, must, refuse, spelled, told } from "./values.ts";

/** An entry from outside that a member's act concerns, with its action, judged whole as `acting` judges that. Asked in
 *  the transaction that writes. */
export function actingOnEntry(
  state: State,
  ctx: CallContext,
  entry: string,
): Outcome<
  { readonly held: C.ActionHeld; readonly entry: C.EntryShown },
  NotASession | CapabilityMissing | C.ActionUnknown | PositionCode | C.EntryUnknown,
  OffendingItems
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const one = entryOf(state.handle, ctx, entry);
  if (!one.ok) return refuse("entry_unknown", { items: idsOf(entry) });
  const held = acting(state, ctx, one.value.action);
  return held.ok ? accept({ held: held.value, entry: one.value }) : held;
}

type Arisen = C.EntryShown["arisen"][number];
/** Links what arose from a reply, once however often it is given. Nothing arises from what the team sent, nor from its own
 *  note that nothing came: `writeAction` takes any entry, since a question may be asked of each. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export function link(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  at: { readonly held: C.ActionHeld; readonly entry: C.EntryShown },
  arisen: Arisen,
): Outcome<true, C.EntryUnknown, OffendingItems> {
  const { entry, held } = at;
  if (entry.is !== "received")
    return refuse("entry_unknown", { items: idsOf(entry.entry), facts: [told("state", held.state)] });
  if (entry.stands && entry.arisen.some((one) => spelled(one) === spelled(arisen))) return accept(true);
  const done = writes(state, tx, ctx, held.action, { write: "arisen", entry: entry.entry, arisen }, ["entry_unknown"]);
  return done.ok ? accept(true) : done;
}
/** Links a project or a question. Both ends are the member's to name: a project is one they take part in, since it is
 *  re-examined with this one from then on, and a question one that they may see. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export async function linkArisenRun(
  state: State,
  ctx: CallContext,
  { entry, arisen }: { readonly entry: string; readonly arisen: C.ArisenAsked },
): Promise<
  Outcome<
    { readonly entry: C.EntryShown },
    NotASession | CapabilityMissing | C.ActionUnknown | PositionCode | C.EntryUnknown | QuestionUnknown,
    OffendingItems
  >
> {
  return state.transact(ctx, (tx) => {
    const at = actingOnEntry(state, ctx, entry);
    if (!at.ok) return at;
    let named: Arisen;
    if ("project" in arisen) {
      const refused = projectRefused(state, ctx, arisen.project);
      if (refused !== null) return refused;
      named = { project: arisen.project as Id<string> };
    } else {
      const question = questionOf(state.given.inquiries, ctx, arisen.question);
      if (!question.ok) return refuse("question_unknown", atField("arisen", arisen.question));
      named = { question: question.value.id };
    }
    const done = link(state, tx, ctx, at.value, named);
    if (!done.ok) return done;
    return accept({ entry: must(entryOf(state.handle, ctx, entry), "an entry just linked") });
  });
}
export function linkMatter(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  entry: Id<string>,
  matter: Id<string>,
): ReturnType<typeof C.linkMatter> {
  const at = actingOnEntry(state, ctx, entry);
  return at.ok ? link(state, tx, ctx, at.value, { matter }) : at;
}
