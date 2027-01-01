// How all that a text rests on stands, and whether it moved (the contract's head, "what moved"); and whether a text may
// be prepared for an action at all. Both go by what is so, and tell a call only what it may see.
import { canonicalJson, type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type ActionHeld, type Written as ActionWords, entryOf } from "@civicsmith/slice-action";
import { type ClockHeld, clockOf, courseOf } from "@civicsmith/slice-action-dates";
import { findingStands } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { BasisMoved, BasisNow, BasisSeen, MayPrepare, RestsUpon } from "./given.ts";
import {
  actionWhole,
  citeSeen,
  determinationRead,
  determinationsUnder,
  determinationWhole,
  isActWithdrawn,
  restsOf,
  restsOnWithdrawn,
} from "./rests.ts";
import { actionSeen, type Eyes } from "./sight.ts";
import type { State } from "./state.ts";
import { carriedBy, isCarriedTold, normsNamed, ofKey, tellsOfBreach } from "./statement.ts";
import { asJson, must } from "./values.ts";
import { goesToVenue } from "./venue.ts";

/** A value with each member's words in it named by the act that wrote them, and by whether they are gone, so that no
 *  digest is of words that are removed for good. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function unworded(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(unworded);
  if (typeof value !== "object" || value === null) return value;
  if ("act" in value && "words" in value) {
    const { act, words } = value as ActionWords;
    return { act, held: words !== null };
  }
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, unworded(one)]));
}
const digestOf = (value: unknown): string => sha256(canonicalJson(asJson(unworded(value))));

/** What a date states: when it is due, whose it is, whether it still runs, and that its day was found missing from the
 *  words cited for it, where it was. That a day passed moves nothing. */
const dateSays = ({ due, owedBy, stands, isDueUnfound }: ClockHeld) => ({
  ...{ due, owedBy, ...(isDueUnfound === true ? { isDueUnfound } : {}) },
  stands:
    stands === "possibly_overdue" || stands === "overdue" || (stands === "undetermined" && isDueUnfound === true)
      ? "pending"
      : stands,
});
/** What a determination says, and whether it stands. */
function judged(state: State, id: string) {
  const held = determinationWhole(state, id);
  if (held === null) return null;
  return { standing: held.standing, rests: held.rests.map((one) => one.from) };
}
/** How each norm of it reads, and on which part, each by itself: told only to a call from which nothing of how it reads is
 *  withheld, so that nobody learns that it moved who may not learn how it reads. */
function normsJudged(state: State, id: string, seen: Rested["seen"]): readonly Rested[] {
  return (determinationWhole(state, id)?.norms ?? []).map(({ norm, portion, reads, shows }) => ({
    name: `reads:${id}:${norm}:${portion ?? ""}`,
    stands: [reads, "by" in shows ? (shows.part?.key ?? null) : null],
    seen: (eyes) => {
      if (!seen(eyes)) return false;
      const mine = determinationRead(state, eyes.ctx, id)?.norms;
      const isTold = mine?.some((one) => one.norm === norm && one.portion === portion && !one.withheld) === true;
      if (!isTold) eyes.withheld = true;
      return isTold;
    },
  }));
}

/** Whether a call is told all by which a text of the action names its norms: how each norm of these determinations reads,
 *  and what each statement that the action carries gave. */
const isNamingTold = (eyes: Eyes, action: string, determinations: readonly string[]): boolean =>
  determinations.every((id) => {
    if (!eyes.sees(id as Id<string>)) return false;
    const mine = determinationRead(eyes.state, eyes.ctx, id)?.norms ?? [];
    return (determinationWhole(eyes.state, id)?.norms ?? []).every(({ norm, portion }) =>
      mine.some((one) => one.norm === norm && one.portion === portion && !one.withheld),
    );
  }) && carriedBy(eyes.state, action).every((one) => isCarriedTold(eyes, one));

/** Something a text rests on: its name in a basis, how it stands, and whether a call sees it. */
type Rested = { readonly name: string; readonly stands: unknown; readonly seen: (eyes: Eyes) => boolean };
const always = () => true;
function ofAction(state: State, action: ActionHeld): readonly Rested[] {
  const { given } = state;
  const { laws, tier, to } = action;
  const under = determinationsUnder(action);
  const course = must(courseOf(given.dates, given.whole(), action.action), "the dates of an action");
  return [
    { name: "risk", stands: tier, seen: always },
    { name: "laws", stands: laws, seen: always },
    // The norms that a text would name turn on how those of its determinations read outside, so the name says which those
    // are: once one is taken off, nobody who may not see it learns by this that something moved.
    ...(under.length === 0
      ? []
      : [
          {
            name: `norms:${under.join(",")}`,
            stands: normsNamed(state, action.action).map(ofKey),
            seen: (eyes: Eyes) => isNamingTold(eyes, action.action, under),
          },
        ]),
    // Who holds the office is the one part of it that may be kept from a call.
    {
      ...{ name: "addressee", stands: to },
      seen: (eyes) => {
        const mine = actionSeen(state, eyes.ctx, action.action);
        return mine !== null && digestOf(mine.to) === digestOf(to);
      },
    },
    ...restsOf(action).flatMap((on): readonly Rested[] => {
      const [thing = ""] = Object.values(on) as readonly string[];
      const seen = (eyes: Eyes) =>
        eyes.sees(thing as Id<string>) && !("determination" in on && isActWithdrawn(eyes, thing));
      if ("determination" in on)
        return [{ name: `rests:${thing}`, stands: judged(state, thing), seen }, ...normsJudged(state, thing, seen)];
      if (!("question" in on)) return [{ name: `rests:${thing}`, stands: true, seen }];
      const question = questionOf(given.inquiries, given.whole(), thing);
      const stands = question.ok ? [question.value.state, question.value.conclusion?.version ?? null] : null;
      return [{ name: `rests:${thing}`, stands, seen }];
    }),
    ...course.dates.map(
      (one): Rested => ({
        ...{ name: `date:${one.clock}`, stands: dateSays(one) },
        seen: (eyes) => {
          const mine = state.once(eyes.ctx, `date ${one.clock}`, () => clockOf(given.dates, eyes.ctx, one.clock));
          return mine.ok && digestOf(dateSays(mine.value)) === digestOf(dateSays(one));
        },
      }),
    ),
  ];
}
function ofCite(state: State, { on, thing }: RestsUpon["cites"][number]): readonly Rested[] {
  const { actions, determinations, whole } = state.given;
  const name = `cite:${Object.values(on)[0]}`;
  const seen = (eyes: Eyes) =>
    citeSeen(eyes, { on, thing }) && !("determination" in on && isActWithdrawn(eyes, on.determination));
  if ("entry" in on) {
    const held = entryOf(actions, whole(), on.entry);
    return [{ name, stands: held.ok ? [held.value.stands, held.value.expunged] : null, seen }];
  }
  if ("determination" in on)
    return [{ name, stands: judged(state, on.determination), seen }, ...normsJudged(state, on.determination, seen)];
  const { rests, because } = findingStands(determinations, on.finding);
  return [{ name, stands: { from: rests.from, because }, seen }];
}
const restedOn = (state: State, of: RestsUpon): readonly Rested[] => [
  ...state.once(null, `rested ${of.action}`, () => ofAction(state, actionWhole(state, of.action))),
  ...of.cites.flatMap((one) => ofCite(state, one)),
];
const digested = (rested: readonly Rested[]): string =>
  canonicalJson(Object.fromEntries(rested.map(({ name, stands }) => [name, digestOf(stands)])));

export const basisNow: BasisNow = (state, of) => digested(restedOn(state, of));

/** The eyes' own answer, by which nothing is said to be withheld of what didn't move. */
function sees(eyes: Eyes, rested: Rested): boolean {
  const before = eyes.withheld;
  const seen = rested.seen(eyes);
  eyes.withheld = before;
  return seen;
}
export const basisSeen: BasisSeen = (eyes, of) => digested(restedOn(eyes.state, of).filter((one) => sees(eyes, one)));

/** What a name of a basis stands for that is there no more: a thing that was taken off the action, or a date of it. */
const goneFrom = (action: string, name: string): Rested => ({
  ...{ name, stands: null },
  seen: (eyes) => {
    const [form, thing = ""] = name.split(":");
    if (form !== "rests" && form !== "reads" && form !== "norms") return true;
    const was = thing.split(",");
    if (!was.every((one) => eyes.sees(one as Id<string>))) return false;
    // What it named goes by those it rests on now too, one of which may be new and hidden.
    return (
      form !== "norms" || isNamingTold(eyes, action, [...was, ...determinationsUnder(actionWhole(eyes.state, action))])
    );
  },
});
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const basisMoved: BasisMoved = (eyes, of, basis) => {
  const was = JSON.parse(basis) as Readonly<Record<string, string>>;
  const now = restedOn(eyes.state, of);
  const gone = Object.keys(was).filter((name) => !now.some((one) => one.name === name));
  const moved = [
    ...now.filter((one) => was[one.name] !== digestOf(one.stands)),
    ...gone.map((name) => goneFrom(of.action, name)),
  ];
  const told = moved.filter((one) => sees(eyes, one));
  if (told.length < moved.length || restsOnWithdrawn(eyes, of)) eyes.withheld = true;
  return told.length > 0;
};

/** Whether an action has ended. */
export const actionOver = ({ state }: ActionHeld): boolean => state === "resolved" || state === "abandoned";

// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export const mayPrepare: MayPrepare = (eyes, purpose) => {
  const { state, action: seen } = eyes;
  if (seen === null) throw new TypeError("filings: a text is prepared for an action");
  const action = actionWhole(state, seen.action);
  const refused: C.TextPrepareRefused[] = [];
  if (actionOver(action)) refused.push("action_over");
  // Whoever isn't told what a statement gave is told the same whatever it gave.
  const tells =
    tellsOfBreach(state, action.action) || !carriedBy(state, action.action).every((one) => isCarriedTold(eyes, one));
  const unstated = action.tier.governs === "undetermined" && tells;
  if (unstated && goesToVenue(state, action.action)) refused.push("risk_unstated");
  if (action.tier.governs === "not_without_counsel") refused.push("counsel_drafts");
  const documented = restsOf(action).some((on) => "determination" in on || "question" in on);
  if (purpose.for !== "action" && !documented) refused.push("nothing_to_document");
  return refused;
};
