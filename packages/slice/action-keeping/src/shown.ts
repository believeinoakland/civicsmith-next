// An action as a call sees it, without its letters: whole, and as a list has it. The brief is a part of the whole, so
// that both say the same of one action, that something is withheld among it.

import { sql } from "@civicsmith/kernel-store";
import type { CureShown, DeterminationHeld } from "@civicsmith/slice-determinations";
import { successOf } from "@civicsmith/slice-success-records";
import type * as C from "../contract.ts";
import { breachShown, removedOf, toldOf } from "./basis.ts";
import { outcomeOf } from "./bundle.ts";
import type { Eyes } from "./eyes.ts";
import { ended } from "./fold.ts";
import { type HeldAction, restsHeld, standingOf } from "./held.ts";
import { caseStating, normStated, restedOn, standsBy } from "./judged.ts";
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
    const judged = eyes.determination(on.determination);
    if (judged === null) return null;
    const { determination } = judged;
    const breach = breachShown(
      judged,
      (one) => eyes.isTold(one),
      () => eyes.isToldWhole(judged),
    );
    const removed = removedOf(judged, (document) => eyes.tells(document));
    return { on: { determination, breach, removed }, as };
  }
  if ("success" in on) return eyes.success(on.success) === null ? null : { on, as };
  return eyes.thing("question" in on ? on.question : on.document) === null ? null : { on, as };
}

/** One of Civicsmith's statements that an action carries, as the call may see it: left out whole where its determination or
 *  its norm is withheld, and with neither the outcome nor how it stands where that norm's answers are. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function statementShown(eyes: Eyes, one: C.StatementKept): C.StatementShown | null {
  const { determination, norm, portion } = one;
  const judged = eyes.determination(determination);
  if (judged === null || eyes.thing(norm) === null) return null;
  const read = normStated(judged, one);
  // Of a norm that its determination leaves out, that is what is withheld.
  if (read === null) return eyes.isToldWhole(judged) ? { ...one, stands: "gone" } : null;
  const isTold = eyes.isTold(read);
  return {
    ...{ determination, norm, portion },
    ...(isTold
      ? { gave: one.gave, part: one.part, stands: standsBy(one, judged, read) }
      : { gave: null, part: null, stands: null }),
  };
}

/** The determinations an action rests on that the call may see, each as it is held. */
const determinationsRested = (eyes: Eyes, rests: readonly C.BasisShown[]): readonly DeterminationHeld[] =>
  rests.flatMap(({ on, as }) =>
    as === "rests_on" && "determination" in on ? (eyes.determination(on.determination) ?? []) : [],
  );
/** Whether something it rests on, that the call may see, no longer bears it. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
const basisMoved = (
  eyes: Eyes,
  rests: readonly C.BasisShown[],
  states: readonly C.StatementShown[],
  claims: boolean,
): boolean =>
  states.some(({ stands }) => stands === "moved" || stands === "gone") ||
  rests.some(({ on, as }) => {
    if (as !== "rests_on") return false;
    // Where it is withheld whether there is a breach, that something is withheld says all that the call is told.
    if ("determination" in on)
      return on.breach?.is === "no_breach" ? claims : on.breach !== null && on.breach.is !== "live";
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
  cases: readonly C.AcceptedCase[],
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
    ...cases.map((one) => ({ discloses: "another_teams_case", ...one }) as const),
  ];
}
/** The cases of other teams by which a statement that the call is told of stands, each once. */
function casesRelied({ state, ctx }: Eyes, states: readonly C.StatementShown[]): readonly C.AcceptedCase[] {
  const relied = states.flatMap(({ gave, part, stands, ...of }) => {
    const by = gave === "not_followed" && stands === "stands" ? caseStating(state, { ...of, part }, ctx) : null;
    return by !== null && "accepted" in by ? [by.accepted] : [];
  });
  return [...new Map(relied.map((one) => [JSON.stringify(one), one] as const)).values()];
}

type Thanked = Extract<C.ThanksFor, { readonly norms: unknown }>["norms"];
/** Whether a determination shows that a norm wasn't followed: for such an act nobody is thanked as if all were well. */
const breaks = ({ norms }: DeterminationHeld): boolean => norms.some(({ reads }) => reads === "not_followed");
/** The norm of a later act by which a breach was cured, with the part of it that was followed; none where that act broke
 *  another norm; `null` where the call isn't told all of how that act's norms read. */
function followedLater(eyes: Eyes, { norm, portion, by }: CureShown): Thanked | null {
  if (!("followed" in by)) return [];
  const later = norm === null ? null : eyes.curedBy(by.followed);
  if (norm === null || later === null || !eyes.isToldWhole(later)) return null;
  const one = normStated(later, { norm, portion });
  if (one?.reads !== "followed" || breaks(later)) return [];
  return [{ determination: later.determination, ...toldOf(one) }];
}
/** For a kind that thanks, what for (`ThanksFor`). `null` too where that turns on what is withheld from the call: a
 *  determination or a success that it may not see, or a norm whose answers it may not, since any of these may be what fits
 *  first, or what keeps an act from being thanked for. */
// canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function thanksFor(
  eyes: Eyes,
  rests: readonly C.BasisShown[],
  determinations: readonly DeterminationHeld[],
): C.ThanksFor | null {
  const told = determinations.map((judged) => ({ ...judged, isTold: eyes.isToldWhole(judged) }));
  const cures = told.flatMap(({ curedBy }) => curedBy.filter(({ stands }) => stands));
  const complies = told.flatMap(
    ({ isTold, ...judged }): Thanked =>
      isTold && judged.standing.is === "live" && !breaks(judged)
        ? judged.norms
            .filter(({ reads }) => reads === "followed")
            .map((one) => ({ determination: judged.determination, ...toldOf(one) }))
        : [],
  );
  const later = cures.map((cure) => followedLater(eyes, cure));
  const followed = [...complies, ...later.flatMap((each) => each ?? [])];
  // An action may rest on a breach and on the later act that cured it, which is one thing to thank for.
  const norms = [...new Map(followed.map((one) => [`${one.determination} ${one.norm} ${one.portion}`, one])).values()];
  if (norms.length > 0) return { is: "compliant", norms };
  if (later.includes(null)) return null;
  const shown = rests.filter(({ as }) => as === "rests_on").length;
  if (shown < restedOn(eyes.held).length || told.some(({ isTold, withheld }) => !isTold || withheld)) return null;
  const undone = cures.flatMap(({ breach, norm, portion, part, by }) =>
    norm === null || !("undone" in by) ? [] : [{ determination: breach, norm, portion, part }],
  );
  if (undone.length > 0) return { is: "undone", norms: undone };
  return { is: rests.some(({ on, as }) => as === "rests_on" && "success" in on) ? "success" : "promise_only" };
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

  const rests = seenOf(restsHeld(held), (one) => basisShown(eyes, one));
  const states = seenOf(said("states") ?? [], (one) => statementShown(eyes, one));
  const determinations = determinationsRested(eyes, rests);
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
            ({ on, as }) => as === "rests_on" && "determination" in on && on.breach?.is === "live",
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
    basisMoved: basisMoved(eyes, rests, states, claimsBreach),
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
    states,
    claimsBreach,
    override,
    discloses: disclosed(override, determinations, casesRelied(eyes, states)),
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
