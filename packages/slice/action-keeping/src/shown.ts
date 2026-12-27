// An action as a call sees it, without its letters: whole, and as a list has it. The brief is a part of the whole, so
// that both say the same of one action, that something is withheld among it.

import { sql } from "@civicsmith/kernel-store";
import { type DeterminationHeld, determinationOf } from "@civicsmith/slice-determinations";
import { successOf } from "@civicsmith/slice-success-records";
import type * as C from "../contract.ts";
import { outcomeOf } from "./bundle.ts";
import type { Eyes } from "./eyes.ts";
import { ended } from "./fold.ts";
import { type HeldAction, standingOf } from "./held.ts";
import { breachOf, restedOn } from "./judged.ts";
import { kindNow, tierShown } from "./kinds.ts";
import type { ActionParts } from "./parts.ts";
import { ACTION } from "./tables.ts";

/** Whose move it is, by the state alone. */
const MOVES: Readonly<Record<C.ActionState, C.WhoseMove>> = Object.freeze({
  planned: "ours",
  active: "ours",
  awaiting: "theirs",
  resolved: "nobody",
  abandoned: "nobody",
});
/** The states in which it is somebody's move. */
export const statesOf = (move: C.WhoseMove): readonly C.ActionState[] =>
  (Object.keys(MOVES) as C.ActionState[]).filter((state) => MOVES[state] === move);

/** A list of what an action names, without what the call may not see of it. */
const seenOf = <T, S>(of: readonly T[], see: (one: T) => S | null): readonly S[] => of.flatMap((one) => see(one) ?? []);

/** One thing an action rests on or advances, as the call may see it. */
function basisShown(eyes: Eyes, { on, as }: C.BasisKept): C.BasisShown | null {
  if ("determination" in on) {
    const determination = eyes.determination(on.determination);
    const breach = determination === null ? null : breachOf(eyes.state, determination);
    if (breach === null) return null;
    const seen =
      breach.is === "live"
        ? { ...breach, norms: breach.norms.filter(({ norm }) => eyes.thing(norm) !== null) }
        : breach;
    return { on: { determination: on.determination, breach: seen }, as };
  }
  if ("success" in on) return eyes.success(on.success) === null ? null : { on, as };
  return eyes.thing("question" in on ? on.question : on.document) === null ? null : { on, as };
}

/** The determinations an action rests on that the call may see, each as it is held. */
function determinationsSeen(eyes: Eyes, rests: readonly C.BasisShown[]): readonly DeterminationHeld[] {
  return rests.flatMap(({ on, as }) => {
    if (as !== "rests_on" || !("determination" in on)) return [];
    const held = determinationOf(eyes.state.given.determinations, eyes.ctx, on.determination);
    return held.ok ? [held.value] : [];
  });
}
/** Whether something it rests on, that the call may see, no longer bears it. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
const basisMoved = (eyes: Eyes, rests: readonly C.BasisShown[], claims: boolean): boolean =>
  rests.some(({ on, as }) => {
    if (as !== "rests_on") return false;
    if ("determination" in on) return on.breach.is === "no_breach" ? claims : on.breach.is !== "live";
    if (!("success" in on)) return false;
    const success = successOf(eyes.state.given.successes, eyes.ctx, on.success);
    return success.ok && success.value.replacedBy !== null;
  });

/** What everything prepared from an action says of it. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function disclosed(
  override: C.OverrideShown | null,
  determinations: readonly DeterminationHeld[],
): readonly C.DisclosureHeld[] {
  const checked = new Set(
    determinations.flatMap(({ rests }) => rests.flatMap((one) => (one.from === "held" ? [one.checkedAt] : []))),
  );
  return [
    ...(override === null ? [] : [{ discloses: "override", ...override } as const]),
    ...[...checked].sort().map((checkedAt) => ({ discloses: "checked_not_published", checkedAt }) as const),
    ...determinations
      .filter(({ rests }) => rests.some((one) => one.from === "accepted"))
      .map(({ determination }) => ({ discloses: "another_team", determination }) as const),
  ];
}

/** For a kind that thanks, what for: a determination that found the act compliant with a norm and broken none, a
 *  success, or only what was promised; `null` too where that turns on what is withheld from the call. */
// canon:kcwkwe — Recognition is an action, resting on a compliant determination or a success record
function thanksFor(
  { state, held }: Eyes,
  rests: readonly C.BasisShown[],
  determinations: readonly DeterminationHeld[],
): C.ActionHeld["thanksFor"] {
  // A norm it found broken counts where the call may not see it too, so none is thanked for as if there were none.
  const complies = ({ determination, norms }: DeterminationHeld) =>
    norms.some((one) => one.outcome === "compliant") && breachOf(state, determination)?.is === "no_breach";
  if (determinations.some(complies)) return "compliant";
  if (rests.some(({ on, as }) => as === "rests_on" && "success" in on)) return "success";
  const shown = rests.filter(({ as }) => as === "rests_on").length;
  return shown < restedOn(held).length ? null : "promise_only";
}

/** The actions that follow one, of those the call may be told of: of any other nothing is said, since this one doesn't
 *  name it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const followedBy = (eyes: Eyes): readonly C.ActionId[] =>
  eyes.state
    .rows(sql`SELECT action FROM ${ACTION} WHERE follows_action = ${eyes.held.action} ORDER BY write_order`)
    .map((row) => row.action as C.ActionId)
    .filter((action) => eyes.mayTell(action));

/** An action whole, as far as the call may see it. */
export function actionShown(eyes: Eyes): C.ActionHeld {
  const { state, held } = eyes;
  const stands = standingOf(state, held.action);
  const said = <P extends Parameters<HeldAction["part"]>[0]>(part: P) => held.part<P>(part)?.value ?? null;
  const [name, to] = [said("name"), said("to")];
  if (stands === null || name === null || to === null) throw new TypeError("action-keeping: an action half held");
  const words = <T>(kept: T) => eyes.read(kept) as never;
  const kind = kindNow(state, held.kind);
  const last = held.deeds.filter((one) => one.did === "moved").at(-1);
  const outcome = outcomeOf(held, stands.state);

  const rests = seenOf(said("rests") ?? [], (one) => basisShown(eyes, one));
  const determinations = determinationsSeen(eyes, rests);
  const claim = held.part("claims_breach");
  const claimsBreach = claim?.value.claims ?? false;
  const given = held.statedFirst("claims_breach", ({ override }: ActionParts["claims_breach"]) => override);
  const override: C.OverrideShown | null =
    claim === null || given === null || !claimsBreach || claim.value.override === null
      ? null
      : {
          ground: words(claim.value.override.ground),
          reason: words(claim.value.override.reason),
          // Whoever gave the ground, though another stated the claim again since.
          ...{ by: given.by, at: given.at },
          carriedSince: rests.some(
            ({ on, as }) => as === "rests_on" && "determination" in on && on.breach.is === "live",
          ),
        };
  const { follows, from } = held;
  const followed =
    follows === null || eyes.action(follows.action) === null
      ? null
      : { action: follows.action, entry: follows.entry === null ? null : eyes.entry(follows.entry) };
  const whole: Omit<C.ActionHeld, "withheld"> = {
    action: held.action,
    project: held.project,
    kind: held.kind,
    label: kind?.label ?? null,
    name: words(name),
    to: eyes.addressee(to),
    state: stands.state,
    move: MOVES[stands.state],
    resolution: ended(stands.state) ? (last?.resolution ?? null) : null,
    tier: tierShown(kind?.tier ?? "undetermined", said("tier") ?? "undetermined"),
    confidential: said("confidential") ?? false,
    basisMoved: basisMoved(eyes, rests, claimsBreach),
    by: held.by,
    at: held.at,
    asks: words(said("asks")),
    copied: seenOf(said("copied") ?? [], (one) => eyes.entity(one)),
    partners: seenOf(said("partners") ?? [], ({ role, of }) =>
      eyes.entity(of) === null ? null : { role: words(role), of },
    ),
    contact: said("contact"),
    press: said("press"),
    laws: (said("laws") ?? []).map(({ law, level, citation, norm }) => ({
      ...{ law, level, citation: words(citation) },
      norm: norm === null ? null : eyes.thing(norm),
    })),
    rests,
    claimsBreach,
    override,
    discloses: disclosed(override, determinations),
    thanksFor: kind?.recognition === true ? thanksFor(eyes, rests, determinations) : null,
    seeks: seenOf(said("seeks") ?? [], (one) => (eyes.entity(one.of) === null ? null : one)),
    replyOwed: said("reply_owed"),
    stake: words(said("stake")),
    follows: followed,
    followedBy: followedBy(eyes),
    step: held.step === null ? null : eyes.step(held.step),
    from: from === null || eyes.thing(from.plan) === null ? null : from,
    promises: held.promises.map(({ made, ended: end }) => ({
      ...{ promise: made.act, kind: made.value.kind, says: words(made.value.says), by: made.by, at: made.at },
      ended: end === null ? null : { by: end.by, at: end.at, why: words(end.value.why) },
    })),
    outcome: outcome === null ? null : words(outcome),
    seen: stands.stamp,
  };
  return { ...whole, withheld: eyes.withheld };
}
/** An action as a list has it. */
export function briefShown(eyes: Eyes): C.ActionBrief {
  const { action, project, kind, label, name, to, state, move, resolution, tier, ...rest } = actionShown(eyes);
  const { confidential, basisMoved, withheld, by, at } = rest;
  return {
    ...{ action, project, kind, label, name, to, state, move, resolution, tier },
    ...{ confidential, basisMoved, withheld, by, at },
  };
}
