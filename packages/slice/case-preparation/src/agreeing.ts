// The two acts by which an owner agrees to a prepared case, or says what they object to (rule: the owners' agreement).
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { claimsOf, seenOfCase } from "@civicsmith/slice-case-checks";
import { CASE_PREPARATION_TEXT_MAX } from "@civicsmith/slice-case-evidence";
import { type Held, isOpen } from "./held.ts";
import { answersTo, isUndecidedFor, looksOf, standsBy } from "./owners.ts";
import { type Named, reached, shownAgain } from "./shown.ts";
import { nextAct, runIn, type State } from "./state.ts";
import { AGREEMENT, AGREEMENT_WORDS } from "./tables.ts";
import { accept, refuse, textOf, textRefused } from "./values.ts";
import { toldOf } from "./voiding.ts";

const OBJECTION_MAX = CASE_PREPARATION_TEXT_MAX.reason;

/** The door of both acts: an owner who is asked, whom whoever prepared the case never is. */
function askedDoor(state: State, ctx: CallContext, named: Named) {
  const door = reached(state, ctx, named, "owner");
  return door.ok && door.value.by === ctx.caller ? refuse("agrees_by_signing") : door;
}
/** Records what an owner answers, in one commit with what they object to. */
function record(state: State, ctx: CallContext, held: Held, objection: string | null): void {
  const { project } = held.draft;
  state.transact(ctx, project, (tx) => {
    const act = nextAct(state, tx, project);
    runIn(
      tx,
      sql`INSERT INTO ${AGREEMENT} (project, act, preparation, by_actor, agrees, at) VALUES (${project}, ${act}, ${held.preparation}, ${ctx.caller}, ${objection === null ? 1 : 0}, ${state.instant()})`,
    );
    if (objection !== null)
      runIn(
        tx,
        sql`INSERT INTO ${AGREEMENT_WORDS} (project, preparation, act, objection) VALUES (${project}, ${held.preparation}, ${act}, ${objection})`,
      );
    return accept(true);
  });
}

/** Where an owner stands by their acts alone, once nothing waits for their decision. */
const BY_THEIR_ACTS = () => false;

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export async function agreeRun(state: State, ctx: CallContext, named: Named) {
  // Asked before what waits, so that one who may not enter waits for no owner of a project they can't learn of, and after.
  const first = askedDoor(state, ctx, named);
  if (!first.ok) return first;
  const looks = await looksOf(state, named.project);
  const door = askedDoor(state, ctx, named);
  if (!door.ok) return door;
  const held = door.value;
  if (toldOf(state, held).stands.is !== "held") return refuse("not_held");
  if (seenOfCase(state.given.checking, ctx, held.pins).unseen) return refuse("case_unseen");
  const { project } = held.draft;
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  if (isUndecidedFor(state, ctx, { project, claims: claimsOf(held.pins) })) return refuse("suggestion_undecided");
  if (standsBy(ctx.caller, answersTo(state, project, held.preparation), BY_THEIR_ACTS).stands !== "agreed")
    record(state, ctx, held, null);
  return accept(shownAgain(state, ctx, named.project, held.preparation, looks));
}

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export async function withholdRun(state: State, ctx: CallContext, args: Named & { readonly objection: string }) {
  const first = askedDoor(state, ctx, args);
  if (!first.ok) return first;
  const looks = await looksOf(state, args.project);
  const door = askedDoor(state, ctx, args);
  if (!door.ok) return door;
  const objection = textOf(args.objection, OBJECTION_MAX);
  if (objection === null) return textRefused("objection", args.objection, OBJECTION_MAX);
  const held = door.value;
  if (!isOpen(toldOf(state, held).stands)) return refuse("not_held");
  record(state, ctx, held, objection);
  return accept(shownAgain(state, ctx, args.project, held.preparation, looks));
}
