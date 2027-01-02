// How all that a text rests on stands, and whether it moved (the contract's head, "what moved"). It goes by what is so, and
// tells a call only what it may see.

import { canonicalJson, type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type ActionHeld, type ActionId, type Written as ActionWords, entryOf } from "@civicsmith/slice-action";
import { type ClockHeld, type ClockId, clockOf, courseOf } from "@civicsmith/slice-action-dates";
import { determinationSight, findingStands } from "@civicsmith/slice-determinations";
import {
  actionSeen,
  actionWhole,
  type CiteHeld,
  carriedBy,
  citeSeen,
  determinationRead,
  determinationsUnder,
  determinationWhole,
  isActWithdrawn,
  isCarriedTold,
  normsNamed,
  ofKey,
  restsOf,
} from "@civicsmith/slice-filing-facts";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { Eyes } from "./eyes.ts";
import type { ApprovalHeld } from "./held.ts";
import type { State } from "./state.ts";
import { asJson, must } from "./values.ts";

/** What a version or an approval rests on. A date by which an answer is asked is one of the action's, all of which are
 *  part of it. */
export type RestsUpon = {
  readonly action: ActionId;
  readonly cites: readonly { readonly on: CiteHeld; readonly thing: Id<string> }[];
  readonly answerBy: ClockId | null;
};
/** How all that a text rests on stands now, by readers that ask no caller: a digest for each thing by a name of its own,
 *  as canonical JSON. A version and an approval each keep it (`basis`), and nothing else tells what moved. At once. */
export type BasisNow = (state: State, of: RestsUpon) => string;
/** The same of what the call may see alone, for how a text read to it (`TextSeen`). */
export type BasisSeen = (eyes: Eyes, of: RestsUpon) => string;
/** What an approval keeps: all that `basisNow` tells; of which withdrawn events its giver was told by then; and what moved
 *  since `before`, the basis of the last approval of the same version, or of the version itself, that its giver may not
 *  see, as it stood in that, so that whoever does see it is told of it still. At once. */
export type BasisApproved = (eyes: Eyes, of: RestsUpon, before: string | null) => string;
/** Whether what the call may see of a text's basis stands otherwise than it did when `basis` was kept, or the event of an
 *  act beneath it was withdrawn for the call and, where an approval is `given`, wasn't yet as that was. Of what moved and
 *  may not be seen nothing is said, not even that something is withheld, since that would tell of it: the owners who may
 *  see it are told (`owners-told.ts`). At once. */
export type BasisMoved = (eyes: Eyes, of: RestsUpon, basis: string, given?: Pick<ApprovalHeld, "by" | "at">) => boolean;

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
  const held = determinationWhole(state.facts, id);
  if (held === null) return null;
  return { standing: held.standing, rests: held.rests.map((one) => one.from) };
}
/** How each norm of it reads, and on which part, each by itself: told only to a call from which nothing of how it reads is
 *  withheld, so that nobody learns that it moved who may not learn how it reads. */
function normsJudged(state: State, id: string, seen: Rested["seen"]): readonly Rested[] {
  return (determinationWhole(state.facts, id)?.norms ?? []).map(({ norm, portion, reads, shows }) => ({
    name: `reads:${id}:${norm}:${portion ?? ""}`,
    stands: [reads, "by" in shows ? (shows.part?.key ?? null) : null],
    seen: (eyes) => {
      if (!seen(eyes)) return false;
      const mine = determinationRead(state.facts, eyes.ctx, id)?.norms;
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
    const mine = determinationRead(eyes.state.facts, eyes.ctx, id)?.norms ?? [];
    return (determinationWhole(eyes.state.facts, id)?.norms ?? []).every(({ norm, portion }) =>
      mine.some((one) => one.norm === norm && one.portion === portion && !one.withheld),
    );
  }) && carriedBy(eyes.state.facts, action).every((one) => isCarriedTold(eyes.sight, one));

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
            stands: normsNamed(state.facts, action.action).map(ofKey),
            seen: (eyes: Eyes) => isNamingTold(eyes, action.action, under),
          },
        ]),
    // Who holds the office is the one part of it that may be kept from a call.
    {
      ...{ name: "addressee", stands: to },
      seen: (eyes) => {
        const mine = actionSeen(state.facts, eyes.ctx, action.action);
        return mine !== null && digestOf(mine.to) === digestOf(to);
      },
    },
    ...restsOf(action).flatMap((on): readonly Rested[] => {
      const [thing = ""] = Object.values(on) as readonly string[];
      const seen = (eyes: Eyes) =>
        eyes.sees(thing as Id<string>) && !("determination" in on && isActWithdrawn(eyes.sight, thing));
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
    citeSeen(eyes.sight, { on, thing }) && !("determination" in on && isActWithdrawn(eyes.sight, on.determination));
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
  ...state.once(null, `rested ${of.action}`, () => ofAction(state, actionWhole(state.facts, of.action))),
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

type Resting = { readonly action: string; readonly cites: readonly { readonly on: CiteHeld }[] };
/** The determinations that a text rests on or cites whose act was withdrawn for the call (`isActWithdrawn`). */
const withdrawnUnder = (eyes: Eyes, { action, cites }: Resting): readonly string[] =>
  [
    ...new Set([
      ...determinationsUnder(actionWhole(eyes.state.facts, action)),
      ...cites.flatMap(({ on }) => ("determination" in on ? [on.determination] : [])),
    ]),
  ].filter((id) => isActWithdrawn(eyes.sight, id));
export const restsOnWithdrawn = (eyes: Eyes, of: Resting): boolean => withdrawnUnder(eyes, of).length > 0;

/** Two names in the basis of an approval beside those of what it rests on: the determinations whose act was withdrawn
 *  already for whoever gave it, as they saw; and what had moved that they may not see, each as it stood before. */
const [WITHDRAWN, UNTOLD] = ["withdrawn", "untold"] as const;
/** How all stood by a basis, that which its giver couldn't be told of as it did before. */
function stoodBy(basis: string): { readonly known: readonly string[]; readonly was: Readonly<Record<string, string>> } {
  const held = JSON.parse(basis) as Readonly<Record<string, string>>;
  const { [WITHDRAWN]: known = "", [UNTOLD]: untold = "{}", ...was } = held;
  const all = { ...was, ...(JSON.parse(untold) as Readonly<Record<string, string | null>>) };
  const stood = Object.entries(all).filter((one): one is [string, string] => one[1] !== null);
  return { known: known.split(","), was: Object.fromEntries(stood) };
}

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
      form !== "norms" ||
      isNamingTold(eyes, action, [...was, ...determinationsUnder(actionWhole(eyes.state.facts, action))])
    );
  },
});
/** All that stands otherwise than it did, whoever may see it. */
function movedFrom(state: State, of: RestsUpon, was: Readonly<Record<string, string>>): readonly Rested[] {
  const now = restedOn(state, of);
  const gone = Object.keys(was).filter((name) => !now.some((one) => one.name === name));
  return [
    ...now.filter((one) => was[one.name] !== digestOf(one.stands)),
    ...gone.map((name) => goneFrom(of.action, name)),
  ];
}
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const basisApproved: BasisApproved = (eyes, of, before) => {
  const known = withdrawnUnder(eyes, of);
  const was = before === null ? null : stoodBy(before).was;
  const untold = (was === null ? [] : movedFrom(eyes.state, of, was))
    .filter((one) => !sees(eyes, one) && !known.some((id) => one.name.includes(id)))
    .map(({ name }) => [name, was?.[name] ?? null] as const);
  return canonicalJson({
    ...JSON.parse(basisNow(eyes.state, of)),
    ...(known.length > 0 && { [WITHDRAWN]: known.join(",") }),
    ...(untold.length > 0 && { [UNTOLD]: canonicalJson(Object.fromEntries(untold)) }),
  });
};
/** Whether the event of a determination's act was withdrawn for the call since an approval was given: to whoever gave it,
 *  by what they were told as they did; to any other, by when it was, or the answer would tell them that its giver sees the
 *  event by a paper that they don't. It is asked of the act, since once another was joined into that event the determination
 *  may name none to the call. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isWithdrawnSince(
  eyes: Eyes,
  id: string,
  { by, at }: Pick<ApprovalHeld, "by" | "at">,
  known: readonly string[],
) {
  const { ctx, state } = eyes;
  if (by === ctx.caller) return !known.includes(id);
  const act = determinationSight(state.given.determinations, ctx, id)?.act;
  return typeof act !== "object" || act.withdrawn >= at;
}
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const basisMoved: BasisMoved = (eyes, of, basis, given) => {
  const { known, was } = stoodBy(basis);
  const isNews = (id: string): boolean => given === undefined || isWithdrawnSince(eyes, id, given, known);
  return withdrawnUnder(eyes, of).some(isNews) || movedFrom(eyes.state, of, was).some((one) => sees(eyes, one));
};
