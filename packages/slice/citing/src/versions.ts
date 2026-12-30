// Accounts of the support, as they are found, listed, read and compared. An account is a version the question holds, or
// one the assistant suggested, which is named by its proposal's id until a member takes it up.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { compareVersions, compositionDigest } from "@civicsmith/slice-basis";
import {
  type HeldBasis,
  type HeldQuestion,
  type HeldVersion,
  heldQuestion,
  hunchOwed,
} from "@civicsmith/slice-question-keeping";
import { basisRead, INQUIRY_PAGE_MAX, type SuggestedAccount } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { accusesOf } from "./accusing.ts";
import type { ArgsOf } from "./declare.ts";
import { composed } from "./forms.ts";
import { saidOn } from "./said.ts";
import { orderAfter, positionAt, State, seenIn } from "./state.ts";
import { accountOf, authorOf, type Suggested, suggestedBy, suggestedFor } from "./suggested.ts";
import { accept, refuse } from "./values.ts";

/** What a name names in a question. */
export type Found = { readonly held: HeldVersion } | { readonly suggested: Suggested };

/** The account a call names: a version by its name, one suggested by its proposal's id, or `null`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function versionNamed(state: State, ctx: CallContext, question: HeldQuestion, name: string): Found | null {
  const held = question.versions.find((one) => one.name === name);
  if (held !== undefined) return { held };
  const found = suggestedBy(state, ctx, name);
  return found === null || found.one.question !== question.id ? null : { suggested: found.one };
}

/** An account as `basisRead` takes one: its legs and sets of reasons, and what it is. */
export const readAs = (question: HeldQuestion, found: Found): HeldVersion | SuggestedAccount =>
  "held" in found ? found.held : accountOf(question, found.suggested);

/** An account suggested, told as the version it would be as proposed. */
export const suggestedAs = (one: Suggested) => {
  const { name, description, claim, derivedFrom, at } = one;
  return { name, description, claim, derivedFrom, at, by: authorOf(one), regrouped: null };
};

/** Whether a version comes from one that a leg was left out of. */
export const isShortOf = (question: HeldQuestion, derivedFrom: string | null): boolean =>
  question.versions.some((one) => one.name === derivedFrom && one.legLeftBehind);

/** An account as it is listed for a call that sees it. */
export const listed = (state: State, ctx: CallContext, question: HeldQuestion, found: Found): C.VersionListed => ({
  ...toldOf(state, ctx, question, found),
  accuses: accusesOf(state, ctx, readAs(question, found)),
});
/** All that is listed of it but which of its words stand in the way of a conclusion. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function toldOf(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  found: Found,
): Omit<C.VersionListed, "accuses"> {
  /** The run, where the call may learn of the project that was over. */
  const runOf = ({ run, over }: Pick<Suggested, "run" | "over">) =>
    over !== null && state.given.fence(ctx, over) === "fenced" ? null : run;
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  const saidOf = (proposal: string): readonly C.WhetherAgainst[] => {
    const all = saidOn(state, ctx, question.id).flatMap(({ proposal: of, ...said }) => (of === proposal ? [said] : []));
    return all.length === 0 || state.given.proposalsRead(ctx, [proposal])[0] === null ? [] : all;
  };
  if ("held" in found) {
    const { name, description, claim, derivedFrom, by, at, regrouped, digest, hidden, drafted, legLeftBehind } =
      found.held;
    const { state: stands, moved, suggested } = found.held;
    return {
      ...{ name, description, claim, derivedFrom, by, at, state: stands, moved, hidden, drafted },
      // Whoever grouped a member's version is a member, whom `slice/basis` holds by the name alone.
      regrouped: regrouped as C.VersionListed["regrouped"],
      suggested:
        suggested === null
          ? null
          : {
              proposal: suggested.proposal,
              run: runOf(suggested),
              uptake: suggested.uptake,
              said: saidOf(suggested.proposal),
            },
      legLeftBehind,
      digest,
    };
  }
  const one = found.suggested;
  const told = suggestedAs(one);
  return {
    ...told,
    state: one.aside === null ? "suggested" : "rejected",
    moved: one.aside,
    hidden: false,
    drafted: one.drafted,
    suggested: { proposal: one.proposal, run: runOf(one), uptake: null, said: saidOf(one.proposal) },
    legLeftBehind: isShortOf(question, one.derivedFrom),
    digest: compositionDigest(composed(told, { legs: one.legs, grounds: [] })),
  };
}

/** The order of an account in its question's list: its second, and among those of the same second a digest of what names
 *  it. It is in the position of a page, so it is told from the account alone, and stays the same whoever asks, whatever
 *  comes and whatever goes. */
const orderOf = ({ at }: { readonly at: string }, name: string): bigint =>
  (BigInt(Math.floor(Date.parse(at) / 1000)) << 48n) | BigInt(`0x${sha256(name).slice(0, 12)}`);
/** Past every order. */
const NEWEST = 1n << 95n;

/** A page's bound, as every read of a question's reads one. */
const pageOf = (limit: number): number =>
  Number.isInteger(limit) && limit >= 1 ? Math.min(limit, INQUIRY_PAGE_MAX) : 1;

export async function versionsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.versionsOf>) {
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const list = `versions ${question.value.id}`;
  const from = orderAfter(state, list, args.after, NEWEST);
  if (!from.ok) return from;
  const accounts: readonly { readonly order: bigint; readonly found: Found }[] = [
    ...question.value.versions.map((held) => ({ order: orderOf(held, held.name), found: { held } })),
    ...suggestedFor(state, ctx, question.value).map((one) => ({
      order: orderOf(one, one.proposal),
      found: { suggested: one },
    })),
  ];
  const found = accounts
    .filter(({ order }) => order < from.value)
    .sort((one, other) => (one.order < other.order ? 1 : -1));
  const page = found.slice(0, pageOf(args.limit));
  const last = page.at(-1);
  return accept({
    items: page.map((one) => listed(state, ctx, question.value, one.found)),
    next: found.length > page.length && last !== undefined ? positionAt(state, list, last.order) : null,
  });
}

export async function versionRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.readVersion>) {
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const found = versionNamed(state, ctx, question.value, args.version);
  if (found === null) return refuse("version_unknown");
  const { basis } = await basisRead(state.given.reading, ctx, question.value, readAs(question.value, found));
  return accept({ ...listed(state, ctx, question.value, found), basis });
}

export async function compareRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.compareVersionsOf>) {
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const sides: { readonly found: Found | null; readonly basis: HeldBasis; readonly seen: HeldBasis }[] = [];
  for (const name of [args.first, args.second]) {
    const found = name === null ? null : versionNamed(state, ctx, question.value, name);
    if (name !== null && found === null)
      return refuse("version_unknown", { facts: [{ name: "version", value: name }] });
    const basis = found === null ? question.value.live : readAs(question.value, found);
    // What is withheld is taken out before the two are compared, so that nothing of it is told by what differs.
    const legs = seenIn(state, ctx, basis.legs);
    const grounds = basis.grounds.filter(({ label }) => legs.some((leg) => leg.ground === label));
    sides.push({ found, basis, seen: { legs, grounds } });
  }
  const [first, second] = sides as [(typeof sides)[number], (typeof sides)[number]];
  /** The live basis says of itself neither what account it is nor a claim. */
  const live = { name: "", description: "", claim: null, derivedFrom: null, by: { by: "machine" }, regrouped: null };
  const comparable = ({ found, seen }: (typeof sides)[number]) => {
    const told =
      found === null
        ? ({ ...live, at: question.value.at } as unknown as Parameters<typeof composed>[0])
        : "held" in found
          ? found.held
          : suggestedAs(found.suggested);
    return composed(told, seen);
  };
  const differs = compareVersions(comparable(first), comparable(second));
  const keys = (side: typeof first, places: readonly number[]) =>
    places.flatMap((place) => side.seen.legs[place]?.leg ?? []);
  const strengthOf = async ({ found }: typeof first) =>
    (await basisRead(state.given.reading, ctx, question.value, found === null ? "live" : readAs(question.value, found)))
      .strength;
  return accept({
    fields:
      first.found === null || second.found === null
        ? differs.fields.filter((field) => field === "grounds")
        : differs.fields,
    onlyFirst: keys(first, differs.onlyFirst),
    onlySecond: keys(second, differs.onlySecond),
    moved: keys(
      first,
      differs.moved.map((one) => one.first),
    ),
    strength: [await strengthOf(first), await strengthOf(second)] as const,
    withheld: sides.some(({ basis, seen }) => seen.legs.length < basis.legs.length),
  });
}

/** The first leg that a version has as evidence and the question holds as a hunch, if there is one. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export const unmarkedIn = (question: HeldQuestion, { legs }: HeldBasis) =>
  legs.find((leg) => !leg.hunch && hunchOwed(question, leg.target));

/** A version as a project that would stand on it is given it. */
// canon:m3nb22 — A count is a disclosure
export function standingOf(state: State, ctx: CallContext, question: HeldQuestion, found: Found): C.VersionStanding {
  const { state: stands, by, claim, legLeftBehind, digest } = toldOf(state, ctx, question, found);
  const basis = readAs(question, found);
  const legs = seenIn(state, ctx, basis.legs).length;
  return {
    ...{ state: stands, by, claim, legs, withheld: legs < basis.legs.length, legLeftBehind, digest },
    unmarkedHunch: unmarkedIn(question, basis) !== undefined,
  };
}

export const versionStanding: typeof C.versionStanding = (citing, ctx, id, version) => {
  const state = State.of(citing);
  const question = heldQuestion(state.given.held, ctx, id);
  if (!question.ok) return question;
  const found = versionNamed(state, ctx, question.value, version);
  return found === null ? refuse("version_unknown") : accept(standingOf(state, ctx, question.value, found));
};
