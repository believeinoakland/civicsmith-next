// An action as its reads answer it, held to what the call may see.

import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { ActionActId, ActionId, ActionListed, ActionShown, PromiseShown, Seeks, WhoseMove } from "../contract.ts";
import { seenAs } from "./acting.ts";
import { type Action, isEnded } from "./action.ts";
import { addresseeShown, basisHeld, basisShown, disclosuresOf, movedUnder, overrideShown } from "./basis.ts";
import { clockShown, type Duties, dutiesOf, NO_DUTIES, nextOf } from "./clocks.ts";
import { isActionHeld } from "./covering.ts";
import { lawsShown } from "./laws.ts";
import { kindOf, tierOf } from "./profile.ts";
import { type Eyes, Sight } from "./sight.ts";
import { ACTION, PROMISE, SEEKS } from "./tables.ts";

/** Whose move it is follows from the state alone. */
// canon:9egx2d — The Action dashboard
export const moveOf = ({ state }: Pick<Action, "state">): WhoseMove =>
  isEnded(state) ? "nobody" : state === "awaiting" ? "theirs" : "ours";

function listedIn(sight: Sight, action: Action, duties: Duties): ActionListed {
  const { eyes } = sight;
  const next = nextOf(eyes, action);
  const to = addresseeShown(sight, action);
  const name = sight.text(action.said.name);
  basisShown(sight, basisHeld(eyes.state, action.id));
  return {
    action: action.id,
    project: action.project,
    kind: action.kind,
    name,
    to,
    state: action.state,
    move: moveOf(action),
    resolution: action.resolution,
    tier: tierOf(eyes.state, action),
    next: next === null ? null : clockShown(sight, action, next, duties),
    confidential: action.confidential,
    basisMoved: movedUnder(eyes, action) !== null,
    held: isActionHeld(eyes.state, action),
    withheld: sight.withheld,
    by: action.by,
    at: action.at,
  };
}
const nextDuties = (eyes: Eyes, action: Action): Promise<Duties> => {
  const next = nextOf(eyes, action);
  return dutiesOf(eyes, action, next === null ? [] : [next]);
};
export const actionListed = async (eyes: Eyes, action: Action): Promise<ActionListed> =>
  listedIn(new Sight(eyes, action.project), action, await nextDuties(eyes, action));

export function promiseShown(sight: Sight, promise: string): PromiseShown {
  const row = sight.eyes.state.row(sql`SELECT * FROM ${PROMISE} WHERE promise = ${promise}`);
  if (row === null) throw new TypeError("action: a promise named here is not held");
  const act = String(row.promise) as ActionActId;
  return {
    promise: act,
    kind: String(row.kind) as PromiseShown["kind"],
    says: sight.text([act, "says"]),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    ended:
      row.ended_at === null
        ? null
        : {
            by: String(row.ended_by) as Actor,
            at: String(row.ended_at) as Instant,
            why: sight.text([String(row.ended_act) as ActionActId, "why"]),
          },
  };
}

/** What an action that thanks rests on: a success record, a determination that found an act compliant, or what was only
 *  promised. */
// canon:kcwkwe — Recognition is an action, resting on a compliant determination or a success record
function thanksFor(eyes: Eyes, action: Action): ActionShown["thanksFor"] {
  if (kindOf(eyes.state, action.kind)?.recognition !== true) return null;
  const rests = basisHeld(eyes.state, action.id);
  const isCompliant = rests.some(
    ({ kind, target }) =>
      kind === "determination" &&
      eyes.determination(target)?.norms.some(({ outcome }) => outcome === "compliant") === true,
  );
  if (isCompliant) return "compliant";
  return rests.some(({ kind }) => kind === "success") ? "success" : "promise_only";
}

function shownIn(eyes: Eyes, action: Action, duties: Duties): ActionShown {
  const { state } = eyes;
  const { said } = action;
  const sight = new Sight(eyes, action.project);
  const rests = basisHeld(state, action.id);
  const override = overrideShown(sight, action, rests);
  const follows = action.follows === null ? null : eyes.action(action.follows);
  if (action.follows !== null && follows === null) sight.withheld = true;
  const step = action.step === null ? null : sight.seen(action.step, action.step, eyes.thing(action.step));
  const rest = {
    asks: sight.textOrNone(said.asks),
    copied: said.copied,
    partners: said.partners.map(({ role, of }) => ({ role: sight.text(role), of })),
    contact: action.contact,
    press: said.press,
    laws: lawsShown(sight, action.id),
    rests: basisShown(sight, rests),
    claimsBreach: action.claims,
    override,
    discloses: disclosuresOf(eyes, override, rests),
    thanksFor: thanksFor(eyes, action),
    seeks: seeksOf(eyes, action.id),
    replyOwed: action.replyOwed,
    stake: sight.textOrNone(said.stake),
    follows: follows === null ? null : { action: follows.id, entry: said.followsEntry },
    // One that follows and can't be seen is not told of, since nothing here names it.
    // canon:m3nb22 — A count is a disclosure
    followedBy: state
      .rows(sql`SELECT action FROM ${ACTION} WHERE follows = ${action.id} ORDER BY n`)
      .map((row) => String(row.action) as ActionId)
      .filter((id) => eyes.action(id) !== null),
    step,
    from: said.from,
    promises: state
      .rows(sql`SELECT promise FROM ${PROMISE} WHERE action = ${action.id} ORDER BY n`)
      .map((row) => promiseShown(sight, String(row.promise))),
    outcome: sight.textOrNone(said.outcome),
    seen: seenAs(state, action),
  };
  return { ...listedIn(sight, action, duties), ...rest };
}
/** An action whole, but for the duties told in the place of its dates, which can't be read at once. */
export const shownAtOnce = (eyes: Eyes, action: Action): ActionShown => shownIn(eyes, action, NO_DUTIES);
export const actionShown = async (eyes: Eyes, action: Action): Promise<ActionShown> =>
  shownIn(eyes, action, await nextDuties(eyes, action));

export const seeksOf = ({ state }: Eyes, action: string): readonly Seeks[] =>
  state.rows(sql`SELECT * FROM ${SEEKS} WHERE action = ${action} ORDER BY n`).map((row) => ({
    progression: String(row.progression) as Seeks["progression"],
    of: String(row.of_entity) as Seeks["of"],
    stage: String(row.stage),
  }));
